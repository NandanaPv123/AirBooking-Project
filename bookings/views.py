from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import api_view,permission_classes

from .models import Booking
from .serializers import BookingSerializer


class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        flight = serializer.validated_data['flight']
        seats = serializer.validated_data['seats_booked']

        if seats > flight.available_seats:
            raise ValidationError("Not enough seats available")

        serializer.save(user=self.request.user)

        flight.available_seats -= seats
        flight.save()


class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)


class BookingUpdateView(generics.UpdateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

    def perform_update(self, serializer):
        booking = self.get_object()

        old_flight = booking.flight
        old_seats = booking.seats_booked

        new_flight = serializer.validated_data.get(
            'flight', old_flight
        )
        new_seats = serializer.validated_data.get(
            'seats_booked', old_seats
        )

        if new_flight == old_flight:
            available = old_flight.available_seats + old_seats
        else:
            available = new_flight.available_seats

        if new_seats > available:
            raise ValidationError("Not enough seats available")

        serializer.save()

        if new_flight == old_flight:
            old_flight.available_seats = available - new_seats
            old_flight.save()
        else:
            old_flight.available_seats += old_seats
            old_flight.save()

            new_flight.available_seats -= new_seats
            new_flight.save()


class BookingDeleteView(generics.DestroyAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        flight = instance.flight
        flight.available_seats += instance.seats_booked
        flight.save()

        instance.delete()



class PaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            booking = Booking.objects.get(
                id=pk,
                user=request.user
            )
        except Booking.DoesNotExist:
            return Response(
                {"error": "Booking not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        if booking.payment_status == 'paid':
            return Response(
                {"message": "Payment already completed"}
            )

        booking.payment_status = 'paid'
        booking.save()

        return Response({
            "message": "Payment successful",
            "booking_id": booking.id,
            "payment_status": booking.payment_status
        }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def confirm_booking(request, pk):
    try:
        booking = Booking.objects.get(id=pk,user=request.user)
    except Booking.DoesNotExist:
        return Response({"error": "Booking not found"},status=status.HTTP_404_NOT_FOUND)

    if booking.payment_status != 'paid':
            return Response({"error": "Please complete payment first"},status=status.HTTP_400_BAD_REQUEST)


    return Response({
            "message": "Booking confirmed successfully",
            "booking_id": booking.id,
            "booking_status": "confirmed"
            }, status=status.HTTP_200_OK)