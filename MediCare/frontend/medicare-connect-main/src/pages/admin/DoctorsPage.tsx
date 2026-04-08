import { useState, useEffect } from 'react';
import { Stethoscope, Search, Plus, X, Building2, Star, Mail, Phone } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Doctor {
  id: number;
  user: { id: number; first_name: string; last_name: string; email: string; phone: string; is_active: boolean };
  specialization: string;
  qualification: string;
  experience: number;
  consultation_fee: string;
  department_name: string;
  license_number: string;
  bio: string;
}

interface Department { id: number; name: string; }

const EMPTY_FORM = {
  first_name: '', last_name: '', email: '', phone: '',
  password: '', specialization: '', qualification: '',
  experience: '', consultation_fee: '', department: '',
  license_number: '', bio: '',
};

export default function DoctorsPage() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
  }, []);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get(`${API}/doctors/`, { headers });
      setDoctors(res.data.results || res.data);
    } catch {
      // fallback: keep empty
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get(`${API}/departments/`, { headers });
      setDepartments(res.data.results || res.data);
    } catch {}
  };

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await axios.post(`${API}/doctors/create-doctor/`, form, { headers });
      setSuccess(`Doctor account created! Credentials sent to ${form.email}`);
      setForm({ ...EMPTY_FORM });
      setShowForm(false);
      fetchDoctors();
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed to create doctor.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = doctors.filter(d =>
    !search || `${d.user.first_name} ${d.user.last_name} ${d.specialization} ${d.department_name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Doctors" subtitle="Manage hospital doctors">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teal-100"><Stethoscope className="h-5 w-5 text-teal-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Doctors</p><p className="text-2xl font-bold">{doctors.length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-100"><Star className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Active</p><p className="text-2xl font-bold">{doctors.filter(d => d.user.is_active).length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100"><Building2 className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Departments</p><p className="text-2xl font-bold">{new Set(doctors.map(d => d.department_name).filter(Boolean)).size}</p></div>
        </div>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center gap-2">
          <Mail className="h-4 w-4" /> {success}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
        </div>
        <button onClick={() => { setShowForm(true); setError(''); setSuccess(''); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
          <Plus className="h-4 w-4" /> Add Doctor
        </button>
      </div>

      {/* Create Doctor Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-blue-600 text-white px-6 py-4 rounded-t-2xl flex justify-between items-center">
              <div>
                <h2 className="font-bold text-lg">Add New Doctor</h2>
                <p className="text-blue-100 text-xs mt-0.5">Credentials will be emailed to the doctor automatically</p>
              </div>
              <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white text-xl">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">First Name *</label>
                  <input required value={form.first_name} onChange={e => set('first_name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="First Name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Last Name *</label>
                  <input required value={form.last_name} onChange={e => set('last_name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Last Name" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Email *</label>
                  <input required type="email" value={form.email} onChange={e => set('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Email Address" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Phone</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Phone Number" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Password *</label>
                <input required type="password" value={form.password} onChange={e => set('password', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Password" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Specialization *</label>
                  <input required value={form.specialization} onChange={e => set('specialization', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Specialization" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Qualification *</label>
                  <input required value={form.qualification} onChange={e => set('qualification', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Qualification" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Experience (yrs)</label>
                  <input type="number" min={0} value={form.experience} onChange={e => set('experience', e.target.value)}
                    placeholder="e.g. 5"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Consultation Fee</label>
                  <input type="number" min={0} value={form.consultation_fee} onChange={e => set('consultation_fee', e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Department</label>
                  <select value={form.department} onChange={e => set('department', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Select...</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">License Number *</label>
                <input required value={form.license_number} onChange={e => set('license_number', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="License Number" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Bio</label>
                <textarea value={form.bio} onChange={e => set('bio', e.target.value)} rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Bio" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                  {loading ? 'Creating...' : 'Create Doctor & Send Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Doctors Grid */}
      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Stethoscope className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No doctors found. Add one using the button above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(doc => (
            <div key={doc.id} className="medicare-card p-5">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
                  <span className="text-teal-700 font-bold text-lg">{doc.user.first_name[0]}{doc.user.last_name[0]}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">Dr. {doc.user.first_name} {doc.user.last_name}</p>
                      <p className="text-sm text-blue-600 font-medium">{doc.specialization}</p>
                      <p className="text-xs text-muted-foreground">{doc.qualification}</p>
                    </div>
                    <span className={cn('px-2 py-1 rounded-full text-xs', doc.user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                      {doc.user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {doc.department_name && <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{doc.department_name}</span>}
                    <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{doc.user.email}</span>
                    {doc.user.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{doc.user.phone}</span>}
                    <span className="flex items-center gap-1"><Star className="h-3 w-3" />{doc.experience} yrs</span>
                  </div>
                  <div className="mt-2 text-xs font-medium text-teal-700">Fee: Rs. {doc.consultation_fee}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
