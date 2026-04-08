from medical_records.serializers import MedicalRecordSerializer

# Prescriptions now use the same model/serializer as medical records
PrescriptionSerializer = MedicalRecordSerializer
