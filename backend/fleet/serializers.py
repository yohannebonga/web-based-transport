from rest_framework import serializers
from .models import Vehicle, Route, Trip

class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = "__all__"

class TripSerializer(serializers.ModelSerializer):
    route_name = serializers.CharField(source="route.name", read_only=True)
    available_seats = serializers.SerializerMethodField()
    class Meta:
        model = Trip
        fields = ("id","route_name","departure_time","estimated_arrival","status","vehicle","available_seats")
    def get_available_seats(self, obj):
        return obj.vehicle.seats.count()

class RouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Route
        fields = "__all__"
