import { useState, useEffect } from 'react';
import { Calendar, Clock, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800', completed: 'bg-blue-100 text-blue-800',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers })
      .then(r => setAppointments(r.data.results || r.data)).catch(() => {});
  }, []);

  const filtered = appointments.filter(a => {
    const matchSearch = !search || `${a.patient_detail?.first_name} ${a.patient_detail?.last_name} ${a.doctor_detail?.first_name}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <DashboardLayout title="Appointments" subtitle="Manage all appointments">
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize',
              statusFilter === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground')}>
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(apt => (
          <div key={apt.id} className="medicare-card p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
              <p className="text-xs text-muted-foreground">Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{apt.date}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time_slot}</span>
              </div>
            </div>
            <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>
              {apt.status}
            </span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="medicare-card p-12 text-center text-muted-foreground">No appointments found.</div>
        )}
      </div>
    </DashboardLayout>
  );
}
