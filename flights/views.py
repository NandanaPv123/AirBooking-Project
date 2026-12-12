import requests
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Flight
from .serializers import FlightSerializer, FlightStatusSerializer

class FlightListCreateView(generics.ListCreateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]

class FlightDetailView(generics.RetrieveAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [AllowAny]


class FlightUpdateView(generics.UpdateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]

class FlightDeleteView(generics.DestroyAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]


class FlightSearchView(generics.ListAPIView):
    serializer_class = FlightSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        departure = self.request.query_params.get('departure')
        arrival = self.request.query_params.get('arrival')
        travel_date = self.request.query_params.get('date')
        seats = self.request.query_params.get('seats')

        flights = Flight.objects.all()

        if departure:
            flights = flights.filter(
                departure_airport__icontains=departure
            )

        if arrival:
            flights = flights.filter(
                arrival_airport__icontains=arrival
            )

        if travel_date:
            flights = flights.filter(
                departure_time__date=travel_date
            )

        if seats:
            try:
                seats = int(seats)
                if seats < 1:
                    return Flight.objects.none()

                flights = flights.filter(
                    available_seats__gte=seats
                )
            except ValueError:
                return Flight.objects.none()

        return flights


class AdminFlightListView(generics.ListAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsAdminUser]


class AdminFlightStatusUpdateView(generics.UpdateAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightStatusSerializer
    permission_classes = [IsAdminUser]


class AirLabsFlightStatusView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        flight_number = request.query_params.get('flight_iata')

        if not flight_number:
            return Response(
                {'error': 'Please provide flight_iata.'},
                status=400
            )

        try:
            response = requests.get(
                'https://airlabs.co/api/v9/flight',
                params={
                    'flight_iata': flight_number,
                    'api_key': settings.AIRLABS_API_KEY
                },
                timeout=15
            )

            data = response.json()

            if response.status_code != 200 or 'error' in data:
                return Response(data, status=502)

            return Response(data)

        except requests.RequestException:
            return Response(
                {'error': 'Unable to connect to AirLabs.'},
                status=503
            )