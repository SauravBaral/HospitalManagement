import { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/sonner';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
type FilterStatus = 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};

export default function DoctorAppointmentsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers })
      .then(r => setAppointments(r.data.results || r.data)).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      await axios.patch(`${API}/appointments/${id}/update-status/`, { status: newStatus }, { headers });
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
      toast.success(`Appointment ${newStatus}`);
    } catch { toast.error('Failed to update status.'); }
  };

  if (pageLoading) return (
    <DashboardLayout title="My Appointments" subtitle="">
      <div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
    </DashboardLayout>
  );

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);
  const tabs: { label: string; value: FilterStatus }[] = [
    { label: 'All', value: 'all' }, { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' }, { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <DashboardLayout title="My Appointments" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(tab => (
          <button key={tab.value} onClick={() => setFilter(tab.value)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === tab.value ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
            {tab.label}
            <span className="ml-2 text-xs opacity-70">
              ({tab.value === 'all' ? appointments.length : appointments.filter(a => a.status === tab.value).length})
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(apt => (
            <div key={apt.id} className="medicare-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-semibold text-sm">
                      {apt.patient_detail?.first_name?.[0]}{apt.patient_detail?.last_name?.[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
                    <p className="text-sm text-muted-foreground">{apt.reason}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{apt.date}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time_slot}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>
                    {apt.status}
                  </span>
                  {apt.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(apt.id, 'confirmed')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg">
                        <CheckCircle className="h-3.5 w-3.5" />Confirm
                      </button>
                      <button onClick={() => updateStatus(apt.id, 'cancelled')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg">
                        <XCircle className="h-3.5 w-3.5" />Cancel
                      </button>
                    </div>
                  )}
                  {apt.status === 'confirmed' && (
                    <button onClick={() => updateStatus(apt.id, 'completed')}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-lg">
                      <Eye className="h-3.5 w-3.5" />Complete
                    </button>
                  )}
                </div>
              </div>
              {apt.notes && <div className="mt-3 pt-3 border-t text-sm text-muted-foreground"><span className="font-medium">Notes:</span> {apt.notes}</div>}
              {apt.rating && (
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <div className="flex gap-0.5">{[1,2,3,4,5].map((s: number) => (
                    <svg key={s} className={`h-4 w-4 ${s <= apt.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  ))}</div>
                  {apt.rating_comment && <span className="text-muted-foreground italic">"{apt.rating_comment}"</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
