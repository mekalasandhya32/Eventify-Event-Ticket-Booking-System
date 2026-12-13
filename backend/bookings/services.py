"""Booking business rules, kept out of the views so they are easy to test (single responsibility)."""
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from common.exceptions import DomainError, NotFoundError, PermissionDeniedError
from events.models import Event

from .models import Booking


def _validate_ticket_count(tickets):
    """Tickets must be a real whole number >= 1 (rejects 0, -1, 1.5, "2", True, None)."""
    if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < 1:
        raise DomainError("Tickets must be a whole number of at least 1.")


@transaction.atomic
def book_tickets(user, event_id, tickets):
    """Book `tickets` seats on an event for `user`.

    Concurrency: the event row is locked (SELECT ... FOR UPDATE) and the seat decrement is a
    conditional UPDATE, so two simultaneous requests can never oversell the last seats.
    """
    _validate_ticket_count(tickets)

    try:
        event = Event.objects.select_for_update().get(pk=event_id)
    except Event.DoesNotExist:
        raise NotFoundError("Event not found.")

    if event.has_started:
        raise DomainError("This event has already started and can no longer be booked.")
    if tickets > event.seats_available:
        raise DomainError(f"Only {event.seats_available} seat(s) available.")

    decremented = Event.objects.filter(pk=event.pk, seats_available__gte=tickets).update(
        seats_available=F("seats_available") - tickets
    )
    if not decremented:  # defensive: someone else took the seats between check and update
        raise DomainError("Not enough seats available.")

    return Booking.objects.create(
        user=user,
        event=event,
        tickets=tickets,
        total_price=event.price * tickets,
        status=Booking.Status.CONFIRMED,
    )


@transaction.atomic
def cancel_booking(user, booking_id):
    """Cancel a confirmed booking owned by `user`, before the event starts, and release its seats."""
    try:
        booking = Booking.objects.select_for_update().select_related("event").get(pk=booking_id)
    except Booking.DoesNotExist:
        raise NotFoundError("Booking not found.")

    if booking.user_id != user.id:
        raise PermissionDeniedError("You can only cancel your own bookings.")
    if booking.status == Booking.Status.CANCELLED:
        raise DomainError("This booking is already cancelled.")
    if booking.event.starts_at <= timezone.now():
        raise DomainError("This event has already started; the booking can no longer be cancelled.")

    Event.objects.filter(pk=booking.event_id).update(seats_available=F("seats_available") + booking.tickets)
    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status"])
    booking.event.refresh_from_db()
    return booking
