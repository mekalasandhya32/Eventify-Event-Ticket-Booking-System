from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from bookings.models import Booking

pytestmark = pytest.mark.django_db


def book_url(event):
    return f"/api/events/{event.id}/book"


class TestBookTickets:
    def test_success_reduces_seats_and_stores_booking(self, user_client, user, event):
        res = user_client.post(book_url(event), {"tickets": 3}, format="json")
        assert res.status_code == 201
        event.refresh_from_db()
        assert event.seats_available == 7
        booking = Booking.objects.get()
        assert (booking.user, booking.event, booking.tickets, booking.status) == (user, event, 3, "confirmed")
        assert booking.booked_at is not None
        assert res.data["event"]["seats_available"] == 7

    def test_total_price_is_price_times_tickets(self, user_client, event):
        res = user_client.post(book_url(event), {"tickets": 3}, format="json")
        assert Decimal(res.data["booking"]["total_price"]) == Decimal("300.00")

    @pytest.mark.parametrize("bad", [0, -1, 1.5, "2", "abc", None, True, [1]])
    def test_invalid_ticket_counts_rejected_and_seats_unchanged(self, user_client, event, bad):
        res = user_client.post(book_url(event), {"tickets": bad}, format="json")
        assert res.status_code == 400
        assert "error" in res.data
        event.refresh_from_db()
        assert event.seats_available == 10
        assert Booking.objects.count() == 0

    def test_missing_tickets_field_rejected(self, user_client, event):
        assert user_client.post(book_url(event), {}, format="json").status_code == 400

    def test_more_than_available_rejected_and_seats_unchanged(self, user_client, event):
        res = user_client.post(book_url(event), {"tickets": 11}, format="json")
        assert res.status_code == 400
        assert "available" in res.data["error"]
        event.refresh_from_db()
        assert event.seats_available == 10

    def test_can_book_exactly_all_remaining_seats(self, user_client, event):
        assert user_client.post(book_url(event), {"tickets": 10}, format="json").status_code == 201
        event.refresh_from_db()
        assert event.seats_available == 0

    def test_sold_out_event_rejected(self, user_client, make_event):
        sold_out = make_event(seats=0)
        assert user_client.post(book_url(sold_out), {"tickets": 1}, format="json").status_code == 400

    def test_last_seat_cannot_be_booked_twice(self, user_client, other_client, make_event):
        ev = make_event(seats=1)
        assert user_client.post(book_url(ev), {"tickets": 1}, format="json").status_code == 201
        assert other_client.post(book_url(ev), {"tickets": 1}, format="json").status_code == 400
        ev.refresh_from_db()
        assert ev.seats_available == 0
        assert Booking.objects.count() == 1

    def test_past_event_cannot_be_booked(self, user_client, make_event):
        past = make_event(days=-1)
        res = user_client.post(book_url(past), {"tickets": 1}, format="json")
        assert res.status_code == 400
        assert "already started" in res.data["error"]

    def test_unknown_event_404(self, user_client):
        assert user_client.post("/api/events/9999/book", {"tickets": 1}, format="json").status_code == 404

    def test_requires_authentication(self, api_client, event):
        assert api_client.post(book_url(event), {"tickets": 1}, format="json").status_code == 401


class TestMyBookings:
    def test_returns_only_my_bookings_newest_first(self, user_client, other_client, event):
        user_client.post(book_url(event), {"tickets": 1}, format="json")
        user_client.post(book_url(event), {"tickets": 2}, format="json")
        other_client.post(book_url(event), {"tickets": 4}, format="json")
        res = user_client.get("/api/bookings/me")
        assert res.status_code == 200
        assert [b["tickets"] for b in res.data] == [2, 1]
        assert res.data[0]["event"]["code"] == event.code

    def test_can_cancel_flag(self, user_client, event):
        user_client.post(book_url(event), {"tickets": 1}, format="json")
        assert user_client.get("/api/bookings/me").data[0]["can_cancel"] is True

    def test_requires_authentication(self, api_client):
        assert api_client.get("/api/bookings/me").status_code == 401


class TestCancelBooking:
    @pytest.fixture
    def booking(self, user_client, event):
        return Booking.objects.get(pk=user_client.post(book_url(event), {"tickets": 4}, format="json").data["booking"]["id"])

    def cancel(self, client, booking):
        return client.post(f"/api/bookings/{booking.id}/cancel")

    def test_owner_can_cancel_and_seats_are_returned(self, user_client, booking, event):
        event.refresh_from_db()
        assert event.seats_available == 6
        res = self.cancel(user_client, booking)
        assert res.status_code == 200 and res.data["status"] == "cancelled"
        event.refresh_from_db()
        booking.refresh_from_db()
        assert event.seats_available == 10
        assert booking.status == "cancelled"

    def test_other_user_cannot_cancel(self, other_client, booking, event):
        assert self.cancel(other_client, booking).status_code == 403
        booking.refresh_from_db()
        event.refresh_from_db()
        assert booking.status == "confirmed" and event.seats_available == 6

    def test_cannot_cancel_twice(self, user_client, booking, event):
        self.cancel(user_client, booking)
        res = self.cancel(user_client, booking)
        assert res.status_code == 400 and "already cancelled" in res.data["error"]
        event.refresh_from_db()
        assert event.seats_available == 10  # seats were released only once

    def test_cannot_cancel_after_event_started(self, user_client, booking, event):
        event.starts_at = timezone.now() - timedelta(hours=1)
        event.save()
        res = self.cancel(user_client, booking)
        assert res.status_code == 400
        booking.refresh_from_db()
        assert booking.status == "confirmed"

    def test_unknown_booking_404(self, user_client):
        assert user_client.post("/api/bookings/9999/cancel").status_code == 404

    def test_requires_authentication(self, api_client, booking):
        assert self.cancel(api_client, booking).status_code == 401

    def test_cancelled_booking_is_no_longer_cancellable_in_listing(self, user_client, booking):
        self.cancel(user_client, booking)
        assert user_client.get("/api/bookings/me").data[0]["can_cancel"] is False


class TestPriceSnapshot:
    def test_later_price_change_does_not_alter_existing_booking(self, user_client, admin_client, event):
        user_client.post(book_url(event), {"tickets": 2}, format="json")
        admin_client.patch(f"/api/events/{event.id}", {"price": "999.00"}, format="json")
        assert Decimal(user_client.get("/api/bookings/me").data[0]["total_price"]) == Decimal("200.00")
