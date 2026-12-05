from rest_framework import serializers
from django.db.models import Q
from django.utils import timezone
from bookings.models import Reservation
from .models import Vehicle, Route, RouteStop, Trip

class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = "__all__"

class TripSerializer(serializers.ModelSerializer):
    route_name = serializers.CharField(source="route.name", read_only=True)
    available_seats = serializers.SerializerMethodField()
    stops = serializers.SerializerMethodField()
    class Meta:
        model = Trip
        fields = ("id","route_name","departure_time","estimated_arrival","status","vehicle","available_seats","stops")
    def get_available_seats(self, obj):
        reserved = Reservation.objects.filter(trip=obj).filter(
            Q(status="confirmed") | Q(status="held", held_until__gt=timezone.now())
        ).values("seat_id")
        return obj.vehicle.seats.exclude(id__in=reserved).count()
    def get_stops(self, obj):
        stops = RouteStop.objects.filter(route=obj.route).select_related("stop").order_by("stop_order")
        return [{"sequence": stop.stop_order, "name": stop.stop.name, "city": stop.stop.city} for stop in stops]

class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = "__all__"
