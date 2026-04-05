from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from accounts.email_utils import send_doctor_credentials_email
from .models import DoctorProfile
from .serializers import DoctorProfileSerializer, CreateDoctorSerializer
from departments.models import Department

User = get_user_model()


class DoctorProfileViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.select_related('user', 'department').all()
    serializer_class = DoctorProfileSerializer
    filterset_fields = ['department', 'specialization']
    search_fields = ['user__first_name', 'user__last_name', 'specialization', 'license_number']

    def get_permissions(self):
        # Anyone can list/retrieve doctors (guest landing page)
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(detail=False, methods=['post'], url_path='create-doctor',
            permission_classes=[permissions.IsAuthenticated])
    def create_doctor(self, request):
        """Admin creates a doctor account and sends credentials via email"""
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Only admins can create doctor accounts.'},
                            status=status.HTTP_403_FORBIDDEN)

        serializer = CreateDoctorSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Create user account
        username = data['email'].split('@')[0]
        # Ensure unique username
        base = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base}{counter}"
            counter += 1

        user = User.objects.create_user(
            username=username,
            email=data['email'],
            password=data['password'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            phone=data.get('phone', ''),
            role='doctor',
            must_change_password=True,
        )

        # Create doctor profile
        department = None
        if data.get('department'):
            try:
                department = Department.objects.get(id=data['department'])
            except Department.DoesNotExist:
                pass

        profile = DoctorProfile.objects.create(
            user=user,
            specialization=data['specialization'],
            qualification=data['qualification'],
            experience=data.get('experience', 0),
            consultation_fee=data.get('consultation_fee', 0),
            department=department,
            license_number=data['license_number'],
            bio=data.get('bio', ''),
        )

        # Send email with credentials
        try:
            send_doctor_credentials_email(
                email=data['email'],
                first_name=data['first_name'],
                last_name=data['last_name'],
                username=username,
                password=data['password'],
            )
        except Exception:
            pass

        return Response(DoctorProfileSerializer(profile).data, status=status.HTTP_201_CREATED)
