from django.contrib import admin
from .models import Booking, Reservation, Payment, Ticket
admin.site.register(Booking); admin.site.register(Reservation); admin.site.register(Payment); admin.site.register(Ticket)
