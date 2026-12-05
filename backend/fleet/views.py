from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from bookings.models import Booking, Reservation
from tracking.models import GPSLocation
from .models import Vehicle, Route, RouteStop, Trip
from .serializers import VehicleSerializer, RouteSerializer, TripSerializer

class StaffWriteMixin:
    def get_permissions(self):
        return [permissions.AllowAny()] if self.action in ("list","retrieve") else [permissions.IsAuthenticated()]

class VehicleViewSet(StaffWriteMixin, viewsets.ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer

class RouteViewSet(StaffWriteMixin, viewsets.ModelViewSet):
    queryset = Route.objects.filter(is_active=True)
    serializer_class = RouteSerializer

class TripViewSet(StaffWriteMixin, viewsets.ModelViewSet):
    queryset = Trip.objects.select_related("route","vehicle").all()
    serializer_class = TripSerializer
    @action(detail=False, methods=["get"], permission_classes=[permissions.AllowAny])
    def search(self, request):
        queryset = self.queryset.filter(status="scheduled")
        date = request.query_params.get("date")
        if date:
            queryset = queryset.filter(departure_time__date=date)
        origin = request.query_params.get("from")
        destination = request.query_params.get("to")
        if origin:
            queryset = queryset.filter(route__stops__stop__city__iexact=origin)
        if destination:
            queryset = queryset.filter(route__stops__stop__city__iexact=destination)
        return Response(TripSerializer(queryset, many=True).data)

    @action(detail=True, methods=["get"], permission_classes=[permissions.AllowAny])
    def seats(self, request, pk=None):
        trip = self.get_object()
        origin = request.query_params.get("origin_sequence")
        destination = request.query_params.get("destination_sequence")
        reservations = Reservation.objects.filter(trip=trip).filter(
            Q(status="confirmed") | Q(status="held", held_until__gt=timezone.now())
        )
        if origin and destination:
            reservations = reservations.filter(
                origin_sequence__lt=int(destination),
                destination_sequence__gt=int(origin),
            )
        reserved_ids = set(reservations.values_list("seat_id", flat=True))
        seats = trip.vehicle.seats.order_by("seat_number")
        return Response([
            {"id": str(seat.id), "seat_number": seat.seat_number, "available": seat.id not in reserved_ids}
            for seat in seats
        ])

    @action(detail=True, methods=["get"], permission_classes=[permissions.IsAuthenticated])
    def location(self, request, pk=None):
        trip = self.get_object()
        is_passenger = Booking.objects.filter(passenger=request.user, trip=trip).exists()
        is_driver = trip.driver_id and trip.driver.user_id == request.user.id
        if not (is_passenger or is_driver or request.user.is_staff):
            return Response({"detail": "You are not allowed to view this trip's location."}, status=403)
        location = GPSLocation.objects.filter(trip=trip).order_by("-recorded_at").first()
        if not location:
            return Response({"detail": "No live location has been reported for this trip yet."}, status=404)
        return Response({
            "latitude": location.latitude,
            "longitude": location.longitude,
            "speed_kmh": location.speed_kmh,
            "recorded_at": location.recorded_at,
            "vehicle": trip.vehicle.plate_number,
        })
