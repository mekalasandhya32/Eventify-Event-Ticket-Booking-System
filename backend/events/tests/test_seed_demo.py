import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from events.models import Event

pytestmark = pytest.mark.django_db


def test_seed_demo_is_idempotent():
    call_command("seed_demo")
    call_command("seed_demo")
    assert Event.objects.count() == 6
    assert get_user_model().objects.get(email="admin@example.com").is_admin
