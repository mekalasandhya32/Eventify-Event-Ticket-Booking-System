"""Unit tests for the service layer (no HTTP)."""
import pytest

from bookings import services
from common.exceptions import DomainError, NotFoundError, PermissionDeniedError

pytestmark = pytest.mark.django_db


def test_book_tickets_returns_confirmed_booking(user, event):
    booking = services.book_tickets(user, event.id, 2)
    assert booking.status == "confirmed" and booking.total_price == 200


@pytest.mark.parametrize("bad", [0, -3, 2.0, "1", None])
def test_book_tickets_validates_count(user, event, bad):
    with pytest.raises(DomainError):
        services.book_tickets(user, event.id, bad)


def test_book_unknown_event(user):
    with pytest.raises(NotFoundError):
        services.book_tickets(user, 12345, 1)


def test_cancel_by_non_owner_raises_permission_error(user, other_user, event):
    booking = services.book_tickets(user, event.id, 1)
    with pytest.raises(PermissionDeniedError):
        services.cancel_booking(other_user, booking.id)


def test_booking_then_cancel_roundtrip_restores_seats(user, event):
    booking = services.book_tickets(user, event.id, 5)
    services.cancel_booking(user, booking.id)
    event.refresh_from_db()
    assert event.seats_available == 10
