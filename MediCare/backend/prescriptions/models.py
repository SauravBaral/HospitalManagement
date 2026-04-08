# Prescriptions are now merged into medical_records.MedicalRecord
# This file is kept for migration history compatibility
from django.db import models
from django.conf import settings
from appointments.models import Appointment


class Prescription(models.Model):
    """DEPRECATED — use medical_records.MedicalRecord instead.
    Kept for migration history only."""
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='prescriptions')
    doctor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='issued_prescriptions')
    appointment = models.OneToOneField(Appointment, on_delete=models.SET_NULL, null=True, blank=True)
    medications = models.JSONField(default=list)
    medicine_text = models.TextField(blank=True)
    instructions = models.TextField(blank=True)
    valid_until = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'prescriptions'
        ordering = ['-created_at']
        managed = False  # Don't create/alter this table anymore
