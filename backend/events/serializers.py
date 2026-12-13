from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    # Declared explicitly (no automatic UniqueValidator) so we control the message
    # and correctly exclude the event being updated.
    code = serializers.CharField(max_length=30)
    has_started = serializers.BooleanField(read_only=True)
    is_sold_out = serializers.BooleanField(read_only=True)

    class Meta:
        model = Event
        fields = (
            "id", "code", "name", "venue", "category", "starts_at",
            "price", "seats_available", "has_started", "is_sold_out",
        )

    def validate_code(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Event code cannot be blank.")
        clash = Event.objects.filter(code__iexact=value)
        if self.instance is not None:
            clash = clash.exclude(pk=self.instance.pk)
        if clash.exists():
            raise serializers.ValidationError("An event with this code already exists.")
        return value

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value

    def validate_seats_available(self, value):
        if value < 0:
            raise serializers.ValidationError("Seats available cannot be negative.")
        return value


class AddSeatsSerializer(serializers.Serializer):
    seats = serializers.IntegerField(min_value=1)
