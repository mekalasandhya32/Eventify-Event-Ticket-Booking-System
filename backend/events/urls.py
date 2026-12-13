from django.urls import path

from bookings.views import BookTicketsView

from .views import AddSeatsView, EventDetailView, EventListCreateView, EventSearchView

urlpatterns = [
    path("api/events", EventListCreateView.as_view(), name="event-list"),
    path("api/events/search", EventSearchView.as_view(), name="event-search"),
    path("api/events/<int:pk>", EventDetailView.as_view(), name="event-detail"),
    path("api/events/<int:pk>/book", BookTicketsView.as_view(), name="event-book"),
    path("api/events/<int:pk>/add-seats", AddSeatsView.as_view(), name="event-add-seats"),
]
