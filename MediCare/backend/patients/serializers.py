from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import PatientProfile


class PatientProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = PatientProfile
        fields = '__all__'
        read_only_fields = ['id', 'created_at']
