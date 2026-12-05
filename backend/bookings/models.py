import uuid
from django.conf import settings
from django.db import models
from fleet.models import Trip, Seat

class Booking(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=40, unique=True)
    passenger = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    trip = models.ForeignKey(Trip, on_delete=models.PROTECT)
    origin_stop = models.PositiveIntegerField()
    destination_stop = models.PositiveIntegerField()
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=30, default="pending")
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Reservation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE)
    seat = models.ForeignKey(Seat, on_delete=models.PROTECT)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="reservations")
    origin_sequence = models.PositiveIntegerField()
    destination_sequence = models.PositiveIntegerField()
    status = models.CharField(max_length=30, default="held")
    held_until = models.DateTimeField(null=True, blank=True)

class Payment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.ForeignKey(Booking, on_delete=models.PROTECT, related_name="payments")
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    provider = models.CharField(max_length=30, default="Chapa")
    transaction_reference = models.CharField(max_length=100, unique=True)
    provider_transaction_id = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=30, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)
    verified_at = models.DateTimeField(null=True, blank=True)

class Ticket(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name="ticket")
    ticket_number = models.CharField(max_length=50, unique=True)
    qr_token_hash = models.CharField(max_length=255, unique=True)
    status = models.CharField(max_length=30, default="active")
    issued_at = models.DateTimeField(auto_now_add=True)
