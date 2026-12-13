"""Business logic for events that is more than plain CRUD."""
from django.db import transaction
from django.db.models import F

from common.exceptions import DomainError, NotFoundError

from .models import Event


def _validate_positive_int(value, label):
    if isinstance(value, bool) or not isinstance(value, int) or value < 1:
        raise DomainError(f"{label} must be a whole number of at least 1.")


@transaction.atomic
def add_seats(event_id, seats):
    """Atomically add `seats` to an event and return the refreshed event."""
    _validate_positive_int(seats, "Seats")
    updated = Event.objects.filter(pk=event_id).update(seats_available=F("seats_available") + seats)
    if not updated:
        raise NotFoundError("Event not found.")
    return Event.objects.get(pk=event_id)
