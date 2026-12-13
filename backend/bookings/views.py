from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from events.serializers import EventSerializer

from . import services
from .models import Booking
from .serializers import BookingSerializer


class BookTicketsView(APIView):
    """POST /api/events/:id/book   body: {"tickets": 2}"""

    def post(self, request, pk):
        booking = services.book_tickets(request.user, pk, request.data.get("tickets"))
        booking.event.refresh_from_db()
        return Response(
            {"booking": BookingSerializer(booking).data, "event": EventSerializer(booking.event).data},
            status=status.HTTP_201_CREATED,
        )


class MyBookingsView(APIView):
    """GET /api/bookings/me"""

    def get(self, request):
        bookings = Booking.objects.filter(user=request.user).select_related("event")
        return Response(BookingSerializer(bookings, many=True).data)


class CancelBookingView(APIView):
    """POST /api/bookings/:id/cancel"""

    def post(self, request, pk):
        booking = services.cancel_booking(request.user, pk)
        return Response(BookingSerializer(booking).data)
