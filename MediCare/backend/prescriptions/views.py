from rest_framework import viewsets, permissions
from django.db.models import Q
from medical_records.models import MedicalRecord
from medical_records.serializers import MedicalRecordSerializer


class PrescriptionViewSet(viewsets.ModelViewSet):
    """Prescriptions stored in medical_records. Filters for records with prescription data."""
    serializer_class = MedicalRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['patient', 'doctor']
    search_fields = ['medicine_text', 'instructions']

    def get_queryset(self):
        user = self.request.user
        qs = MedicalRecord.objects.exclude(medicine_text='').select_related('patient', 'doctor')
        if user.role == 'doctor':
            return qs.filter(doctor=user)
        if user.role == 'patient':
            return qs.filter(patient=user)
        return qs
