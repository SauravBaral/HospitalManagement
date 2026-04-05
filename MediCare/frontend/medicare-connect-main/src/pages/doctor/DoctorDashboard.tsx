import { useEffect, useState } from 'react';
import { Calendar, Users, ClipboardList, Clock, Stethoscope, Pill, FileText } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700',
};

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [records, setRecords] = useState(0);
  const [prescriptions, setPrescriptions] = useState(0);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/appointments/`, { headers }).then(r => setAppointments(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/appointments/slots/`, { headers }).then(r => setSlots(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/medical-records/`, { headers }).then(r => setRecords((r.data.results || r.data).length)).catch(() => {});
    axios.get(`${API}/prescriptions/`, { headers }).then(r => setPrescriptions((r.data.results || r.data).length)).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayApts = appointments.filter(a => a.date === today);
  const pending = appointments.filter(a => a.status === 'pending').length;
  const uniquePatients = new Set(appointments.map(a => a.patient)).size;
  const availableSlots = slots.filter(s => !s.is_booked && s.date >= today).length;

  return (
    <DashboardLayout title="Doctor Dashboard" subtitle={`Welcome, Dr. ${user?.firstName} ${user?.lastName}`}>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Link to="/doctor/appointments" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-blue-100"><Calendar className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Today</p><p className="text-2xl font-bold">{todayApts.length}</p></div>
        </Link>
        <Link to="/doctor/patients" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-teal-100"><Users className="h-5 w-5 text-teal-700" /></div>
          <div><p className="text-xs text-muted-foreground">Patients</p><p className="text-2xl font-bold">{uniquePatients}</p></div>
        </Link>
        <Link to="/doctor/appointments" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-yellow-100"><ClipboardList className="h-5 w-5 text-yellow-700" /></div>
          <div><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-bold">{pending}</p></div>
        </Link>
        <Link to="/doctor/slots" className="medicare-card p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-green-100"><Clock className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Open Slots</p><p className="text-2xl font-bold">{availableSlots}</p></div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Manage Slots', href: '/doctor/slots', icon: Clock, color: 'bg-blue-600' },
          { label: 'Medical Records', href: '/doctor/records', icon: FileText, color: 'bg-teal-600' },
          { label: 'Prescriptions', href: '/doctor/prescriptions', icon: Pill, color: 'bg-green-600' },
          { label: 'Leave Request', href: '/doctor/leaves', icon: Calendar, color: 'bg-orange-600' },
        ].map(a => (
          <Link key={a.label} to={a.href}
            className={`${a.color} text-white rounded-xl p-4 flex items-center gap-3 hover:opacity-90 transition-opacity`}>
            <a.icon className="h-5 w-5" />
            <span className="text-sm font-semibold">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="medicare-card">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">Today's Schedule</h3>
          <Link to="/doctor/appointments" className="text-sm text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="p-4 space-y-3">
          {todayApts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No appointments today.</p>
          ) : todayApts.map(apt => (
            <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-700 font-bold text-xs">
                    {apt.patient_detail?.first_name?.[0]}{apt.patient_detail?.last_name?.[0]}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-sm">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time_slot} · {apt.reason}</p>
                </div>
              </div>
              <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>
                {apt.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
