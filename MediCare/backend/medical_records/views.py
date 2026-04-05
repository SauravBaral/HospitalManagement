import os
import json
from django.conf import settings as django_settings
from rest_framework import viewsets, permissions, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from .models import MedicalRecord
from .serializers import MedicalRecordSerializer


class MedicalRecordViewSet(viewsets.ModelViewSet):
    serializer_class = MedicalRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ['patient', 'doctor']
    search_fields = ['diagnosis', 'treatment']

    def get_queryset(self):
        user = self.request.user
        qs = MedicalRecord.objects.select_related('patient', 'doctor').all()
        if user.role == 'doctor':
            return qs.filter(doctor=user)
        if user.role == 'patient':
            return qs.filter(patient=user)
        return qs

    def create(self, request, *args, **kwargs):
        # Handle multiple report images
        files = request.FILES.getlist('report_images')
        image_paths = []
        if files:
            upload_dir = os.path.join(django_settings.MEDIA_ROOT, 'reports')
            os.makedirs(upload_dir, exist_ok=True)
            for f in files:
                path = os.path.join(upload_dir, f.name)
                with open(path, 'wb+') as dest:
                    for chunk in f.chunks():
                        dest.write(chunk)
                image_paths.append(f'/media/reports/{f.name}')

        # Parse symptoms
        symptoms = request.data.get('symptoms', '[]')
        if isinstance(symptoms, str):
            try:
                symptoms = json.loads(symptoms)
            except Exception:
                symptoms = []

        # Build clean data dict (no file objects)
        record = MedicalRecord(
            patient_id=request.data.get('patient'),
            doctor_id=request.data.get('doctor'),
            diagnosis=request.data.get('diagnosis', ''),
            symptoms=symptoms,
            treatment=request.data.get('treatment', ''),
            notes=request.data.get('notes', ''),
            report_images=image_paths,
        )
        apt_id = request.data.get('appointment')
        if apt_id:
            record.appointment_id = apt_id
        record.save()

        return Response(MedicalRecordSerializer(record).data, status=status.HTTP_201_CREATED)
