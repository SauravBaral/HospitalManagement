// Medicare HMS Type Definitions

export type UserRole = 'admin' | 'doctor' | 'receptionist' | 'patient';

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type Gender = 'male' | 'female' | 'other';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  createdAt: Date;
  isActive: boolean;
  mustChangePassword?: boolean;
}

export interface Patient extends User {
  role: 'patient';
  dateOfBirth: Date;
  gender: Gender;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: MedicalRecord[];
}

export interface Doctor extends User {
  role: 'doctor';
  specialization: string;
  qualification: string;
  experience: number; // in years
  consultationFee: number;
  availableSlots?: TimeSlot[];
  department?: string;
  licenseNumber: string;
}

export interface Receptionist extends User {
  role: 'receptionist';
  department?: string;
  shiftTiming?: string;
}

export interface Admin extends User {
  role: 'admin';
  permissions: string[];
}

export interface TimeSlot {
  id: string;
  dayOfWeek: number; // 0-6
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patient?: Patient;
  doctor?: Doctor;
  date: Date;
  timeSlot: string;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  diagnosis: string;
  symptoms: string[];
  treatment: string;
  notes?: string;
  attachments?: string[];
  createdAt: Date;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  medications: Medication[];
  instructions: string;
  validUntil: Date;
  createdAt: Date;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Bill {
  id: string;
  patientId: string;
  appointmentId?: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'paid' | 'cancelled';
  paymentMethod?: string;
  paidAt?: Date;
  createdAt: Date;
}

export interface BillItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'appointment' | 'prescription' | 'billing' | 'system';
  isRead: boolean;
  createdAt: Date;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  headDoctorId?: string;
  isActive: boolean;
}

export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  pendingBills: number;
  revenue: number;
  appointmentsTrend: number; // percentage
}
