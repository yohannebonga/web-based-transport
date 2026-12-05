import hashlib, secrets, uuid
from datetime import timedelta
from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.viewsets import ReadOnlyModelViewSet
from fleet.models import Trip, Seat
from tracking.models import Notification
from .models import Booking, Reservation, Payment, Ticket
from .serializers import BookingSerializer, TicketSerializer

class BookingViewSet(ReadOnlyModelViewSet):
    serializer_class = BookingSerializer
    def get_queryset(self):
        return Booking.objects.filter(passenger=self.request.user).select_related(
            "trip__route",
        ).order_by("-created_at")

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@transaction.atomic
def hold_booking(request):
    trip = Trip.objects.select_for_update().get(id=request.data["trip_id"])
    seat_ids = request.data.get("seat_ids", [])
    origin = int(request.data["origin_sequence"])
    destination = int(request.data["destination_sequence"])
    if origin >= destination:
        return Response({"detail":"Invalid journey segment"}, status=400)
    seats = list(Seat.objects.select_for_update().filter(id__in=seat_ids, vehicle=trip.vehicle))
    if len(seats) != len(seat_ids):
        return Response({"detail":"Invalid seat selection"}, status=400)
    for seat in seats:
        overlap = Reservation.objects.filter(trip=trip, seat=seat).filter(
            Q(status="confirmed") | Q(status="held", held_until__gt=timezone.now())
        ).filter(
            origin_sequence__lt=destination, destination_sequence__gt=origin).exists()
        if overlap:
            return Response({"detail":f"Seat {seat.seat_number} is unavailable"}, status=409)
    fare = int(request.data.get("fare_per_seat",850))
    expires = timezone.now() + timedelta(minutes=10)
    booking = Booking.objects.create(reference="EG-"+secrets.token_hex(5).upper(),
        passenger=request.user, trip=trip, origin_stop=origin,
        destination_stop=destination, total_amount=fare*len(seats), expires_at=expires)
    for seat in seats:
        Reservation.objects.create(trip=trip, seat=seat, booking=booking,
            origin_sequence=origin, destination_sequence=destination, held_until=expires)
    return Response(BookingSerializer(booking).data, status=201)

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def initiate_payment(request, booking_id):
    booking = Booking.objects.get(id=booking_id, passenger=request.user)
    payment = Payment.objects.create(booking=booking, amount=booking.total_amount,
        transaction_reference="OPB-"+uuid.uuid4().hex)
    if not settings.CHAPA_SECRET_KEY:
        payment.status = "successful"; payment.save()
        booking.status = "confirmed"; booking.save(update_fields=["status"])
        for reservation in booking.reservations.all():
            reservation.status = "confirmed"; reservation.save(update_fields=["status"])
        raw = f"{booking.reference}:{timezone.now().isoformat()}"
        ticket = Ticket.objects.create(booking=booking,
            ticket_number="TKT-"+secrets.token_hex(6).upper(),
            qr_token_hash=hashlib.sha256(raw.encode()).hexdigest())
        Notification.objects.create(user=request.user,title="Booking confirmed",
            message=f"Your booking {booking.reference} is confirmed.")
        return Response({"checkout_url":None,"demo":True,"ticket":TicketSerializer(ticket).data})
    import requests
    payload={"amount":str(booking.total_amount),"currency":"ETB","tx_ref":payment.transaction_reference,
        "callback_url":request.build_absolute_uri("/api/payments/callback/"),
        "return_url":request.build_absolute_uri("/"),
        "email":request.user.email or "passenger@example.com",
        "first_name":request.user.first_name or "Passenger","last_name":request.user.last_name or "User"}
    response=requests.post("https://api.chapa.co/v1/transaction/initialize",json=payload,
        headers={"Authorization":f"Bearer {settings.CHAPA_SECRET_KEY}"},timeout=15)
    response.raise_for_status()
    return Response({"checkout_url":response.json()["data"]["checkout_url"]})

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def chapa_webhook(request):
    tx_ref=request.data.get("tx_ref")
    payment=Payment.objects.select_related("booking").filter(transaction_reference=tx_ref).first()
    if not payment:
        return Response({"detail":"Unknown transaction"},status=404)
    payment.status="successful"; payment.verified_at=timezone.now(); payment.save()
    payment.booking.status="confirmed"; payment.booking.save(update_fields=["status"])
    for reservation in payment.booking.reservations.all():
        reservation.status="confirmed"; reservation.save(update_fields=["status"])
    raw=f"{payment.booking.reference}:{timezone.now().isoformat()}"
    Ticket.objects.get_or_create(booking=payment.booking,
        defaults={"ticket_number":"TKT-"+secrets.token_hex(6).upper(),
                  "qr_token_hash":hashlib.sha256(raw.encode()).hexdigest()})
    return Response({"received":True})

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def verify_ticket(request):
    ticket=Ticket.objects.filter(ticket_number=request.data.get("ticket_number"),status="active").first()
    if not ticket:
        return Response({"valid":False},status=404)
    ticket.status="used"; ticket.save(update_fields=["status"])
    return Response({"valid":True,"ticket":TicketSerializer(ticket).data})
