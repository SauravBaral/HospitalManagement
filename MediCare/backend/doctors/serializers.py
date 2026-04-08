from rest_framework import serializers
from django.contrib.auth import get_user_model
from accounts.serializers import UserSerializer
from .models import DoctorProfile

User = get_user_model()


class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    avg_rating = serializers.SerializerMethodField()
    total_ratings = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = '__all__'
        read_only_fields = ['id', 'created_at']

    def get_avg_rating(self, obj):
        from appointments.models import Appointment
        from django.db.models import Avg
        result = Appointment.objects.filter(doctor=obj.user, rating__isnull=False).aggregate(avg=Avg('rating'))
        return round(result['avg'], 1) if result['avg'] else 0

    def get_total_ratings(self, obj):
        from appointments.models import Appointment
        return Appointment.objects.filter(doctor=obj.user, rating__isnull=False).count()


class CreateDoctorSerializer(serializers.Serializer):
    """Admin creates a doctor account + profile in one step"""
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    email = serializers.EmailField()
    phone = serializers.CharField(required=False, default='')
    password = serializers.CharField(min_length=8)
    specialization = serializers.CharField()
    qualification = serializers.CharField()
    experience = serializers.IntegerField(default=0)
    consultation_fee = serializers.DecimalField(max_digits=10, decimal_places=2, default=0)
    department = serializers.IntegerField(required=False, allow_null=True)
    license_number = serializers.CharField()
    bio = serializers.CharField(required=False, default='')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate_license_number(self, value):
        if DoctorProfile.objects.filter(license_number=value).exists():
            raise serializers.ValidationError("This license number is already registered.")
        return value
