from rest_framework import serializers
from .models import Booking, Ticket

class BookingSerializer(serializers.ModelSerializer):
    trip_info = serializers.SerializerMethodField()
    class Meta:
        model = Booking
        fields = ("id","reference","passenger","trip","origin_stop","destination_stop",
                  "total_amount","status","expires_at","created_at","trip_info")
        read_only_fields = ("passenger","reference","status","expires_at","created_at")
    def get_trip_info(self, obj):
        return {
            "route_name": obj.trip.route.name,
            "departure_time": obj.trip.departure_time,
        }

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = "__all__"
