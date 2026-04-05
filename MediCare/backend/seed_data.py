"""
Run with: python manage.py shell < seed_data.py
Seeds demo users and data matching the frontend mock data.
"""
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medicare_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from departments.models import Department
from doctors.models import DoctorProfile
from patients.models import PatientProfile
from appointments.models import Appointment
from datetime import date, timedelta

User = get_user_model()

print("Seeding departments...")
dept_cardiology, _ = Department.objects.get_or_create(name='Cardiology', defaults={'description': 'Heart and cardiovascular care'})
dept_pediatrics, _ = Department.objects.get_or_create(name='Pediatrics', defaults={'description': 'Child healthcare'})
dept_ortho, _ = Department.objects.get_or_create(name='Orthopedics', defaults={'description': 'Bone and joint care'})
dept_derma, _ = Department.objects.get_or_create(name='Dermatology', defaults={'description': 'Skin care'})

print("Seeding users...")
# Admin
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@medicare.com', 'admin123', role='admin', first_name='System', last_name='Administrator')

# Doctor
if not User.objects.filter(username='doctor').exists():
    doc_user = User.objects.create_user('doctor', 'doctor@medicare.com', 'doctor123', role='doctor', first_name='Dr. Anil', last_name='Shrestha', phone='+977-9841111111')
    DoctorProfile.objects.create(user=doc_user, specialization='Cardiology', qualification='MBBS, MD (Cardiology)', experience=15, consultation_fee=1500, department=dept_cardiology, license_number='NMC-12345')

# Receptionist
if not User.objects.filter(username='receptionist').exists():
    User.objects.create_user('receptionist', 'receptionist@medicare.com', 'reception123', role='receptionist', first_name='Kamala', last_name='Devi', phone='+977-9855555555')

# Patient
if not User.objects.filter(username='patient').exists():
    pat_user = User.objects.create_user('patient', 'patient@medicare.com', 'patient123', role='patient', first_name='Ram', last_name='Sharma', phone='+977-9841234567')
    PatientProfile.objects.create(user=pat_user, date_of_birth=date(1985, 3, 15), gender='male', blood_group='O+', address='Kathmandu, Nepal', emergency_contact='+977-9851234567')

print("Seeding appointments...")
doc_user = User.objects.get(username='doctor')
pat_user = User.objects.get(username='patient')
if not Appointment.objects.filter(patient=pat_user, doctor=doc_user).exists():
    Appointment.objects.create(patient=pat_user, doctor=doc_user, date=date.today(), time_slot='09:00 - 09:30', status='confirmed', reason='Regular heart checkup')
    Appointment.objects.create(patient=pat_user, doctor=doc_user, date=date.today() + timedelta(days=1), time_slot='10:00 - 10:30', status='pending', reason='Follow-up consultation')

print("Done! Demo credentials:")
print("  Admin:        admin@medicare.com / admin123")
print("  Doctor:       doctor@medicare.com / doctor123")
print("  Receptionist: receptionist@medicare.com / reception123")
print("  Patient:      patient@medicare.com / patient123")
