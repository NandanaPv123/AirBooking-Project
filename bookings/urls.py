from django.urls import path
from .views import BookingListCreateView,BookingDetailView,BookingUpdateView,BookingDeleteView
from .views import PaymentView,confirm_booking

urlpatterns = [
    path('bookings/', BookingListCreateView.as_view(), name='booking-list-create'),
    path('bookings/<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('bookings/update/<int:pk>/', BookingUpdateView.as_view(), name='booking-update'),
    path('bookings/delete/<int:pk>/', BookingDeleteView.as_view(), name='booking-delete'),
    path('bookings/<int:pk>/payment/', PaymentView.as_view(), name='booking-payment'),
    path('bookings/<int:pk>/confirm/', confirm_booking, name='booking-confirm'),
]