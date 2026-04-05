"""
Role-based permission helpers for Medicare Connect.
Usage:
    from accounts.permissions import IsAdmin, IsDoctor, IsReceptionist, IsPatient, receptionist_permission

    class MyView(APIView):
        permission_classes = [IsAdmin]
"""
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.role == 'admin' or request.user.is_superuser
        )


class IsDoctor(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'doctor'


class IsReceptionist(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'receptionist'


class IsPatient(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'patient'


class IsAdminOrReceptionist(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('admin', 'receptionist')


class IsAdminOrDoctor(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('admin', 'doctor')


def receptionist_has_permission(user, perm: str) -> bool:
    """
    Check if a receptionist has a specific granular permission.
    perm: 'can_register_patients' | 'can_schedule_appointments' |
          'can_view_records' | 'can_manage_billing'
    """
    if not user.is_authenticated or user.role != 'receptionist':
        return False
    try:
        profile = user.receptionist_profile
        return getattr(profile, perm, False)
    except Exception:
        return True  # default allow if no profile set


class ReceptionistCanRegisterPatients(BasePermission):
    def has_permission(self, request, view):
        return receptionist_has_permission(request.user, 'can_register_patients')


class ReceptionistCanSchedule(BasePermission):
    def has_permission(self, request, view):
        return receptionist_has_permission(request.user, 'can_schedule_appointments')


class ReceptionistCanViewRecords(BasePermission):
    def has_permission(self, request, view):
        return receptionist_has_permission(request.user, 'can_view_records')
