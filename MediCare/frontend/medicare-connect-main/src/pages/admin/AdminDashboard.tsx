import { useEffect, useState } from 'react';
import { Users, Stethoscope, Calendar, TrendingUp, CheckCircle, XCircle, AlertCircle, Clock, UserCog } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-700',
};
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/auth/stats/`, { headers }).then(r => setStats(r.data)).catch(() => {}),
      axios.get(`${API}/auth/analytics/`, { headers }).then(r => setAnalytics(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <DashboardLayout title="Admin Dashboard" subtitle="">
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    </DashboardLayout>
  );

  const cards = [
    { label: 'Patients', value: stats?.total_patients || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', sub: `+${stats?.new_patients_month || 0} this month`, href: '/admin/users' },
    { label: 'Doctors', value: stats?.total_doctors || 0, icon: Stethoscope, color: 'text-teal-600', bg: 'bg-teal-50', sub: `${stats?.total_receptionists || 0} receptionists`, href: '/admin/doctors' },
    { label: "Today's Appts", value: stats?.today_appointments || 0, icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50', sub: `${stats?.pending_appointments || 0} pending`, href: '/admin/appointments' },
    { label: 'Revenue', value: `Rs. ${Number(stats?.revenue || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50', sub: `${stats?.pending_bills || 0} bills pending`, href: '/admin/billing' },
  ];

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="">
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="medicare-card p-5">
          <h3 className="font-semibold text-sm mb-4">Weekly Appointments</h3>
          {analytics?.weekly_appointments?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={analytics.weekly_appointments} barSize={30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-muted-foreground text-center py-16">No appointment data yet</p>}
        </div>

        <div className="medicare-card p-5">
          <h3 className="font-semibold text-sm mb-4">Revenue Trend</h3>
          {analytics?.monthly_revenue?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={analytics.monthly_revenue}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(v: number) => [`Rs. ${v.toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} fill="url(#revenueGrad)" dot={{ r: 5, fill: '#10b981' }} activeDot={{ r: 7 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-muted-foreground text-center py-16">No revenue data yet</p>}
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="medicare-card">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-sm">Recent Appointments</h3>
          <Link to="/admin/appointments" className="text-xs text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {(stats?.recent_appointments || []).length === 0 ? (
            <p className="text-muted-foreground text-center py-10 text-sm">No appointments yet</p>
          ) : (stats?.recent_appointments || []).map((apt: any) => (
            <div key={apt.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-bold text-xs">{apt.patient.split(' ').map((n: string) => n[0]).join('')}</span>
                </div>
                <div>
                  <p className="font-medium text-sm">{apt.patient}</p>
                  <p className="text-xs text-muted-foreground">{apt.doctor} · {apt.date} {apt.time_slot}</p>
                </div>
              </div>
              <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>{apt.status}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
