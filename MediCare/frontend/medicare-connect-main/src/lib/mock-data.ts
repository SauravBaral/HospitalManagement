import { 
  Patient, 
  Doctor, 
  Appointment, 
  MedicalRecord, 
  Prescription, 
  Bill, 
  Notification,
  Department,
  DashboardStats 
} from '@/types';

// Mock Patients
export const mockPatients: Patient[] = [
  {
    id: 'p1',
    email: 'ram.sharma@email.com',
    role: 'patient',
    firstName: 'Ram',
    lastName: 'Sharma',
    phone: '+977-9841234567',
    dateOfBirth: new Date('1985-03-15'),
    gender: 'male',
    bloodGroup: 'O+',
    address: 'Kathmandu, Nepal',
    emergencyContact: '+977-9851234567',
    createdAt: new Date('2024-01-15'),
    isActive: true,
  },
  {
    id: 'p2',
    email: 'sita.thapa@email.com',
    role: 'patient',
    firstName: 'Sita',
    lastName: 'Thapa',
    phone: '+977-9861234567',
    dateOfBirth: new Date('1990-07-22'),
    gender: 'female',
    bloodGroup: 'A+',
    address: 'Pokhara, Nepal',
    emergencyContact: '+977-9871234567',
    createdAt: new Date('2024-02-10'),
    isActive: true,
  },
  {
    id: 'p3',
    email: 'hari.gurung@email.com',
    role: 'patient',
    firstName: 'Hari',
    lastName: 'Gurung',
    phone: '+977-9801234567',
    dateOfBirth: new Date('1978-11-08'),
    gender: 'male',
    bloodGroup: 'B+',
    address: 'Lalitpur, Nepal',
    createdAt: new Date('2024-03-05'),
    isActive: true,
  },
];

// Mock Doctors
export const mockDoctors: Doctor[] = [
  {
    id: 'd1',
    email: 'dr.anil@medicare.com',
    role: 'doctor',
    firstName: 'Dr. Anil',
    lastName: 'Shrestha',
    phone: '+977-9841111111',
    specialization: 'Cardiology',
    qualification: 'MBBS, MD (Cardiology)',
    experience: 15,
    consultationFee: 1500,
    department: 'Cardiology',
    licenseNumber: 'NMC-12345',
    createdAt: new Date('2020-01-01'),
    isActive: true,
  },
  {
    id: 'd2',
    email: 'dr.sunita@medicare.com',
    role: 'doctor',
    firstName: 'Dr. Sunita',
    lastName: 'Rai',
    phone: '+977-9842222222',
    specialization: 'Pediatrics',
    qualification: 'MBBS, DCH',
    experience: 10,
    consultationFee: 1200,
    department: 'Pediatrics',
    licenseNumber: 'NMC-23456',
    createdAt: new Date('2021-03-15'),
    isActive: true,
  },
  {
    id: 'd3',
    email: 'dr.rajesh@medicare.com',
    role: 'doctor',
    firstName: 'Dr. Rajesh',
    lastName: 'Koirala',
    phone: '+977-9843333333',
    specialization: 'Orthopedics',
    qualification: 'MBBS, MS (Ortho)',
    experience: 12,
    consultationFee: 1400,
    department: 'Orthopedics',
    licenseNumber: 'NMC-34567',
    createdAt: new Date('2019-06-20'),
    isActive: true,
  },
  {
    id: 'd4',
    email: 'dr.maya@medicare.com',
    role: 'doctor',
    firstName: 'Dr. Maya',
    lastName: 'Tamang',
    phone: '+977-9844444444',
    specialization: 'Dermatology',
    qualification: 'MBBS, MD (Derma)',
    experience: 8,
    consultationFee: 1000,
    department: 'Dermatology',
    licenseNumber: 'NMC-45678',
    createdAt: new Date('2022-01-10'),
    isActive: true,
  },
];

// Mock Appointments
export const mockAppointments: Appointment[] = [
  {
    id: 'a1',
    patientId: 'p1',
    doctorId: 'd1',
    date: new Date(),
    timeSlot: '09:00 - 09:30',
    status: 'confirmed',
    reason: 'Regular heart checkup',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'a2',
    patientId: 'p2',
    doctorId: 'd2',
    date: new Date(),
    timeSlot: '10:00 - 10:30',
    status: 'pending',
    reason: 'Child vaccination',
    createdAt: new Date('2024-01-11'),
    updatedAt: new Date('2024-01-11'),
  },
  {
    id: 'a3',
    patientId: 'p3',
    doctorId: 'd3',
    date: new Date(Date.now() + 86400000), // Tomorrow
    timeSlot: '11:00 - 11:30',
    status: 'confirmed',
    reason: 'Knee pain consultation',
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12'),
  },
  {
    id: 'a4',
    patientId: 'p1',
    doctorId: 'd4',
    date: new Date(Date.now() - 86400000), // Yesterday
    timeSlot: '14:00 - 14:30',
    status: 'completed',
    reason: 'Skin rash treatment',
    notes: 'Follow-up in 2 weeks',
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-09'),
  },
];

// Mock Medical Records
export const mockMedicalRecords: MedicalRecord[] = [
  {
    id: 'mr1',
    patientId: 'p1',
    doctorId: 'd1',
    appointmentId: 'a4',
    diagnosis: 'Mild hypertension',
    symptoms: ['Headache', 'Dizziness', 'High blood pressure'],
    treatment: 'Prescribed Amlodipine 5mg daily',
    notes: 'Patient advised to reduce salt intake and exercise regularly',
    createdAt: new Date('2024-01-09'),
  },
  {
    id: 'mr2',
    patientId: 'p2',
    doctorId: 'd2',
    diagnosis: 'Common cold',
    symptoms: ['Runny nose', 'Mild fever', 'Cough'],
    treatment: 'Rest and fluids, Paracetamol for fever',
    createdAt: new Date('2024-01-05'),
  },
];

// Mock Prescriptions
export const mockPrescriptions: Prescription[] = [
  {
    id: 'pr1',
    patientId: 'p1',
    doctorId: 'd1',
    appointmentId: 'a4',
    medications: [
      {
        name: 'Amlodipine',
        dosage: '5mg',
        frequency: 'Once daily',
        duration: '30 days',
        instructions: 'Take in the morning after breakfast',
      },
      {
        name: 'Aspirin',
        dosage: '75mg',
        frequency: 'Once daily',
        duration: '30 days',
        instructions: 'Take with food',
      },
    ],
    instructions: 'Reduce salt intake. Regular BP monitoring. Follow-up after 30 days.',
    validUntil: new Date(Date.now() + 30 * 86400000),
    createdAt: new Date('2024-01-09'),
  },
];

// Mock Bills
export const mockBills: Bill[] = [
  {
    id: 'b1',
    patientId: 'p1',
    appointmentId: 'a4',
    items: [
      { description: 'Consultation Fee', quantity: 1, unitPrice: 1500, total: 1500 },
      { description: 'ECG Test', quantity: 1, unitPrice: 500, total: 500 },
    ],
    subtotal: 2000,
    tax: 260,
    discount: 0,
    total: 2260,
    status: 'paid',
    paymentMethod: 'Cash',
    paidAt: new Date('2024-01-09'),
    createdAt: new Date('2024-01-09'),
  },
  {
    id: 'b2',
    patientId: 'p2',
    appointmentId: 'a2',
    items: [
      { description: 'Consultation Fee', quantity: 1, unitPrice: 1200, total: 1200 },
      { description: 'Vaccination', quantity: 1, unitPrice: 800, total: 800 },
    ],
    subtotal: 2000,
    tax: 260,
    discount: 200,
    total: 2060,
    status: 'pending',
    createdAt: new Date('2024-01-11'),
  },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    userId: 'p1',
    title: 'Appointment Confirmed',
    message: 'Your appointment with Dr. Anil Shrestha has been confirmed for today at 9:00 AM.',
    type: 'appointment',
    isRead: false,
    createdAt: new Date(),
  },
  {
    id: 'n2',
    userId: 'p1',
    title: 'New Prescription',
    message: 'Dr. Anil Shrestha has issued a new prescription for you.',
    type: 'prescription',
    isRead: true,
    createdAt: new Date('2024-01-09'),
  },
  {
    id: 'n3',
    userId: 'd1',
    title: 'New Appointment',
    message: 'You have a new appointment request from Ram Sharma.',
    type: 'appointment',
    isRead: false,
    createdAt: new Date(),
  },
];

// Mock Departments
export const mockDepartments: Department[] = [
  { id: 'dept1', name: 'Cardiology', description: 'Heart and cardiovascular care', headDoctorId: 'd1', isActive: true },
  { id: 'dept2', name: 'Pediatrics', description: 'Child healthcare', headDoctorId: 'd2', isActive: true },
  { id: 'dept3', name: 'Orthopedics', description: 'Bone and joint care', headDoctorId: 'd3', isActive: true },
  { id: 'dept4', name: 'Dermatology', description: 'Skin care', headDoctorId: 'd4', isActive: true },
  { id: 'dept5', name: 'Neurology', description: 'Brain and nervous system', isActive: true },
  { id: 'dept6', name: 'Ophthalmology', description: 'Eye care', isActive: true },
];

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalPatients: 1247,
  totalDoctors: 32,
  todayAppointments: 48,
  pendingBills: 15,
  revenue: 485000,
  appointmentsTrend: 12.5,
};

// Time slots for appointment booking
export const timeSlots = [
  '09:00 - 09:30',
  '09:30 - 10:00',
  '10:00 - 10:30',
  '10:30 - 11:00',
  '11:00 - 11:30',
  '11:30 - 12:00',
  '14:00 - 14:30',
  '14:30 - 15:00',
  '15:00 - 15:30',
  '15:30 - 16:00',
  '16:00 - 16:30',
  '16:30 - 17:00',
];
