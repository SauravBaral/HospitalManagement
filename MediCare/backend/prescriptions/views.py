from rest_framework import viewsets, permissions
from .models import Prescription
from .serializers import PrescriptionSerializer


class PrescriptionViewSet(viewsets.ModelViewSet):
    serializer_class = PrescriptionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['patient', 'doctor']
    search_fields = ['instructions']

    def get_queryset(self):
        user = self.request.user
        qs = Prescription.objects.select_related('patient', 'doctor').all()
        if user.role == 'doctor':
            return qs.filter(doctor=user)
        if user.role == 'patient':
            return qs.filter(patient=user)
        return qs
