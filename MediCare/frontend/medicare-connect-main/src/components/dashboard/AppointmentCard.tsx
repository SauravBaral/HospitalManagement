import { Clock, User, Stethoscope } from 'lucide-react';
import { Appointment, AppointmentStatus } from '@/types';
import { mockDoctors, mockPatients } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

interface AppointmentCardProps {
  appointment: Appointment;
  showDoctor?: boolean;
  showPatient?: boolean;
}

export function AppointmentCard({ appointment, showDoctor = true, showPatient = true }: AppointmentCardProps) {
  const doctor = mockDoctors.find(d => d.id === appointment.doctorId);
  const patient = mockPatients.find(p => p.id === appointment.patientId);

  const statusStyles: Record<AppointmentStatus, string> = {
    pending: 'status-pending',
    confirmed: 'status-confirmed',
    cancelled: 'status-cancelled',
    completed: 'status-completed',
  };

  const statusLabels: Record<AppointmentStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    completed: 'Completed',
  };

  return (
    <div className="medicare-card p-4 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            {showPatient && patient ? (
              <span className="text-primary font-semibold">
                {patient.firstName[0]}{patient.lastName[0]}
              </span>
            ) : (
              <Stethoscope className="h-5 w-5 text-primary" />
            )}
          </div>
          <div>
            {showPatient && patient && (
              <p className="font-medium text-foreground">
                {patient.firstName} {patient.lastName}
              </p>
            )}
            {showDoctor && doctor && (
              <p className={cn(
                showPatient ? 'text-sm text-muted-foreground' : 'font-medium text-foreground'
              )}>
                {showPatient ? `with ${doctor.firstName} ${doctor.lastName}` : `${doctor.firstName} ${doctor.lastName}`}
              </p>
            )}
            <p className="text-sm text-muted-foreground">{appointment.reason}</p>
          </div>
        </div>
        <span className={cn('status-badge', statusStyles[appointment.status])}>
          {statusLabels[appointment.status]}
        </span>
      </div>
      
      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          <span>{appointment.timeSlot}</span>
        </div>
        <span>•</span>
        <span>{new Date(appointment.date).toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })}</span>
      </div>
    </div>
  );
}
