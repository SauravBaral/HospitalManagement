import { useState, useEffect } from 'react';
import { UserCog, Plus, X, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Receptionist {
  id: number;
  user: { id: number; first_name: string; last_name: string; email: string; phone: string; is_active: boolean };
  can_register_patients: boolean;
  can_schedule_appointments: boolean;
  can_view_records: boolean;
  can_manage_billing: boolean;
  notes: string;
}

const defaultForm = {
  first_name: '', last_name: '', email: '', phone: '', password: '',
  can_register_patients: true, can_schedule_appointments: true,
  can_view_records: false, can_manage_billing: true, notes: '',
};

export default function ReceptionistsPage() {
  const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchList(); }, []);

  const fetchList = async () => {
    try {
      const res = await axios.get(`${API}/auth/receptionists/`, { headers });
      setReceptionists(res.data);
    } catch {}
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await axios.post(`${API}/auth/receptionists/create/`, form, { headers });
      setSuccess('Receptionist created! Credentials sent to their email.');
      setForm(defaultForm); setShowForm(false); fetchList();
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed to create.');
    } finally { setLoading(false); }
  };

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const permLabels = [
    { key: 'can_register_patients', label: 'Register Patients' },
    { key: 'can_schedule_appointments', label: 'Book Appointments' },
    { key: 'can_view_records', label: 'View Records' },
    { key: 'can_manage_billing', label: 'Manage Billing' },
  ];

  return (
    <DashboardLayout title="Receptionist Management" subtitle="Create and manage receptionists">
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm mb-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />{success}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-100"><UserCog className="h-5 w-5 text-orange-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Receptionists</p><p className="text-xl font-bold">{receptionists.length}</p></div>
        </div>
        <button onClick={() => { setShowForm(true); setError(''); setSuccess(''); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
          <Plus className="h-4 w-4" /> Add Receptionist
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="medicare-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Create Receptionist</h3>
            <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">First Name *</label>
                <input type="text" required value={form.first_name} onChange={e => set('first_name', e.target.value)}
                  placeholder="First Name"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Last Name *</label>
                <input type="text" required value={form.last_name} onChange={e => set('last_name', e.target.value)}
                  placeholder="Last Name"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                  placeholder="Email Address"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Phone</label>
                <input type="text" value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Temporary Password *</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required minLength={8} value={form.password}
                  onChange={e => set('password', e.target.value)} placeholder="Password"
                  className="w-full px-3 py-2.5 pr-10 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-2.5 text-gray-400">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">This password will be emailed. User must change it on first login.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Permissions</label>
              <div className="grid grid-cols-2 gap-3">
                {permLabels.map(p => (
                  <label key={p.key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={(form as any)[p.key]}
                      onChange={e => set(p.key, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-700">{p.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading ? 'Creating...' : 'Create & Send Credentials'}
            </button>
          </form>
        </div>
      )}

      {/* List */}
      {receptionists.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <UserCog className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No receptionists yet. Create one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {receptionists.map(r => (
            <div key={r.id} className="medicare-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                    <span className="text-orange-700 font-bold">{r.user.first_name[0]}{r.user.last_name[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{r.user.first_name} {r.user.last_name}</p>
                    <p className="text-sm text-muted-foreground">{r.user.email}</p>
                    {r.user.phone && <p className="text-xs text-muted-foreground">{r.user.phone}</p>}
                  </div>
                </div>
                <span className={cn('px-2 py-1 rounded-full text-xs',
                  r.user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                  {r.user.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {permLabels.map(p => {
                  const enabled = (r as any)[p.key];
                  return (
                    <span key={p.key} className={cn('flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
                      enabled ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-400')}>
                      {enabled ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {p.label}
                    </span>
                  );
                })}
              </div>
              {r.notes && <p className="text-xs text-muted-foreground mt-2 italic">{r.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
