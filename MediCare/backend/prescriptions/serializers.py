from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import Prescription


class PrescriptionSerializer(serializers.ModelSerializer):
    patient_detail = UserSerializer(source='patient', read_only=True)
    doctor_detail = UserSerializer(source='doctor', read_only=True)

    class Meta:
        model = Prescription
        fields = '__all__'
        read_only_fields = ['id', 'created_at']
