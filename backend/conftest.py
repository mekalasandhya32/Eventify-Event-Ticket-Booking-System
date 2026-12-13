"""Shared pytest fixtures."""
from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from events.models import Event

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(
        username="user@example.com", email="user@example.com", first_name="Test User", password="Passw0rd!"
    )


@pytest.fixture
def other_user(db):
    return User.objects.create_user(
        username="other@example.com", email="other@example.com", first_name="Other", password="Passw0rd!"
    )


@pytest.fixture
def admin(db):
    return User.objects.create_user(
        username="admin@example.com", email="admin@example.com", first_name="Admin",
        password="Passw0rd!", role=User.Role.ADMIN,
    )


def _client_for(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


@pytest.fixture
def user_client(user):
    return _client_for(user)


@pytest.fixture
def other_client(other_user):
    return _client_for(other_user)


@pytest.fixture
def admin_client(admin):
    return _client_for(admin)


@pytest.fixture
def make_event(db):
    """Factory: make_event(code="X1", days=5, seats=10, price="100.00", **overrides)."""
    counter = {"n": 0}

    def _make(days=5, **kwargs):
        counter["n"] += 1
        data = dict(
            code=f"EVT-{counter['n']}", name=f"Event {counter['n']}", venue="Main Hall",
            category="concert", starts_at=timezone.now() + timedelta(days=days),
            price=Decimal("100.00"), seats_available=10,
        )
        if "seats" in kwargs:
            data["seats_available"] = kwargs.pop("seats")
        data.update(kwargs)
        return Event.objects.create(**data)

    return _make


@pytest.fixture
def event(make_event):
    return make_event()
