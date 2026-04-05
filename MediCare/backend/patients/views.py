from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.conf import settings as django_settings
from .models import PatientProfile
from .serializers import PatientProfileSerializer

User = get_user_model()


class PatientProfileViewSet(viewsets.ModelViewSet):
    queryset = PatientProfile.objects.select_related('user').all()
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['gender', 'blood_group']
    search_fields = ['user__first_name', 'user__last_name', 'user__email', 'user__phone']

    @action(detail=False, methods=['post'], url_path='register-patient')
    def register_patient(self, request):
        """Receptionist registers a new patient and sends credentials via email."""
        if request.user.role not in ('admin', 'receptionist'):
            return Response({'error': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

        data = request.data
        required = ['first_name', 'last_name', 'email', 'password']
        for f in required:
            if not data.get(f):
                return Response({f: 'This field is required.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=data['email']).exists():
            return Response({'email': 'A user with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

        username = data['email'].split('@')[0]
        base = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base}{counter}"
            counter += 1

        user = User.objects.create_user(
            username=username, email=data['email'], password=data['password'],
            first_name=data['first_name'], last_name=data['last_name'],
            phone=data.get('phone', ''), role='patient', must_change_password=True,
        )

        profile = PatientProfile.objects.create(
            user=user,
            date_of_birth=data.get('date_of_birth') or None,
            gender=data.get('gender', ''),
            blood_group=data.get('blood_group', ''),
            address=data.get('address', ''),
            emergency_contact=data.get('emergency_contact', ''),
        )

        # Send credentials email
        send_mail(
            subject='Your Patient Account — Medicare Connect',
            message=f'Dear {data["first_name"]} {data["last_name"]},\n\n'
                    f'Your patient account has been created on Medicare Connect.\n\n'
                    f'Login Credentials:\n  Email: {data["email"]}\n  Username: {username}\n  Password: {data["password"]}\n\n'
                    f'Login at: http://localhost:5173\n\n'
                    f'You will be asked to change your password on first login.\n\n'
                    f'Regards,\nMedicare Connect Team',
            from_email=django_settings.DEFAULT_FROM_EMAIL,
            recipient_list=[data['email']],
            fail_silently=True,
        )

        return Response(PatientProfileSerializer(profile).data, status=status.HTTP_201_CREATED)
