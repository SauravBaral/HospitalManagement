import { useEffect, useState } from 'react';
import { Calendar, Clock, Stethoscope, XCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

type Status = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function PatientAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [filter, setFilter] = useState<Status>('all');

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers })
      .then(r => setAppointments(r.data.results || r.data))
      .catch(() => {});
  }, []);

  const cancel = async (id: number) => {
    try {
      await axios.patch(`${API}/appointments/${id}/update-status/`, { status: 'cancelled' }, { headers });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
    } catch {}
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <DashboardLayout title="My Appointments" subtitle={`${user?.firstName} ${user?.lastName}`}>
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as Status[]).map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors',
              filter === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
            {t} ({t === 'all' ? appointments.length : appointments.filter(a => a.status === t).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(apt => (
            <div key={apt.id} className="medicare-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                    <Stethoscope className="h-5 w-5 text-teal-700" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name}
                    </p>
                    <p className="text-sm text-muted-foreground">{apt.reason}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(apt.date).toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />{apt.time_slot}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status] || 'bg-gray-100 text-gray-600')}>
                    {apt.status}
                  </span>
                  {apt.status === 'pending' && (
                    <button onClick={() => cancel(apt.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs rounded-lg transition-colors">
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
