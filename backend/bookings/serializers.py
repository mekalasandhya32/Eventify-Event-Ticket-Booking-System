from rest_framework import serializers

from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    event = serializers.SerializerMethodField()
    can_cancel = serializers.BooleanField(read_only=True)

    class Meta:
        model = Booking
        fields = ("id", "event", "tickets", "total_price", "booked_at", "status", "can_cancel")

    def get_event(self, obj):
        e = obj.event
        return {
            "id": e.id, "code": e.code, "name": e.name, "venue": e.venue,
            "category": e.category, "starts_at": e.starts_at,
        }
