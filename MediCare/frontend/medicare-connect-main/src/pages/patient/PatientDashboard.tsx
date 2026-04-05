import { useEffect, useState } from 'react';
import { Calendar, FileText, Pill, CreditCard } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers }).then(r => setAppointments(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/prescriptions/`, { headers }).then(r => setPrescriptions(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/bills/`, { headers }).then(r => setBills(r.data.results || r.data)).catch(() => {});
  }, []);

  const upcoming = appointments.filter(a => a.status === 'pending' || a.status === 'confirmed');
  const pendingBills = bills.filter(b => b.status === 'pending');

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
  };

  return (
    <DashboardLayout title="Patient Dashboard" subtitle={`Welcome, ${user?.firstName} ${user?.lastName}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <StatCard title="Upcoming Appointments" value={upcoming.length} icon={Calendar} variant="primary" />
        <StatCard title="Total Appointments" value={appointments.length} icon={FileText} />
        <StatCard title="Active Prescriptions" value={prescriptions.length} icon={Pill} variant="success" />
        <StatCard title="Pending Bills" value={pendingBills.length} icon={CreditCard} variant="warning" />
      </div>

      <div className="medicare-card">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">Recent Appointments</h3>
          </div>
          <div className="p-4 space-y-3">
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No appointments yet. Book one now!</p>
            ) : appointments.slice(0, 5).map(apt => (
              <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-sm">Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name}</p>
                  <p className="text-xs text-muted-foreground">{apt.date} · {apt.time_slot}</p>
                  <p className="text-xs text-muted-foreground">{apt.reason}</p>
                </div>
                <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize', statusColors[apt.status] || 'bg-gray-100 text-gray-600')}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
      </div>
    </DashboardLayout>
  );
}
