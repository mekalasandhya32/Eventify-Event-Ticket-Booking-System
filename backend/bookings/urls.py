from django.urls import path

from .views import CancelBookingView, MyBookingsView

urlpatterns = [
    path("me", MyBookingsView.as_view(), name="booking-me"),
    path("<int:pk>/cancel", CancelBookingView.as_view(), name="booking-cancel"),
]
