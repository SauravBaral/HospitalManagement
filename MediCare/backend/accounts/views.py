from rest_framework import generics, status, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import action
from django.contrib.auth import get_user_model
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.conf import settings as django_settings
from datetime import date
from .models import Notification, OTPVerification
from .serializers import (
    UserSerializer,
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    ChangePasswordSerializer,
    NotificationSerializer,
    CreateReceptionistSerializer,
    ReceptionistProfileSerializer,
)

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        # User starts inactive until OTP verified
        # Self-registered patients don't need forced password change
        user.is_active = False
        user.must_change_password = False
        user.save(update_fields=['is_active', 'must_change_password'])
        # Generate and send OTP
        otp_obj = OTPVerification.generate(email=user.email, purpose='register', user=user)
        _send_otp_email(user.email, otp_obj.otp, 'Registration')
        return Response({
            'detail': 'Registration successful. Please check your email for the OTP.',
            'email': user.email,
        }, status=status.HTTP_201_CREATED)


class VerifyRegistrationOTPView(APIView):
    """Verify OTP sent during registration to activate account."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        otp_code = request.data.get('otp', '').strip()
        if not email or not otp_code:
            return Response({'detail': 'Email and OTP are required.'},
                            status=status.HTTP_400_BAD_REQUEST)
        result = _verify_otp(email, otp_code, 'register')
        if result is not True:
            return Response({'detail': result}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(email=email)
            user.is_active = True
            user.save(update_fields=['is_active'])
            return Response({'detail': 'Email verified successfully. You can now log in.'})
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class ResendOTPView(APIView):
    """Resend OTP for registration."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        purpose = request.data.get('purpose', 'register')
        if not email:
            return Response({'detail': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(email=email).first()
        otp_obj = OTPVerification.generate(email=email, purpose=purpose, user=user)
        _send_otp_email(email, otp_obj.otp, purpose.replace('_', ' ').title())
        return Response({'detail': 'OTP sent to your email.'})


class ForgotPasswordView(APIView):
    """Send OTP for password reset."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        if not email:
            return Response({'detail': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(email=email).first()
        if not user:
            # Don't reveal if email exists
            return Response({'detail': 'If this email is registered, you will receive an OTP.'})
        otp_obj = OTPVerification.generate(email=email, purpose='forgot_password', user=user)
        _send_otp_email(email, otp_obj.otp, 'Password Reset')
        return Response({'detail': 'If this email is registered, you will receive an OTP.'})


class VerifyForgotPasswordOTPView(APIView):
    """Verify OTP and set new password."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        otp_code = request.data.get('otp', '').strip()
        new_password = request.data.get('new_password', '')
        if not all([email, otp_code, new_password]):
            return Response({'detail': 'Email, OTP, and new password are required.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if len(new_password) < 8:
            return Response({'detail': 'Password must be at least 8 characters.'},
                            status=status.HTTP_400_BAD_REQUEST)
        result = _verify_otp(email, otp_code, 'forgot_password')
        if result is not True:
            return Response({'detail': result}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            return Response({'detail': 'Password reset successfully. You can now log in.'})
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class ForcePasswordChangeView(APIView):
    """First-login forced password change."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        new_password = request.data.get('new_password', '')
        confirm = request.data.get('new_password_confirm', '')
        if not new_password or len(new_password) < 8:
            return Response({'detail': 'Password must be at least 8 characters.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if new_password != confirm:
            return Response({'detail': 'Passwords do not match.'},
                            status=status.HTTP_400_BAD_REQUEST)
        user = request.user
        user.set_password(new_password)
        user.must_change_password = False
        user.save()
        return Response({'detail': 'Password changed successfully.'})


class ChangePasswordView(APIView):
    """Change password with OTP verification (inside profile)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        step = request.data.get('step', 'request_otp')

        if step == 'request_otp':
            old_password = request.data.get('old_password', '')
            if not request.user.check_password(old_password):
                return Response({'detail': 'Current password is incorrect.'},
                                status=status.HTTP_400_BAD_REQUEST)
            otp_obj = OTPVerification.generate(
                email=request.user.email, purpose='change_password', user=request.user
            )
            _send_otp_email(request.user.email, otp_obj.otp, 'Password Change')
            return Response({'detail': 'OTP sent to your email.'})

        elif step == 'verify_and_change':
            otp_code = request.data.get('otp', '').strip()
            new_password = request.data.get('new_password', '')
            if not otp_code or not new_password:
                return Response({'detail': 'OTP and new password are required.'},
                                status=status.HTTP_400_BAD_REQUEST)
            if len(new_password) < 8:
                return Response({'detail': 'Password must be at least 8 characters.'},
                                status=status.HTTP_400_BAD_REQUEST)
            result = _verify_otp(request.user.email, otp_code, 'change_password')
            if result is not True:
                return Response({'detail': result}, status=status.HTTP_400_BAD_REQUEST)
            request.user.set_password(new_password)
            request.user.save()
            return Response({'detail': 'Password changed successfully.'})

        return Response({'detail': 'Invalid step.'}, status=status.HTTP_400_BAD_REQUEST)


class GoogleLoginView(APIView):
    """Verify Google ID token and login/register user."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token', '')
        if not token:
            return Response({'detail': 'Token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            import requests as http_requests
            resp = http_requests.get(
                f'https://oauth2.googleapis.com/tokeninfo?id_token={token}', timeout=10
            )
            if resp.status_code != 200:
                return Response({'detail': 'Invalid Google token.'},
                                status=status.HTTP_400_BAD_REQUEST)
            payload = resp.json()
            email = payload.get('email')
            if not email:
                return Response({'detail': 'Email not found in token.'},
                                status=status.HTTP_400_BAD_REQUEST)
            user, created = User.objects.get_or_create(email=email, defaults={
                'username': email.split('@')[0],
                'first_name': payload.get('given_name', ''),
                'last_name': payload.get('family_name', ''),
                'role': 'patient',
                'is_active': True,
            })
            if created:
                user.set_unusable_password()
                user.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data,
                'must_change_password': user.must_change_password,
            })
        except Exception as e:
            return Response({'detail': f'Google login failed: {str(e)}'},
                            status=status.HTTP_400_BAD_REQUEST)


class FacebookLoginView(APIView):
    """Verify Facebook access token and login/register user."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token', '')
        if not token:
            return Response({'detail': 'Token is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            import requests as http_requests
            resp = http_requests.get(
                f'https://graph.facebook.com/me?fields=id,name,email,first_name,last_name&access_token={token}',
                timeout=10,
            )
            if resp.status_code != 200:
                return Response({'detail': 'Invalid Facebook token.'},
                                status=status.HTTP_400_BAD_REQUEST)
            payload = resp.json()
            email = payload.get('email')
            if not email:
                return Response({'detail': 'Email not available from Facebook.'},
                                status=status.HTTP_400_BAD_REQUEST)
            user, created = User.objects.get_or_create(email=email, defaults={
                'username': email.split('@')[0],
                'first_name': payload.get('first_name', ''),
                'last_name': payload.get('last_name', ''),
                'role': 'patient',
                'is_active': True,
            })
            if created:
                user.set_unusable_password()
                user.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data,
                'must_change_password': user.must_change_password,
            })
        except Exception as e:
            return Response({'detail': f'Facebook login failed: {str(e)}'},
                            status=status.HTTP_400_BAD_REQUEST)


# Keep existing views
class VerifyEmailView(APIView):
    """Legacy email verification via link (kept for backward compat)."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        uid = request.query_params.get('uid')
        token = request.query_params.get('token')
        try:
            pk = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=pk)
        except Exception:
            return Response({'detail': 'Invalid verification link.'},
                            status=status.HTTP_400_BAD_REQUEST)
        if default_token_generator.check_token(user, token):
            user.is_active = True
            user.save(update_fields=['is_active'])
            return Response({'detail': 'Email verified successfully. You can now log in.'})
        return Response({'detail': 'Verification link is invalid or has expired.'},
                        status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"detail": "Successfully logged out"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class CurrentUserView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return self.request.user


class AdminStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

        from appointments.models import Appointment
        from billing.models import Bill
        from leaves.models import LeaveRequest

        today = date.today()
        total_patients = User.objects.filter(role='patient').count()
        total_doctors = User.objects.filter(role='doctor').count()
        total_receptionists = User.objects.filter(role='receptionist').count()
        today_appointments = Appointment.objects.filter(date=today).count()
        total_appointments = Appointment.objects.count()
        pending_appointments = Appointment.objects.filter(status='pending').count()
        confirmed_appointments = Appointment.objects.filter(status='confirmed').count()
        completed_appointments = Appointment.objects.filter(status='completed').count()
        cancelled_appointments = Appointment.objects.filter(status='cancelled').count()
        revenue = sum(float(t) for t in Bill.objects.filter(status='paid').values_list('total', flat=True))
        pending_bills = Bill.objects.filter(status='pending').count()
        pending_leaves = LeaveRequest.objects.filter(status='pending').count()

        recent_appointments = Appointment.objects.select_related('patient', 'doctor').order_by('-created_at')[:5]
        recent_data = [{
            'id': a.id,
            'patient': f"{a.patient.first_name} {a.patient.last_name}",
            'doctor': f"Dr. {a.doctor.first_name} {a.doctor.last_name}",
            'date': str(a.date),
            'time_slot': a.time_slot,
            'status': a.status,
            'reason': a.reason,
        } for a in recent_appointments]

        from django.utils.timezone import now
        month_start = now().replace(day=1, hour=0, minute=0, second=0)
        new_patients_month = User.objects.filter(role='patient', date_joined__gte=month_start).count()

        return Response({
            'total_patients': total_patients,
            'total_doctors': total_doctors,
            'total_receptionists': total_receptionists,
            'today_appointments': today_appointments,
            'total_appointments': total_appointments,
            'pending_appointments': pending_appointments,
            'confirmed_appointments': confirmed_appointments,
            'completed_appointments': completed_appointments,
            'cancelled_appointments': cancelled_appointments,
            'revenue': revenue,
            'pending_bills': pending_bills,
            'pending_leaves': pending_leaves,
            'new_patients_month': new_patients_month,
            'recent_appointments': recent_data,
        })


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'detail': 'All notifications marked as read.'})

    @action(detail=True, methods=['patch'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response(NotificationSerializer(notif).data)


# ── PDF Reports ──────────────────────────────────────────────────────
class ReportView(APIView):
    """Generate PDF reports for admin."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

        report_type = request.query_params.get('type', 'appointments')
        from .report_utils import generate_report_pdf
        pdf_buffer = generate_report_pdf(report_type)

        from django.http import HttpResponse
        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="medicare_{report_type}_report.pdf"'
        return response


class CreateReceptionistView(APIView):
    """Admin creates a receptionist account with permissions and sends credentials email."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Only admins can create receptionist accounts.'},
                            status=status.HTTP_403_FORBIDDEN)
        serializer = CreateReceptionistSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        data = serializer.validated_data
        username = data['email'].split('@')[0]
        base = username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base}{counter}"
            counter += 1
        user = User.objects.create_user(
            username=username, email=data['email'], password=data['password'],
            first_name=data['first_name'], last_name=data['last_name'],
            phone=data.get('phone', ''), role='receptionist', must_change_password=True,
        )
        from .models import ReceptionistProfile
        ReceptionistProfile.objects.create(
            user=user,
            can_register_patients=data.get('can_register_patients', True),
            can_schedule_appointments=data.get('can_schedule_appointments', True),
            can_view_records=data.get('can_view_records', False),
            can_manage_billing=data.get('can_manage_billing', True),
            notes=data.get('notes', ''),
        )
        # Send credentials email
        _send_credentials_email(data['email'], data['first_name'], data['last_name'],
                                username, data['password'], 'Receptionist')
        return Response(ReceptionistProfileSerializer(user.receptionist_profile).data,
                        status=status.HTTP_201_CREATED)


class ReceptionistListView(APIView):
    """List all receptionists with their profiles."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        from .models import ReceptionistProfile
        profiles = ReceptionistProfile.objects.select_related('user').all()
        return Response(ReceptionistProfileSerializer(profiles, many=True).data)


# ── Helper functions ─────────────────────────────────────────────────
def _send_credentials_email(email, first_name, last_name, username, password, role_label):
    send_mail(
        subject=f'Your {role_label} Account — Medicare Connect',
        message=f'Dear {first_name} {last_name},\n\n'
                f'Your {role_label.lower()} account has been created on Medicare Connect.\n\n'
                f'Login Credentials:\n  Email: {email}\n  Username: {username}\n  Password: {password}\n\n'
                f'Login at: http://localhost:5173\n\n'
                f'You will be asked to change your password on first login.\n\n'
                f'Regards,\nMedicare Connect Admin Team',
        from_email=django_settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )


# ── Helper functions ─────────────────────────────────────────────────
def _send_otp_email(email, otp_code, purpose_label):
    send_mail(
        subject=f'Your OTP for {purpose_label} — Medicare Connect',
        message=f'Your OTP code is: {otp_code}\n\nThis code expires in 5 minutes.\n\n'
                f'If you did not request this, please ignore this email.\n\nMedicare Connect Team',
        from_email=django_settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )


def _verify_otp(email, otp_code, purpose):
    """Returns True on success, or an error message string."""
    otp_obj = OTPVerification.objects.filter(
        email=email, purpose=purpose, is_verified=False
    ).order_by('-created_at').first()
    if not otp_obj:
        return 'No OTP found. Please request a new one.'
    if otp_obj.is_expired:
        return 'OTP has expired. Please request a new one.'
    if otp_obj.attempts >= 5:
        return 'Too many attempts. Please request a new OTP.'
    if otp_obj.otp != otp_code:
        otp_obj.attempts += 1
        otp_obj.save(update_fields=['attempts'])
        return 'Invalid OTP.'
    otp_obj.is_verified = True
    otp_obj.save(update_fields=['is_verified'])
    return True


# ── Admin User Management ────────────────────────────────────────────
class AdminUserListView(APIView):
    """List all users with search/filter/pagination."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Admin and receptionist can list users
        if request.user.role not in ('admin', 'receptionist') and not request.user.is_superuser:
            return Response({'error': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)
        # Receptionist can only see patients
        role = request.query_params.get('role', '')
        if request.user.role == 'receptionist' and role != 'patient':
            role = 'patient'
        search = request.query_params.get('search', '')
        qs = User.objects.all().order_by('-created_at')
        if role:
            qs = qs.filter(role=role)
        if search:
            from django.db.models import Q
            qs = qs.filter(Q(first_name__icontains=search) | Q(last_name__icontains=search) | Q(email__icontains=search))
        return Response(UserSerializer(qs, many=True).data)


class AdminUserDetailView(APIView):
    """Admin can edit, activate/deactivate, or delete any user."""
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, user_id):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        try:
            target = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        # Update allowed fields
        for field in ['first_name', 'last_name', 'email', 'phone', 'is_active']:
            if field in request.data:
                setattr(target, field, request.data[field])
        target.save()
        return Response(UserSerializer(target).data)

    def delete(self, request, user_id):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        if request.user.id == user_id:
            return Response({'error': 'Cannot delete yourself.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            target = User.objects.get(id=user_id)
            target.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


class AdminToggleActiveView(APIView):
    """Toggle user active status."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, user_id):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        try:
            target = User.objects.get(id=user_id)
            target.is_active = not target.is_active
            target.save(update_fields=['is_active'])
            return Response({'is_active': target.is_active, 'detail': f'User {"activated" if target.is_active else "deactivated"}.'})
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


# ── Analytics Endpoint ───────────────────────────────────────────────
class AnalyticsView(APIView):
    """Charts data for admin dashboard."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin' and not request.user.is_superuser:
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

        from appointments.models import Appointment
        from billing.models import Bill
        from django.db.models import Count, Sum
        from django.db.models.functions import TruncWeek, TruncMonth
        from datetime import timedelta

        today = date.today()

        # Appointments per week (last 8 weeks)
        eight_weeks_ago = today - timedelta(weeks=8)
        weekly_apts = list(
            Appointment.objects.filter(date__gte=eight_weeks_ago)
            .annotate(week=TruncWeek('date'))
            .values('week')
            .annotate(count=Count('id'))
            .order_by('week')
        )
        for w in weekly_apts:
            w['week'] = str(w['week']) if w['week'] else ''

        # Revenue per month (last 12 months)
        twelve_months_ago = today - timedelta(days=365)
        monthly_revenue = list(
            Bill.objects.filter(status='paid', paid_at__gte=twelve_months_ago)
            .annotate(month=TruncMonth('paid_at'))
            .values('month')
            .annotate(total=Sum('total'))
            .order_by('month')
        )
        for m in monthly_revenue:
            m['month'] = m['month'].strftime('%b %Y') if m['month'] else ''
            m['total'] = float(m['total'] or 0)

        # Doctor-wise revenue
        doctor_revenue = list(
            Bill.objects.filter(status='paid', appointment__isnull=False)
            .values('appointment__doctor__first_name', 'appointment__doctor__last_name')
            .annotate(total=Sum('total'), count=Count('id'))
            .order_by('-total')[:10]
        )
        for d in doctor_revenue:
            d['doctor'] = f"Dr. {d.pop('appointment__doctor__first_name')} {d.pop('appointment__doctor__last_name')}"
            d['total'] = float(d['total'] or 0)

        # Patient visit frequency
        patient_visits = list(
            Appointment.objects.values('patient__first_name', 'patient__last_name')
            .annotate(visits=Count('id'))
            .order_by('-visits')[:10]
        )
        for p in patient_visits:
            p['patient'] = f"{p.pop('patient__first_name')} {p.pop('patient__last_name')}"

        return Response({
            'weekly_appointments': weekly_apts,
            'monthly_revenue': monthly_revenue,
            'doctor_revenue': doctor_revenue,
            'patient_visits': patient_visits,
        })
