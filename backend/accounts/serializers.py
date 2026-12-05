from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User, Passenger

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ("id", "username", "email", "phone", "password", "first_name", "last_name")
    def validate_password(self, value):
        validate_password(value)
        return value
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data, role="Passenger")
        Passenger.objects.create(user=user)
        return user

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "phone", "role", "first_name", "last_name")
