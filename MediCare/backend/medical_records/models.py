from django.db import models
from django.conf import settings
from appointments.models import Appointment


class MedicalRecord(models.Model):
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='medical_records')
    doctor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_records')
    appointment = models.OneToOneField(Appointment, on_delete=models.SET_NULL, null=True, blank=True)
    diagnosis = models.TextField()
    symptoms = models.JSONField(default=list)
    treatment = models.TextField()
    notes = models.TextField(blank=True)
    report_images = models.JSONField(default=list, blank=True, help_text='List of report image paths')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'medical_records'
        ordering = ['-created_at']

    def __str__(self):
        return f"Record for {self.patient.get_full_name()} - {self.diagnosis[:50]}"
