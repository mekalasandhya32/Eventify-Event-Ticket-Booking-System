from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from common.exceptions import NotFoundError

from . import services
from .filters import EventFilter
from .models import Event
from .serializers import AddSeatsSerializer, EventSerializer


def upcoming_events():
    return Event.objects.filter(starts_at__gt=timezone.now())


def get_event_or_404(pk):
    try:
        return Event.objects.get(pk=pk)
    except Event.DoesNotExist:
        raise NotFoundError("Event not found.")


class EventListCreateView(APIView):
    """GET: any logged-in user sees upcoming events. POST: admin creates one."""

    def get_permissions(self):
        return [IsAdminRole()] if self.request.method == "POST" else [IsAuthenticated()]

    def get(self, request):
        return Response(EventSerializer(upcoming_events(), many=True).data)

    def post(self, request):
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class EventSearchView(APIView):
    """Search upcoming events by name, venue, category, date range or price range."""

    def get(self, request):
        event_filter = EventFilter(request.query_params, queryset=upcoming_events())
        if not event_filter.is_valid():
            raise ValidationError(event_filter.errors)
        return Response(EventSerializer(event_filter.qs, many=True).data)


class EventDetailView(APIView):
    """GET: any logged-in user. PUT/PATCH/DELETE: admin only."""

    def get_permissions(self):
        return [IsAuthenticated()] if self.request.method == "GET" else [IsAdminRole()]

    def get(self, request, pk):
        return Response(EventSerializer(get_event_or_404(pk)).data)

    def put(self, request, pk, partial=False):
        event = get_event_or_404(pk)
        serializer = EventSerializer(event, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request, pk):
        return self.put(request, pk, partial=True)

    def delete(self, request, pk):
        get_event_or_404(pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AddSeatsView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        # Validate the raw JSON value ourselves so "50", 1.5, true, 0 are all rejected clearly.
        event = services.add_seats(pk, request.data.get("seats"))
        return Response(EventSerializer(event).data)
