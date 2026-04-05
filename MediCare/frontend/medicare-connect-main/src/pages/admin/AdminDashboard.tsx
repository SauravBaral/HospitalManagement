import { useEffect, useState } from 'react';
import { Users, Stethoscope, Calendar, TrendingUp, CheckCircle, XCircle, AlertCircle, Clock, UserCog, ClipboardList } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/auth/stats/`, { headers })
      .then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout title="Admin Dashboard" subtitle="Welcome back, Administrator">
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    </DashboardLayout>
  );

  const cards = [
    { label: 'Patients', value: stats?.total_patients || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', sub: `+${stats?.new_patients_month || 0} this month`, href: '/admin/users' },
    { label: 'Doctors', value: stats?.total_doctors || 0, icon: Stethoscope, color: 'text-teal-600', bg: 'bg-teal-50', sub: `${stats?.total_receptionists || 0} receptionists`, href: '/admin/doctors' },
    { label: "Today's Appts", value: stats?.today_appointments || 0, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50', sub: `${stats?.pending_appointments || 0} pending`, href: '/admin/appointments' },
    { label: 'Revenue', value: `Rs. ${Number(stats?.revenue || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50', sub: `${stats?.pending_bills || 0} bills pending`, href: '/admin/reports' },
  ];

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="Welcome back, Administrator">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(c => (
          <Link key={c.label} to={c.href} className={`${c.bg} rounded-2xl p-5 hover:shadow-md transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{c.label}</p>
              <c.icon className={`h-5 w-5 ${c.color}`} />
            </div>
            <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.sub}</p>
          </Link>
        ))}
      </div>

      {/* Status Breakdown + Leaves */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Pending', value: stats?.pending_appointments, s: 'pending' },
          { label: 'Confirmed', value: stats?.confirmed_appointments, s: 'confirmed' },
          { label: 'Completed', value: stats?.completed_appointments, s: 'completed' },
          { label: 'Cancelled', value: stats?.cancelled_appointments, s: 'cancelled' },
        ].map(item => (
          <div key={item.label} className={`rounded-xl p-4 ${statusStyles[item.s]}`}>
            <p className="text-xs font-medium">{item.label}</p>
            <p className="text-2xl font-bold">{item.value ?? 0}</p>
          </div>
        ))}
        <Link to="/admin/leaves" className="rounded-xl p-4 bg-orange-100 text-orange-700 hover:shadow-md transition-shadow">
          <p className="text-xs font-medium">Pending Leaves</p>
          <p className="text-2xl font-bold">{stats?.pending_leaves ?? 0}</p>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Add Doctor', href: '/admin/doctors', icon: Stethoscope, color: 'bg-teal-600' },
          { label: 'Add Receptionist', href: '/admin/receptionists', icon: UserCog, color: 'bg-orange-600' },
          { label: 'View Appointments', href: '/admin/appointments', icon: Calendar, color: 'bg-purple-600' },
          { label: 'Download Reports', href: '/admin/reports', icon: ClipboardList, color: 'bg-blue-600' },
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
          <Link to="/admin/appointments" className="text-sm text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {(stats?.recent_appointments || []).length === 0 ? (
            <p className="text-muted-foreground text-center py-10 text-sm">No appointments yet</p>
          ) : (stats?.recent_appointments || []).map((apt: any) => (
            <div key={apt.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-bold text-xs">
                    {apt.patient.split(' ').map((n: string) => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-sm">{apt.patient}</p>
                  <p className="text-xs text-muted-foreground">{apt.doctor} · {apt.date} {apt.time_slot}</p>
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
