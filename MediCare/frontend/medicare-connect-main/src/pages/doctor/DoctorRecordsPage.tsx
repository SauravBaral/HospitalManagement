import { useEffect, useState } from 'react';
import { FileText, Plus, X, Upload, Image, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/sonner';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:8000';

export default function DoctorRecordsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patient: '', diagnosis: '', symptoms: '', treatment: '', notes: '' });
  const [reportFiles, setReportFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/medical-records/`, { headers }).then(r => setRecords(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/appointments/`, { headers }).then(r => {
      const seen = new Map<number, any>();
      (r.data.results || r.data).forEach((a: any) => {
        if (a.patient_detail && !seen.has(a.patient_detail.id)) seen.set(a.patient_detail.id, a.patient_detail);
      });
      setPatients(Array.from(seen.values()));
    }).catch(() => {});
  }, []);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setReportFiles(prev => [...prev, ...files]);
    setPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };
  const removeFile = (idx: number) => {
    setReportFiles(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const fd = new FormData();
      fd.append('patient', form.patient);
      fd.append('doctor', String(user?.id || ''));
      fd.append('diagnosis', form.diagnosis);
      fd.append('symptoms', JSON.stringify(form.symptoms.split(',').map(s => s.trim()).filter(Boolean)));
      fd.append('treatment', form.treatment);
      fd.append('notes', form.notes);
      reportFiles.forEach(f => fd.append('report_images', f));
      await axios.post(`${API}/medical-records/`, fd, { headers: { ...headers, 'Content-Type': 'multipart/form-data' } });
      setShowForm(false); setForm({ patient: '', diagnosis: '', symptoms: '', treatment: '', notes: '' });
      setReportFiles([]); setPreviews([]);
      const res = await axios.get(`${API}/medical-records/`, { headers });
      setRecords(res.data.results || res.data);
      toast.success('Medical record created!');
    } catch (err: any) {
      toast.error(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Failed.');
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout title="Medical Records" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-100"><FileText className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Records</p><p className="text-2xl font-bold">{records.length}</p></div>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
          <Plus className="h-4 w-4" /> Create Record
        </button>
      </div>

      {showForm && (
        <div className="medicare-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">New Medical Record</h3>
            <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          {error && <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Patient *</label>
              <select required value={form.patient} onChange={e => setForm(f => ({ ...f, patient: e.target.value }))}
                className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select patient...</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.email})</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Diagnosis *</label>
              <textarea required rows={2} value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" /></div>
            <div><label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Symptoms (comma separated)</label>
              <input value={form.symptoms} onChange={e => setForm(f => ({ ...f, symptoms: e.target.value }))} placeholder="Fever, Cough"
                className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div><label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Treatment *</label>
              <textarea required rows={2} value={form.treatment} onChange={e => setForm(f => ({ ...f, treatment: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" /></div>
            <div><label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" /></div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Report Photos</label>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50">
                <Upload className="h-4 w-4 text-gray-400" /><span className="text-sm text-gray-500">Add photos</span>
                <input type="file" accept="image/*" multiple onChange={handleFilesChange} className="hidden" />
              </label>
              {previews.length > 0 && (
                <div className="flex flex-wrap gap-3 mt-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative group">
                      <img src={src} alt="" className="h-20 w-20 object-cover rounded-xl border shadow-sm" />
                      <button type="button" onClick={() => removeFile(i)}
                        className="absolute -top-2 -right-2 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <Trash2 className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading ? 'Creating...' : 'Save Record'}</button>
          </form>
        </div>
      )}

      {records.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No medical records found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map(record => {
            const isOpen = expandedId === record.id;
            return (
              <div key={record.id} className="medicare-card overflow-hidden">
                <button onClick={() => setExpandedId(isOpen ? null : record.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-primary font-semibold text-sm">{record.patient_detail?.first_name?.[0]}{record.patient_detail?.last_name?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{record.patient_detail?.first_name} {record.patient_detail?.last_name}</p>
                      <p className="text-xs text-muted-foreground">{record.diagnosis} · {record.created_at?.split('T')[0]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {record.report_images?.length > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs"><Image className="h-3 w-3" /> {record.report_images.length}</span>
                    )}
                    {isOpen ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 border-t space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-3">
                      <div><p className="font-medium mb-1">Diagnosis</p><p className="text-muted-foreground">{record.diagnosis}</p></div>
                      <div><p className="font-medium mb-1">Treatment</p><p className="text-muted-foreground">{record.treatment}</p></div>
                      {record.symptoms?.length > 0 && (
                        <div><p className="font-medium mb-1">Symptoms</p>
                          <div className="flex flex-wrap gap-1">{record.symptoms.map((s: string) => (
                            <span key={s} className="px-2 py-0.5 bg-muted rounded-full text-xs">{s}</span>
                          ))}</div></div>
                      )}
                      {record.notes && <div><p className="font-medium mb-1">Notes</p><p className="text-muted-foreground">{record.notes}</p></div>}
                    </div>
                    {record.report_images?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Report Photos</p>
                        <div className="flex flex-wrap gap-3">
                          {record.report_images.map((img: string, i: number) => (
                            <a key={i} href={`${BASE}${img}`} target="_blank" rel="noopener noreferrer">
                              <img src={`${BASE}${img}`} alt="" className="h-24 w-24 object-cover rounded-xl border shadow-sm hover:shadow-md transition-shadow" />
                            </a>
                          ))}
                        </div>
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
