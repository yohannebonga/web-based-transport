from django.utils import timezone
from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from fleet.models import Trip
from .models import GPSLocation

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def update_location(request):
    trip=Trip.objects.select_related("vehicle","driver").get(id=request.data["trip_id"])
    if trip.driver is None or trip.driver.user_id != request.user.id:
        return Response({"detail":"You are not assigned to this trip"},status=403)
    location=GPSLocation.objects.create(trip=trip,vehicle=trip.vehicle,driver=request.user,
        latitude=request.data["latitude"],longitude=request.data["longitude"],
        speed_kmh=request.data.get("speed_kmh"),
        recorded_at=request.data.get("recorded_at") or timezone.now())
    return Response({"id":location.id,"received_at":location.received_at})
