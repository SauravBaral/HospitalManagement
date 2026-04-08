from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.contrib.auth import get_user_model
from .models import Appointment, Slot
from .serializers import AppointmentSerializer, SlotSerializer

User = get_user_model()


class SlotViewSet(viewsets.ModelViewSet):
    serializer_class = SlotSerializer
    filterset_fields = ['doctor', 'date', 'is_booked']
    ordering_fields = ['date', 'start_time']

    def get_permissions(self):
        # Anyone authenticated can list/retrieve slots
        if self.action in ('list', 'retrieve'):
            return [permissions.IsAuthenticated()]
        # Only doctors can create/update/delete their own slots
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'doctor':
            # Doctor sees all their own slots (booked + available)
            return Slot.objects.filter(doctor=user).order_by('date', 'start_time')
        # Patients/receptionists/admin see only available (not booked) slots
        qs = Slot.objects.filter(is_booked=False).order_by('date', 'start_time')
        # Filter by doctor if provided
        doctor_id = self.request.query_params.get('doctor')
        if doctor_id:
            qs = qs.filter(doctor__id=doctor_id)
        return qs

    def perform_create(self, serializer):
        if self.request.user.role != 'doctor':
            raise ValidationError("Only doctors can create slots.")
        serializer.save(doctor=self.request.user)

    def perform_destroy(self, instance):
        if instance.is_booked:
            raise ValidationError("Cannot delete a booked slot.")
        instance.delete()


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['status', 'date', 'patient', 'doctor']
    search_fields = ['reason', 'patient__first_name', 'patient__last_name', 'doctor__first_name']
    ordering_fields = ['date', 'created_at']

    def get_queryset(self):
        user = self.request.user
        qs = Appointment.objects.select_related('patient', 'doctor', 'slot').all()
        if user.role == 'doctor':
            return qs.filter(doctor=user)
        if user.role == 'patient':
            return qs.filter(patient=user)
        return qs  # admin and receptionist see all

    def perform_create(self, serializer):
        user = self.request.user
        slot = serializer.validated_data.get('slot')
        # Receptionist can book on behalf of a patient
        patient = user
        if user.role in ('receptionist', 'admin'):
            patient_id = self.request.data.get('patient')
            if patient_id:
                try:
                    patient = User.objects.get(id=patient_id, role='patient')
                except User.DoesNotExist:
                    raise ValidationError("Patient not found.")
        if slot:
            if slot.is_booked:
                raise ValidationError("This slot is already booked.")
            slot.is_booked = True
            slot.save()
            serializer.save(
                patient=patient,
                doctor=slot.doctor,
                date=slot.date,
                time_slot=f"{slot.start_time.strftime('%H:%M')}-{slot.end_time.strftime('%H:%M')}",
            )
        else:
            serializer.save(patient=patient)

    @action(detail=True, methods=['patch'], url_path='update-status')
    def update_status(self, request, pk=None):
        appointment = self.get_object()
        new_status = request.data.get('status')
        allowed = ['pending', 'confirmed', 'cancelled', 'completed']
        if new_status not in allowed:
            return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
        # Free up slot if cancelled
        if new_status == 'cancelled' and appointment.slot:
            appointment.slot.is_booked = False
            appointment.slot.save()
        appointment.status = new_status
        appointment.save()

        # Auto-generate bill when completed (backup in case signal fails)
        if new_status == 'completed':
            from billing.models import Bill
            if not Bill.objects.filter(appointment=appointment).exists():
                fee = 500
                try:
                    fee = float(appointment.doctor.doctor_profile.consultation_fee)
                except Exception:
                    pass
                doctor_name = f"Dr. {appointment.doctor.get_full_name()}"
                Bill.objects.create(
                    patient=appointment.patient,
                    appointment=appointment,
                    items=[{'description': f'Consultation - {doctor_name}', 'quantity': 1, 'unitPrice': fee, 'total': fee}],
                    subtotal=fee, tax=0, discount=0, total=fee,
                )

        return Response(AppointmentSerializer(appointment).data)

    @action(detail=True, methods=['post'], url_path='rate')
    def rate(self, request, pk=None):
        """Patient rates a doctor after payment is completed."""
        appointment = self.get_object()
        if request.user.id != appointment.patient_id:
            return Response({'error': 'Only the patient can rate.'}, status=status.HTTP_403_FORBIDDEN)
        if appointment.status != 'completed':
            return Response({'error': 'Can only rate completed appointments.'}, status=status.HTTP_400_BAD_REQUEST)
        if appointment.rating:
            return Response({'error': 'Already rated.'}, status=status.HTTP_400_BAD_REQUEST)
        rating = request.data.get('rating')
        if not rating or int(rating) < 1 or int(rating) > 5:
            return Response({'error': 'Rating must be 1-5.'}, status=status.HTTP_400_BAD_REQUEST)
        appointment.rating = int(rating)
        appointment.rating_comment = request.data.get('comment', '')
        appointment.save(update_fields=['rating', 'rating_comment'])
        return Response(AppointmentSerializer(appointment).data)
