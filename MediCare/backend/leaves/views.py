from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from accounts.permissions import IsAdmin
from accounts.models import Notification
from .models import LeaveRequest
from .serializers import LeaveRequestSerializer, LeaveReviewSerializer


class LeaveRequestViewSet(viewsets.ModelViewSet):
    serializer_class = LeaveRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'user']
    ordering_fields = ['created_at', 'start_date']

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin' or user.is_superuser:
            return LeaveRequest.objects.select_related('user', 'reviewed_by').all()
        return LeaveRequest.objects.filter(user=user).select_related('reviewed_by')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Notify admins
        from django.contrib.auth import get_user_model
        User = get_user_model()
        admins = User.objects.filter(role='admin', is_active=True)
        for admin in admins:
            Notification.objects.create(
                user=admin,
                title='New Leave Request',
                message=f'{self.request.user.get_full_name()} requested leave from '
                        f'{serializer.instance.start_date} to {serializer.instance.end_date}.',
                type='leave',
            )

    @action(detail=True, methods=['patch'], url_path='review',
            permission_classes=[IsAdmin])
    def review(self, request, pk=None):
        leave = self.get_object()
        if leave.status != 'pending':
            return Response({'error': 'This leave request has already been reviewed.'},
                            status=status.HTTP_400_BAD_REQUEST)
        ser = LeaveReviewSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        leave.status = ser.validated_data['status']
        leave.admin_remarks = ser.validated_data.get('admin_remarks', '')
        leave.reviewed_by = request.user
        leave.reviewed_at = timezone.now()
        leave.save()
        # Notify the requester
        Notification.objects.create(
            user=leave.user,
            title=f'Leave {leave.status.capitalize()}',
            message=f'Your leave request ({leave.start_date} to {leave.end_date}) '
                    f'has been {leave.status} by {request.user.get_full_name()}.'
                    + (f' Remarks: {leave.admin_remarks}' if leave.admin_remarks else ''),
            type='leave',
        )
        return Response(LeaveRequestSerializer(leave).data)
