from django.conf import settings
from django.db import models
from django.utils import timezone

from events.models import Event


class Booking(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="bookings")
    tickets = models.PositiveIntegerField()
    # Ticket price at the moment of booking x tickets. Stored so later price edits don't change history.
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    booked_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.CONFIRMED)

    class Meta:
        ordering = ["-booked_at", "-id"]

    def __str__(self):
        return f"Booking #{self.pk} ({self.status})"

    @property
    def can_cancel(self) -> bool:
        return self.status == self.Status.CONFIRMED and self.event.starts_at > timezone.now()
