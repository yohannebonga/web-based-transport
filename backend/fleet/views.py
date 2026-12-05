from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Vehicle, Route, Trip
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
        return Response(TripSerializer(queryset, many=True).data)
