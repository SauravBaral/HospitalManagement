from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import Appointment, Slot


class SlotSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField()
    doctor_specialization = serializers.SerializerMethodField()
    doctor_fee = serializers.SerializerMethodField()

    class Meta:
        model = Slot
        fields = [
            'id', 'doctor', 'doctor_name', 'doctor_specialization', 'doctor_fee',
            'date', 'start_time', 'end_time', 'is_booked', 'created_at',
        ]
        read_only_fields = ['id', 'doctor', 'is_booked', 'created_at']

    def get_doctor_name(self, obj):
        return obj.doctor.get_full_name()

    def get_doctor_specialization(self, obj):
        try:
            return obj.doctor.doctor_profile.specialization
        except Exception:
            return ''

    def get_doctor_fee(self, obj):
        try:
            return str(obj.doctor.doctor_profile.consultation_fee)
        except Exception:
            return '0'


class AppointmentSerializer(serializers.ModelSerializer):
    patient_detail = UserSerializer(source='patient', read_only=True)
    doctor_detail = UserSerializer(source='doctor', read_only=True)
    slot_detail = SlotSerializer(source='slot', read_only=True)

    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'patient': {'required': False},
            'doctor': {'required': False},
            'date': {'required': False},
            'time_slot': {'required': False},
        }
