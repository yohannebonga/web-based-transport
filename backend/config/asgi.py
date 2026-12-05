import os
from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE","config.settings")
django_asgi_app=get_asgi_application()

from django.urls import re_path
from tracking.consumers import TrackingConsumer

application=ProtocolTypeRouter({
    "http":django_asgi_app,
    "websocket":AuthMiddlewareStack(URLRouter([
        re_path(r"ws/trips/(?P<trip_id>[^/]+)/$",TrackingConsumer.as_asgi()),
    ])),
})
