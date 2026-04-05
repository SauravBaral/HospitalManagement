import { useState, useEffect } from 'react';
import { Users, Search, Phone, Plus, X, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const defaultForm = {
  first_name: '', last_name: '', email: '', phone: '', password: '',
  date_of_birth: '', gender: '', blood_group: '', address: '', emergency_contact: '',
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchPatients(); }, []);
  const fetchPatients = () => {
    axios.get(`${API}/patients/`, { headers }).then(r => setPatients(r.data.results || r.data)).catch(() => {});
  };

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await axios.post(`${API}/patients/register-patient/`, form, { headers });
      setSuccess('Patient registered! Credentials sent to their email.');
      setForm(defaultForm); setShowForm(false); fetchPatients();
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed.');
    } finally { setLoading(false); }
  };

  const filtered = patients.filter(p => {
    if (!search) return true;
    return `${p.user?.first_name} ${p.user?.last_name} ${p.user?.email} ${p.user?.phone}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <DashboardLayout title="Patients" subtitle="Register and manage patients">
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm mb-4 flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />{success}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100"><Users className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Patients</p><p className="text-xl font-bold">{patients.length}</p></div>
        </div>
        <button onClick={() => { setShowForm(true); setError(''); setSuccess(''); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
          <Plus className="h-4 w-4" /> Register Patient
        </button>
      </div>

      {/* Registration Form */}
      {showForm && (
        <div className="medicare-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Register New Patient</h3>
            <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">First Name *</label>
                <input type="text" required value={form.first_name} onChange={e => set('first_name', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Last Name *</label>
                <input type="text" required value={form.last_name} onChange={e => set('last_name', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Phone</label>
                <input type="text" value={form.phone} onChange={e => set('phone', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Temporary Password *</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required minLength={8} value={form.password}
                  onChange={e => set('password', e.target.value)} placeholder="Min 8 characters"
                  className="w-full px-3 py-2.5 pr-10 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-2.5 text-gray-400">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Credentials will be emailed to the patient.</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Date of Birth</label>
                <input type="date" value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Gender</label>
                <select value={form.gender} onChange={e => set('gender', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Blood Group</label>
                <select value={form.blood_group} onChange={e => set('blood_group', e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Address</label>
              <input value={form.address} onChange={e => set('address', e.target.value)}
                className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button type="submit" disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading ? 'Registering...' : 'Register & Send Credentials'}
            </button>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* Patient List */}
      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-2 opacity-30" /><p>No patients found.</p>
        </div>
      ) : (
        <div className="medicare-card">
          <div className="divide-y divide-border">
            {filtered.map(p => (
              <div key={p.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <span className="text-blue-700 font-bold text-sm">{p.user?.first_name?.[0]}{p.user?.last_name?.[0]}</span>
                  </div>
                  <div>
                    <p className="font-medium text-sm">{p.user?.first_name} {p.user?.last_name}</p>
                    <p className="text-xs text-muted-foreground">{p.user?.email}</p>
                    <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                      {p.user?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{p.user.phone}</span>}
                      {p.gender && <span className="capitalize">{p.gender}</span>}
                      {p.blood_group && <span>{p.blood_group}</span>}
                    </div>
                  </div>
                </div>
                <span className={cn('px-2 py-1 rounded-full text-xs', p.user?.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                  {p.user?.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
