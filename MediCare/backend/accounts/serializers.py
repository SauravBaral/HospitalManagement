from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Notification

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """User serializer for general use"""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'full_name', 'role', 'phone', 'avatar', 'is_active',
            'must_change_password', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Accept username OR email for login, include must_change_password flag."""

    def validate(self, attrs):
        username_or_email = attrs.get('username', '')
        if '@' in username_or_email:
            try:
                user_obj = User.objects.get(email=username_or_email)
                attrs['username'] = user_obj.username
            except User.DoesNotExist:
                pass

        data = super().validate(attrs)
        user = self.user

        if not user.role and user.is_superuser:
            user.role = 'admin'
            user.save(update_fields=['role'])

        data['user'] = UserSerializer(user).data
        data['must_change_password'] = user.must_change_password
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """User registration serializer"""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'role', 'phone'
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Passwords don't match"})
        attrs['role'] = 'patient'
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    """Change password serializer"""
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)
    new_password_confirm = serializers.CharField(required=True, min_length=8)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({"new_password": "Passwords don't match"})
        return attrs


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'type', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


class CreateReceptionistSerializer(serializers.Serializer):
    """Admin creates a receptionist account + profile in one step"""
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    email = serializers.EmailField()
    phone = serializers.CharField(required=False, default='')
    password = serializers.CharField(min_length=8)
    can_register_patients = serializers.BooleanField(default=True)
    can_schedule_appointments = serializers.BooleanField(default=True)
    can_view_records = serializers.BooleanField(default=False)
    can_manage_billing = serializers.BooleanField(default=True)
    notes = serializers.CharField(required=False, default='')

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value


class ReceptionistProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        from .models import ReceptionistProfile
        model = ReceptionistProfile
        fields = '__all__'
        read_only_fields = ['id', 'created_at']
