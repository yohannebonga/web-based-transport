"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from accounts.views import RegisterView, MeView
from fleet.views import VehicleViewSet, RouteViewSet, TripViewSet
from bookings.views import BookingViewSet, hold_booking, initiate_payment, chapa_webhook, verify_ticket
from tracking.views import update_location
from config.report_views import summary, export_report

router=DefaultRouter()
router.register("vehicles",VehicleViewSet)
router.register("routes",RouteViewSet)
router.register("trips",TripViewSet)
router.register("bookings",BookingViewSet,basename="booking")

urlpatterns=[
    path("admin/",admin.site.urls),
    path("api/auth/register/",RegisterView.as_view()),
    path("api/auth/login/",TokenObtainPairView.as_view()),
    path("api/auth/refresh/",TokenRefreshView.as_view()),
    path("api/auth/me/",MeView.as_view()),
    path("api/bookings/hold/",hold_booking),
    path("api/bookings/<uuid:booking_id>/payment/",initiate_payment),
    path("api/",include(router.urls)),
    path("api/payments/callback/",chapa_webhook),
    path("api/tickets/verify/",verify_ticket),
    path("api/tracking/update/",update_location),
    path("api/reports/summary/",summary),
    path("api/reports/export/",export_report),
]
