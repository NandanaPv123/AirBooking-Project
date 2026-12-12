from django.urls import path
from .views import FlightListCreateView,FlightDetailView,FlightUpdateView,FlightDeleteView,FlightSearchView,AdminFlightListView,AdminFlightStatusUpdateView,AirLabsFlightStatusView

urlpatterns = [
    path('flights/', FlightListCreateView.as_view(), name='flight-list-create'),
    path('flights/<int:pk>/', FlightDetailView.as_view(), name='flight-detail'),
    path('flights/update/<int:pk>/', FlightUpdateView.as_view(), name='flight-update'),
    path('flights/delete/<int:pk>/', FlightDeleteView.as_view(), name='flight-delete'),
    path('flights/search/', FlightSearchView.as_view(), name='flight-search'),
    path('admin/flights/', AdminFlightListView.as_view(), name='admin-flights'),
    path('admin/flights/<int:pk>/status/',AdminFlightStatusUpdateView.as_view(),name='admin-flight-status'),
    path('flights/live-status/',AirLabsFlightStatusView.as_view()),
]
