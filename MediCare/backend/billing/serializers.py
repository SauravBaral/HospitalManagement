from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import Bill


class BillSerializer(serializers.ModelSerializer):
    patient_detail = UserSerializer(source='patient', read_only=True)

    class Meta:
        model = Bill
        fields = '__all__'
        read_only_fields = ['id', 'created_at']
