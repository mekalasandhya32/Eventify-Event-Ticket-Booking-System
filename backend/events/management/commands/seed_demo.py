"""Create a demo admin, a demo user and sample events:  python manage.py seed_demo"""
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from events.models import Event

User = get_user_model()

SAMPLE_EVENTS = [
    ("CONC-001", "Arijit Singh Live", "Gachibowli Stadium, Hyderabad", "concert", 21, 1499, 200),
    ("CONF-001", "DevSummit 2027", "HITEX Exhibition Centre, Hyderabad", "conference", 35, 2999, 150),
    ("SPRT-001", "IPL Fan Night", "Rajiv Gandhi Stadium, Hyderabad", "sports", 10, 899, 500),
    ("THTR-001", "The Lion King - Musical", "Ravindra Bharathi, Hyderabad", "theatre", 14, 1250, 120),
    ("CONC-002", "Indie Rooftop Sessions", "Jubilee Hills Terrace, Hyderabad", "concert", 6, 599, 60),
    ("CONF-002", "AI & Cloud Meetup", "T-Hub, Hyderabad", "conference", 3, 0, 80),
]


class Command(BaseCommand):
    help = "Seed demo users and events."

    def handle(self, *args, **options):
        if not User.objects.filter(email="admin@example.com").exists():
            User.objects.create_user(
                username="admin@example.com", email="admin@example.com", first_name="Admin",
                password="Admin@12345", role=User.Role.ADMIN, is_staff=True,
            )
        if not User.objects.filter(email="user@example.com").exists():
            User.objects.create_user(
                username="user@example.com", email="user@example.com", first_name="Demo User",
                password="User@12345",
            )
        now = timezone.now()
        for code, name, venue, category, days, price, seats in SAMPLE_EVENTS:
            Event.objects.get_or_create(
                code=code,
                defaults=dict(
                    name=name, venue=venue, category=category,
                    starts_at=(now + timedelta(days=days)).replace(minute=0, second=0, microsecond=0),
                    price=Decimal(price), seats_available=seats,
                ),
            )
        self.stdout.write(self.style.SUCCESS(
            "Seeded. Admin: admin@example.com / Admin@12345   User: user@example.com / User@12345"
        ))
