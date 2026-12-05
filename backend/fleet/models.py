import uuid
from django.conf import settings
from django.db import models

class Vehicle(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plate_number = models.CharField(max_length=30, unique=True)
    model = models.CharField(max_length=100)
    capacity = models.PositiveIntegerField()
    status = models.CharField(max_length=30, default="active")
    def __str__(self):
        return self.plate_number

class Seat(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name="seats")
    seat_number = models.CharField(max_length=10)
    seat_type = models.CharField(max_length=30, default="standard")
    class Meta:
        unique_together = ("vehicle", "seat_number")

class DriverProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="driver_profile")
    licence_number = models.CharField(max_length=50, unique=True)
    licence_expiry = models.DateField()

class BusStop(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    city = models.CharField(max_length=100)
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True)

class Route(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

class RouteStop(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    route = models.ForeignKey(Route, on_delete=models.CASCADE, related_name="stops")
    stop = models.ForeignKey(BusStop, on_delete=models.CASCADE)
    stop_order = models.PositiveIntegerField()
    distance_km = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    class Meta:
        unique_together = ("route", "stop_order")

class Trip(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    route = models.ForeignKey(Route, on_delete=models.PROTECT)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT)
    driver = models.ForeignKey(DriverProfile, on_delete=models.PROTECT, null=True, blank=True)
    departure_time = models.DateTimeField()
    estimated_arrival = models.DateTimeField()
    status = models.CharField(max_length=30, default="scheduled")
