from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from accounts.models import User
from fleet.models import Vehicle, Seat, Route, RouteStop, BusStop, Trip
from .models import Reservation

class BookingTests(TestCase):
    def setUp(self):
        self.user=User.objects.create_user(username="testpassenger",password="StrongPass123!")
        self.vehicle=Vehicle.objects.create(plate_number="TEST-1",model="Coach",capacity=20,status="active")
        self.seats=[Seat.objects.create(vehicle=self.vehicle,seat_number=str(i)) for i in range(1,4)]
        self.route=Route.objects.create(name="Test Route")
        origin=BusStop.objects.create(name="Origin",city="Addis Ababa")
        destination=BusStop.objects.create(name="Destination",city="Bahir Dar")
        RouteStop.objects.create(route=self.route,stop=origin,stop_order=1)
        RouteStop.objects.create(route=self.route,stop=destination,stop_order=2)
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

    def test_search_filters_by_date_and_route_cities(self):
        response=self.client.get(
            f"/api/trips/search/?date={self.trip.departure_time.date()}&from=Addis%20Ababa&to=Bahir%20Dar")
        self.assertEqual(response.status_code,200)
        self.assertEqual(len(response.data),1)
        self.assertEqual(response.data[0]["stops"][0]["sequence"],1)

    def test_seat_availability_updates_after_hold(self):
        url=f"/api/trips/{self.trip.id}/seats/?origin_sequence=1&destination_sequence=2"
        before=self.client.get(url)
        self.assertTrue(next(seat for seat in before.data if seat["id"]==str(self.seats[0].id))["available"])
        held=self.client.post("/api/bookings/hold/",{
            "trip_id":str(self.trip.id),"seat_ids":[str(self.seats[0].id)],
            "origin_sequence":1,"destination_sequence":2,"fare_per_seat":850},format="json")
        self.assertEqual(held.status_code,201)
        after=self.client.get(url)
        self.assertFalse(next(seat for seat in after.data if seat["id"]==str(self.seats[0].id))["available"])
        search=self.client.get("/api/trips/search/")
        self.assertEqual(search.data[0]["available_seats"],2)
