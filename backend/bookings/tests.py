from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from accounts.models import User
from fleet.models import Vehicle, Seat, Route, Trip
from .models import Reservation

class BookingTests(TestCase):
    def setUp(self):
        self.user=User.objects.create_user(username="testpassenger",password="StrongPass123!")
        self.vehicle=Vehicle.objects.create(plate_number="TEST-1",model="Coach",capacity=20,status="active")
        self.seats=[Seat.objects.create(vehicle=self.vehicle,seat_number=str(i)) for i in range(1,4)]
        self.route=Route.objects.create(name="Test Route")
        start=timezone.now()+timedelta(hours=1)
        self.trip=Trip.objects.create(route=self.route,vehicle=self.vehicle,
            departure_time=start,estimated_arrival=start+timedelta(hours=3),status="scheduled")
        self.client=APIClient()
        self.client.force_authenticate(self.user)

    def test_holds_available_seat(self):
        response=self.client.post("/api/bookings/hold/",{
            "trip_id":str(self.trip.id),"seat_ids":[str(self.seats[0].id)],
            "origin_sequence":1,"destination_sequence":2,"fare_per_seat":850},format="json")
        self.assertEqual(response.status_code,201)
        self.assertEqual(Reservation.objects.count(),1)

    def test_rejects_conflicting_reservation(self):
        first=self.client.post("/api/bookings/hold/",{
            "trip_id":str(self.trip.id),"seat_ids":[str(self.seats[0].id)],
            "origin_sequence":1,"destination_sequence":2,"fare_per_seat":850},format="json")
        self.assertEqual(first.status_code,201)
        second=self.client.post("/api/bookings/hold/",{
            "trip_id":str(self.trip.id),"seat_ids":[str(self.seats[0].id)],
            "origin_sequence":1,"destination_sequence":2,"fare_per_seat":850},format="json")
        self.assertEqual(second.status_code,409)
