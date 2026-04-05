import { useEffect, useState } from 'react';
import { Calendar, UserPlus, CreditCard, Clock, Users, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700',
};

export default function ReceptionistDashboard() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [patients, setPatients] = useState(0);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers }).then(r => setAppointments(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/bills/`, { headers }).then(r => setBills(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/patients/`, { headers }).then(r => setPatients((r.data.results || r.data).length)).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayApts = appointments.filter(a => a.date === today);
  const pendingBills = bills.filter(b => b.status === 'pending');
  const pending = appointments.filter(a => a.status === 'pending').length;

  return (
    <DashboardLayout title="Receptionist Dashboard" subtitle="Manage appointments and billing">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Link to="/receptionist/appointments" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-blue-100"><Calendar className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Today's Appts</p><p className="text-2xl font-bold">{todayApts.length}</p></div>
        </Link>
        <Link to="/receptionist/patients" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-green-100"><Users className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Patients</p><p className="text-2xl font-bold">{patients}</p></div>
        </Link>
        <Link to="/receptionist/appointments" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-yellow-100"><ClipboardList className="h-5 w-5 text-yellow-700" /></div>
          <div><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-bold">{pending}</p></div>
        </Link>
        <Link to="/receptionist/billing" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-orange-100"><CreditCard className="h-5 w-5 text-orange-700" /></div>
          <div><p className="text-xs text-muted-foreground">Pending Bills</p><p className="text-2xl font-bold">{pendingBills.length}</p></div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Register Patient', href: '/receptionist/register', icon: UserPlus, color: 'bg-green-600' },
          { label: 'Appointments', href: '/receptionist/appointments', icon: Calendar, color: 'bg-blue-600' },
          { label: 'Billing', href: '/receptionist/billing', icon: CreditCard, color: 'bg-orange-600' },
          { label: 'Leave Request', href: '/receptionist/leaves', icon: ClipboardList, color: 'bg-purple-600' },
        ].map(a => (
          <Link key={a.label} to={a.href}
            className={`${a.color} text-white rounded-xl p-4 flex items-center gap-3 hover:opacity-90 transition-opacity`}>
            <a.icon className="h-5 w-5" />
            <span className="text-sm font-semibold">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Appointments */}
      <div className="medicare-card">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">Recent Appointments</h3>
          <Link to="/receptionist/appointments" className="text-sm text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="p-4 space-y-3">
          {appointments.slice(0, 6).map(apt => (
            <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <div>
                <p className="font-medium text-sm">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
                <p className="text-xs text-muted-foreground">
                  Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name} · {apt.date}
                  <span className="inline-flex items-center gap-1 ml-2"><Clock className="h-3 w-3" />{apt.time_slot}</span>
                </p>
              </div>
              <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>
                {apt.status}
              </span>
            </div>
          ))}
          {appointments.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No appointments yet.</p>}
        </div>
      </div>
    </DashboardLayout>
  );
}
