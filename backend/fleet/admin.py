from django.contrib import admin
from .models import Vehicle, Seat, DriverProfile, Route, RouteStop, BusStop, Trip
admin.site.register(Vehicle); admin.site.register(Seat); admin.site.register(DriverProfile)
admin.site.register(Route); admin.site.register(RouteStop); admin.site.register(BusStop); admin.site.register(Trip)
