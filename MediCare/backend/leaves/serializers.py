from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import LeaveRequest


class LeaveRequestSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)
    reviewed_by_detail = UserSerializer(source='reviewed_by', read_only=True)
    days = serializers.ReadOnlyField()

    class Meta:
        model = LeaveRequest
        fields = '__all__'
        read_only_fields = ['id', 'user', 'status', 'admin_remarks',
                            'reviewed_by', 'reviewed_at', 'created_at', 'updated_at']


class LeaveReviewSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['approved', 'rejected'])
    admin_remarks = serializers.CharField(required=False, default='')
