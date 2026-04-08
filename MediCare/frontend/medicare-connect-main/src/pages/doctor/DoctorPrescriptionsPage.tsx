import { useEffect, useState } from 'react';
import { Pill, Plus, X, ChevronDown, ChevronUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/sonner';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function DoctorPrescriptionsPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patient: '', medicine_text: '', instructions: '', valid_until: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/prescriptions/`, { headers }).then(r => setPrescriptions(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/appointments/`, { headers }).then(r => {
      const seen = new Map<number, any>();
      (r.data.results || r.data).forEach((a: any) => {
        if (a.patient_detail && !seen.has(a.patient_detail.id))
          seen.set(a.patient_detail.id, a.patient_detail);
      });
      setPatients(Array.from(seen.values()));
    }).catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await axios.post(`${API}/prescriptions/`, {
        patient: form.patient, doctor: user?.id,
        medicine_text: form.medicine_text, instructions: form.instructions,
        valid_until: form.valid_until, medications: [],
      }, { headers });
      setShowForm(false); setForm({ patient: '', medicine_text: '', instructions: '', valid_until: '' });
      const res = await axios.get(`${API}/prescriptions/`, { headers });
      setPrescriptions(res.data.results || res.data);
      toast.success('Prescription sent!');
    } catch (err: any) {
      toast.error(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Failed.');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout title="Prescriptions" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-100"><Pill className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Prescriptions</p><p className="text-2xl font-bold">{prescriptions.length}</p></div>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
          <Plus className="h-4 w-4" /> Write Prescription
        </button>
      </div>

      {showForm && (
        <div className="medicare-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">New Prescription</h3>
            <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Patient *</label>
              <select required value={form.patient} onChange={e => setForm(f => ({ ...f, patient: e.target.value }))}
                className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Medicine / Prescription *</label>
              <textarea required rows={5} value={form.medicine_text}
                onChange={e => setForm(f => ({ ...f, medicine_text: e.target.value }))}
                placeholder="Write the prescription here...&#10;&#10;e.g.&#10;1. Paracetamol 500mg - 1 tablet 3 times a day for 5 days&#10;2. Amoxicillin 250mg - 1 capsule 2 times a day for 7 days&#10;3. Cough syrup - 2 teaspoons before bed"
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Instructions</label>
              <textarea rows={2} value={form.instructions}
                onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))}
                placeholder="Additional instructions for the patient..."
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Valid Until *</label>
              <input type="date" required value={form.valid_until}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setForm(f => ({ ...f, valid_until: e.target.value }))}
                className="px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button type="submit" disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading ? 'Saving...' : 'Send Prescription'}
            </button>
          </form>
        </div>
      )}

      {prescriptions.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Pill className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No prescriptions found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map(rx => {
            const isOpen = expandedId === rx.id;
            return (
              <div key={rx.id} className="medicare-card overflow-hidden">
                <button onClick={() => setExpandedId(isOpen ? null : rx.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <span className="text-green-700 font-semibold text-sm">{rx.patient_detail?.first_name?.[0]}{rx.patient_detail?.last_name?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{rx.patient_detail?.first_name} {rx.patient_detail?.last_name}</p>
                      <p className="text-xs text-muted-foreground">{rx.created_at?.split('T')[0]} · Valid until: {rx.valid_until}</p>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 border-t space-y-3">
                    {rx.medicine_text && (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-3">
                        <p className="text-xs font-semibold text-green-700 uppercase mb-2">Prescription</p>
                        <p className="text-sm text-gray-800 whitespace-pre-line">{rx.medicine_text}</p>
                      </div>
                    )}
                    {rx.instructions && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Instructions</p>
                        <p className="text-sm text-muted-foreground">{rx.instructions}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
