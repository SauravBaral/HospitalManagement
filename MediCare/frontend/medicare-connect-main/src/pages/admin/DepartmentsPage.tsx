import { useEffect, useState } from 'react';
import { Building2, Plus, Edit2, Trash2, X, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Department { id: number; name: string; description: string; is_active: boolean; }

const EMPTY = { name: '', description: '', is_active: true };

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetch = () => axios.get(`${API}/departments/`, { headers }).then(r => setDepartments(r.data.results || r.data)).catch(() => {});
  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY }); setError(''); setShowForm(true); };
  const openEdit = (d: Department) => { setEditing(d); setForm({ name: d.name, description: d.description, is_active: d.is_active }); setError(''); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (editing) {
        await axios.put(`${API}/departments/${editing.id}/`, form, { headers });
      } else {
        await axios.post(`${API}/departments/`, form, { headers });
      }
      setShowForm(false); fetch();
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed to save department.');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this department?')) return;
    await axios.delete(`${API}/departments/${id}/`, { headers });
    fetch();
  };

  const toggleActive = async (d: Department) => {
    await axios.patch(`${API}/departments/${d.id}/`, { is_active: !d.is_active }, { headers });
    fetch();
  };

  return (
    <DashboardLayout title="Departments" subtitle="Manage hospital departments">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100"><Building2 className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total</p><p className="text-2xl font-bold">{departments.length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-100"><CheckCircle className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Active</p><p className="text-2xl font-bold">{departments.filter(d => d.is_active).length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100"><Building2 className="h-5 w-5 text-gray-500" /></div>
          <div><p className="text-xs text-muted-foreground">Inactive</p><p className="text-2xl font-bold">{departments.filter(d => !d.is_active).length}</p></div>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-blue-600 to-teal-600 text-white px-6 py-4 rounded-t-2xl flex justify-between items-center">
              <h2 className="font-bold">{editing ? 'Edit Department' : 'Add Department'}</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Department Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Cardiology" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Brief description..." />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="h-4 w-4 accent-blue-600" />
                <label htmlFor="is_active" className="text-sm text-gray-700">Active</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                  {loading ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      {departments.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No departments yet. Add one above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {departments.map(d => (
            <div key={d.id} className="medicare-card p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl ${d.is_active ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  <Building2 className={`h-5 w-5 ${d.is_active ? 'text-blue-700' : 'text-gray-400'}`} />
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{d.name}</p>
                  {d.description && <p className="text-sm text-muted-foreground mt-0.5">{d.description}</p>}
                  <button onClick={() => toggleActive(d)}
                    className={`mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${d.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {d.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded-lg hover:bg-red-100 text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
