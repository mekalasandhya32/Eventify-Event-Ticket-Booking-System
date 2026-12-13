from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from events.models import Event

pytestmark = pytest.mark.django_db

LIST = "/api/events"


def event_payload(**over):
    data = {
        "code": "NEW-1", "name": "New Event", "venue": "Arena", "category": "sports",
        "starts_at": (timezone.now() + timedelta(days=10)).isoformat(),
        "price": "250.00", "seats_available": 40,
    }
    data.update(over)
    return data


class TestCreateEvent:
    def test_admin_can_create(self, admin_client):
        res = admin_client.post(LIST, event_payload(), format="json")
        assert res.status_code == 201
        assert Event.objects.get(code="NEW-1").seats_available == 40

    def test_normal_user_forbidden(self, user_client):
        assert user_client.post(LIST, event_payload(), format="json").status_code == 403

    def test_anonymous_unauthorized(self, api_client):
        assert api_client.post(LIST, event_payload(), format="json").status_code == 401

    def test_duplicate_code_rejected_with_clear_error(self, admin_client, make_event):
        make_event(code="DUP-1")
        res = admin_client.post(LIST, event_payload(code="DUP-1"), format="json")
        assert res.status_code == 400
        assert "already exists" in res.data["error"]
        assert Event.objects.filter(code="DUP-1").count() == 1

    def test_negative_price_rejected(self, admin_client):
        assert admin_client.post(LIST, event_payload(price="-5"), format="json").status_code == 400

    def test_missing_fields_rejected(self, admin_client):
        assert admin_client.post(LIST, {"code": "X"}, format="json").status_code == 400


class TestListEvents:
    def test_requires_authentication(self, api_client):
        assert api_client.get(LIST).status_code == 401

    def test_only_upcoming_events_are_listed(self, user_client, make_event):
        future = make_event(code="FUT")
        make_event(code="PAST", days=-2)
        codes = [e["code"] for e in user_client.get(LIST).data]
        assert codes == [future.code]

    def test_sorted_by_date(self, user_client, make_event):
        make_event(code="LATE", days=20)
        make_event(code="SOON", days=2)
        assert [e["code"] for e in user_client.get(LIST).data] == ["SOON", "LATE"]

    def test_flags_sold_out_event(self, user_client, make_event):
        make_event(code="FULL", seats=0)
        assert user_client.get(LIST).data[0]["is_sold_out"] is True

    def test_get_single_event_and_404(self, user_client, event):
        assert user_client.get(f"{LIST}/{event.id}").data["code"] == event.code
        assert user_client.get(f"{LIST}/99999").status_code == 404


class TestUpdateDeleteEvent:
    def test_admin_can_update(self, admin_client, event):
        res = admin_client.put(f"{LIST}/{event.id}", event_payload(code=event.code, name="Renamed"), format="json")
        assert res.status_code == 200
        event.refresh_from_db()
        assert event.name == "Renamed"

    def test_update_keeping_own_code_is_allowed(self, admin_client, event):
        res = admin_client.put(f"{LIST}/{event.id}", event_payload(code=event.code), format="json")
        assert res.status_code == 200

    def test_update_to_another_events_code_is_rejected(self, admin_client, event, make_event):
        other = make_event(code="TAKEN")
        res = admin_client.put(f"{LIST}/{event.id}", event_payload(code=other.code), format="json")
        assert res.status_code == 400
        assert "already exists" in res.data["error"]

    def test_partial_update(self, admin_client, event):
        res = admin_client.patch(f"{LIST}/{event.id}", {"venue": "New Venue"}, format="json")
        assert res.status_code == 200 and res.data["venue"] == "New Venue"

    def test_user_cannot_update_or_delete(self, user_client, event):
        assert user_client.put(f"{LIST}/{event.id}", event_payload(), format="json").status_code == 403
        assert user_client.delete(f"{LIST}/{event.id}").status_code == 403

    def test_update_missing_event_404(self, admin_client):
        assert admin_client.put(f"{LIST}/9999", event_payload(), format="json").status_code == 404

    def test_admin_can_delete(self, admin_client, event):
        assert admin_client.delete(f"{LIST}/{event.id}").status_code == 204
        assert not Event.objects.filter(pk=event.pk).exists()

    def test_delete_missing_event_404(self, admin_client):
        assert admin_client.delete(f"{LIST}/9999").status_code == 404


class TestAddSeats:
    def url(self, event):
        return f"{LIST}/{event.id}/add-seats"

    def test_admin_adds_seats(self, admin_client, event):
        res = admin_client.post(self.url(event), {"seats": 50}, format="json")
        assert res.status_code == 200
        event.refresh_from_db()
        assert event.seats_available == 60

    @pytest.mark.parametrize("bad", [0, -5, 1.5, "10", None, True])
    def test_invalid_seat_counts_rejected(self, admin_client, event, bad):
        res = admin_client.post(self.url(event), {"seats": bad}, format="json")
        assert res.status_code == 400
        event.refresh_from_db()
        assert event.seats_available == 10

    def test_user_forbidden(self, user_client, event):
        assert user_client.post(self.url(event), {"seats": 5}, format="json").status_code == 403

    def test_unknown_event_404(self, admin_client):
        assert admin_client.post(f"{LIST}/9999/add-seats", {"seats": 5}, format="json").status_code == 404


class TestSearch:
    SEARCH = "/api/events/search"

    @pytest.fixture(autouse=True)
    def data(self, make_event):
        make_event(code="A", name="Rock Night", venue="Hyderabad Arena", category="concert", days=3, price=Decimal("500"))
        make_event(code="B", name="Tech Conf", venue="HITEX", category="conference", days=10, price=Decimal("2000"))
        make_event(code="C", name="Cricket Final", venue="Hyderabad Stadium", category="sports", days=20, price=Decimal("800"))
        make_event(code="OLD", name="Rock Old", days=-3)

    def codes(self, client, **params):
        res = client.get(self.SEARCH, params)
        assert res.status_code == 200
        return sorted(e["code"] for e in res.data)

    def test_no_filters_returns_all_upcoming(self, user_client):
        assert self.codes(user_client) == ["A", "B", "C"]

    def test_by_name_partial_case_insensitive(self, user_client):
        assert self.codes(user_client, name="rock") == ["A"]

    def test_by_venue(self, user_client):
        assert self.codes(user_client, venue="hyderabad") == ["A", "C"]

    def test_by_category(self, user_client):
        assert self.codes(user_client, category="Sports") == ["C"]

    def test_by_price_range(self, user_client):
        assert self.codes(user_client, min_price=600, max_price=2000) == ["B", "C"]

    def test_by_date_range(self, user_client):
        start = (timezone.now() + timedelta(days=8)).date().isoformat()
        end = (timezone.now() + timedelta(days=12)).date().isoformat()
        assert self.codes(user_client, date_from=start, date_to=end) == ["B"]

    def test_combined_filters(self, user_client):
        assert self.codes(user_client, venue="hyderabad", max_price=600) == ["A"]

    def test_invalid_date_is_400(self, user_client):
        assert user_client.get(self.SEARCH, {"date_from": "not-a-date"}).status_code == 400

    def test_requires_auth(self, api_client):
        assert api_client.get(self.SEARCH).status_code == 401
