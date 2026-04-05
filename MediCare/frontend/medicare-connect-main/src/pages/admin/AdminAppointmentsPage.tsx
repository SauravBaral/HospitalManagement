import { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
type FilterStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800', completed: 'bg-blue-100 text-blue-800',
};

export default function AdminAppointmentsPage() {
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [appointments, setAppointments] = useState<any[]>([]);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers })
      .then(r => setAppointments(r.data.results || r.data)).catch(() => {});
  }, []);

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <DashboardLayout title="All Appointments" subtitle="View and manage appointments">
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as FilterStatus[]).map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors',
              filter === t ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
            {t} ({t === 'all' ? appointments.length : appointments.filter(a => a.status === t).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No appointments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(apt => (
            <div key={apt.id} className="medicare-card p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-bold text-xs">
                    {apt.patient_detail?.first_name?.[0]}{apt.patient_detail?.last_name?.[0]}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-sm">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{apt.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time_slot}</span>
                  </div>
                </div>
              </div>
              <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>
                {apt.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
