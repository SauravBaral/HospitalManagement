from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView, RegisterView, LogoutView,
    CurrentUserView, ChangePasswordView, AdminStatsView,
    NotificationViewSet, VerifyEmailView,
    VerifyRegistrationOTPView, ResendOTPView,
    ForgotPasswordView, VerifyForgotPasswordOTPView,
    ForcePasswordChangeView,
    GoogleLoginView, FacebookLoginView,
    ReportView,
    CreateReceptionistView, ReceptionistListView,
    AdminUserListView, AdminUserDetailView, AdminToggleActiveView,
    AnalyticsView,
)

router = DefaultRouter()
router.register(r'notifications', NotificationViewSet, basename='notification')

app_name = 'accounts'

urlpatterns = [
    # Auth
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('verify-email/', VerifyEmailView.as_view(), name='verify_email'),
    path('verify-otp/', VerifyRegistrationOTPView.as_view(), name='verify_otp'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend_otp'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('user/', CurrentUserView.as_view(), name='current_user'),
    # Password
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('force-password-change/', ForcePasswordChangeView.as_view(), name='force_password_change'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('forgot-password/verify/', VerifyForgotPasswordOTPView.as_view(), name='forgot_password_verify'),
    # Social login
    path('google-login/', GoogleLoginView.as_view(), name='google_login'),
    path('facebook-login/', FacebookLoginView.as_view(), name='facebook_login'),
    # Admin
    path('stats/', AdminStatsView.as_view(), name='admin_stats'),
    path('reports/', ReportView.as_view(), name='reports'),
    # Receptionist management
    path('receptionists/', ReceptionistListView.as_view(), name='receptionist_list'),
    path('receptionists/create/', CreateReceptionistView.as_view(), name='receptionist_create'),
    # Admin user management
    path('users/', AdminUserListView.as_view(), name='admin_user_list'),
    path('users/<int:user_id>/', AdminUserDetailView.as_view(), name='admin_user_detail'),
    path('users/<int:user_id>/toggle-active/', AdminToggleActiveView.as_view(), name='admin_toggle_active'),
    # Analytics
    path('analytics/', AnalyticsView.as_view(), name='analytics'),
    # Router
    path('', include(router.urls)),
]
