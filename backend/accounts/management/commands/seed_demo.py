from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from accounts.models import User
from fleet.models import Vehicle, Seat, BusStop, Route, RouteStop, Trip

class Command(BaseCommand):
    help="Seed demo OPBTMS data"
    def handle(self,*args,**options):
        admin,_=User.objects.get_or_create(username="admin",defaults={
            "email":"admin@ethiogo.et","role":"Administrator","is_staff":True,"is_superuser":True})
        admin.set_password("Admin@123"); admin.save()
        vehicle,_=Vehicle.objects.get_or_create(plate_number="3-28749",
            defaults={"model":"Mercedes Benz Tourismo","capacity":20,"status":"active"})
        for number in range(1,21):
            Seat.objects.get_or_create(vehicle=vehicle,seat_number=str(number))
        route,_=Route.objects.get_or_create(name="Addis Ababa - Bahir Dar")
        addis,_=BusStop.objects.get_or_create(name="Addis Ababa",city="Addis Ababa")
        bahir,_=BusStop.objects.get_or_create(name="Bahir Dar",city="Bahir Dar")
        RouteStop.objects.get_or_create(route=route,stop=addis,
            defaults={"stop_order":1,"distance_km":0})
        RouteStop.objects.get_or_create(route=route,stop=bahir,
            defaults={"stop_order":2,"distance_km":450})
        start=timezone.now().replace(hour=6,minute=30,second=0,microsecond=0)+timedelta(days=1)
        Trip.objects.get_or_create(route=route,vehicle=vehicle,departure_time=start,
            defaults={"estimated_arrival":start+timedelta(hours=6,minutes=15),"status":"scheduled"})
        self.stdout.write(self.style.SUCCESS("Seeded demo data. Login: admin / Admin@123"))
