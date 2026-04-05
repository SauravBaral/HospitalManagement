import { useState, useEffect } from 'react';
import { Calendar, Plus, X, CheckCircle, XCircle, Clock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Leave {
  id: number; start_date: string; end_date: string; reason: string;
  status: string; admin_remarks: string; days: number; created_at: string;
  user_detail?: { first_name: string; last_name: string; role: string };
  reviewed_by_detail?: { first_name: string; last_name: string } | null;
}

const statusStyle: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};
const statusIcon: Record<string, React.ElementType> = {
  pending: Clock, approved: CheckCircle, rejected: XCircle,
};

export default function LeavesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ start_date: '', end_date: '', reason: '' });
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchLeaves(); }, []);

  const fetchLeaves = async () => {
    try {
      const res = await axios.get(`${API}/leaves/`, { headers });
      setLeaves(res.data.results || res.data);
    } catch {}
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await axios.post(`${API}/leaves/`, form, { headers });
      setShowForm(false); setForm({ start_date: '', end_date: '', reason: '' });
      fetchLeaves();
    } catch (err: any) {
      setError(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Failed.');
    } finally { setLoading(false); }
  };

  const handleReview = async (id: number, newStatus: string) => {
    const remarks = newStatus === 'rejected' ? prompt('Rejection reason (optional):') || '' : '';
    try {
      await axios.patch(`${API}/leaves/${id}/review/`, { status: newStatus, admin_remarks: remarks }, { headers });
      fetchLeaves();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Failed to review leave.';
      alert(msg);
    }
  };

  const filtered = filter === 'all' ? leaves : leaves.filter(l => l.status === filter);
  const today = new Date().toISOString().split('T')[0];

  return (
    <DashboardLayout title={isAdmin ? 'Leave Management' : 'My Leave Requests'}
      subtitle={isAdmin ? 'Review staff leave requests' : `${user?.firstName} ${user?.lastName}`}>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {['all', 'pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={cn('medicare-card p-4 text-left transition-all',
              filter === s && 'ring-2 ring-blue-500')}>
            <p className="text-xs text-muted-foreground capitalize">{s === 'all' ? 'Total' : s}</p>
            <p className="text-2xl font-bold">{s === 'all' ? leaves.length : leaves.filter(l => l.status === s).length}</p>
          </button>
        ))}
      </div>

      {/* Apply button (non-admin) */}
      {!isAdmin && (
        <button onClick={() => setShowForm(true)}
          className="mb-4 flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
          <Plus className="h-4 w-4" /> Apply for Leave
        </button>
      )}

      {/* Apply Form */}
      {showForm && (
        <div className="medicare-card p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">New Leave Request</h3>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4" /></button>
          </div>
          <form onSubmit={handleApply} className="space-y-3">
            {error && <div className="p-2 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Start Date *</label>
                <input type="date" required min={today} value={form.start_date}
                  onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">End Date *</label>
                <input type="date" required min={form.start_date || today} value={form.end_date}
                  onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Reason *</label>
              <textarea required rows={3} value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Reason for leave..."
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
      )}

      {/* Leave List */}
      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Calendar className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No leave requests found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(leave => {
            const Icon = statusIcon[leave.status] || Clock;
            return (
              <div key={leave.id} className="medicare-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {isAdmin && leave.user_detail && (
                      <p className="font-semibold text-sm mb-1">
                        {leave.user_detail.first_name} {leave.user_detail.last_name}
                        <span className="text-xs text-muted-foreground ml-2 capitalize">({leave.user_detail.role})</span>
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{leave.start_date} → {leave.end_date}</span>
                      <span className="font-medium">{leave.days} day{leave.days > 1 ? 's' : ''}</span>
                    </div>
                    <p className="text-sm text-gray-700">{leave.reason}</p>
                    {leave.admin_remarks && (
                      <p className="text-xs text-muted-foreground mt-2 italic">Admin: {leave.admin_remarks}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn('flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyle[leave.status])}>
                      <Icon className="h-3.5 w-3.5" />{leave.status}
                    </span>
                    {isAdmin && leave.status === 'pending' && (
                      <div className="flex gap-1">
                        <button onClick={() => handleReview(leave.id, 'approved')}
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg font-medium">
                          Approve
                        </button>
                        <button onClick={() => handleReview(leave.id, 'rejected')}
                          className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg font-medium">
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
