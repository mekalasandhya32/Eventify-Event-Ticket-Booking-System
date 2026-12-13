from django.db import models
from django.utils import timezone


class Event(models.Model):
    """A bookable event. `code` is a unique, human-friendly identifier (e.g. CONF-2026-01)."""

    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=50)  # e.g. concert, conference, sports, theatre
    starts_at = models.DateTimeField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    seats_available = models.PositiveIntegerField()

    class Meta:
        ordering = ["starts_at", "id"]

    def __str__(self):
        return f"{self.code} - {self.name}"

    @property
    def has_started(self) -> bool:
        return self.starts_at <= timezone.now()

    @property
    def is_sold_out(self) -> bool:
        return self.seats_available == 0
