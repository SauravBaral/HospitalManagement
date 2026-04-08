import { useState, useEffect } from 'react';
import { Calendar, Clock, Search, Plus, X } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/sonner';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800', completed: 'bg-blue-100 text-blue-800',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showBooking, setShowBooking] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [bookForm, setBookForm] = useState({ patient: '', slot: '', reason: '' });
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/appointments/`, { headers }).then(r => setAppointments(r.data.results || r.data)),
      axios.get(`${API}/auth/users/?role=patient`, { headers }).then(r => setPatients(r.data)),
      axios.get(`${API}/doctors/`, { headers }).then(r => setDoctors(r.data.results || r.data)),
    ]).catch(() => {}).finally(() => setPageLoading(false));
  }, []);

  useEffect(() => {
    if (selectedDoctor) {
      axios.get(`${API}/appointments/slots/?doctor=${selectedDoctor}&is_booked=false`, { headers })
        .then(r => setSlots(r.data.results || r.data)).catch(() => {});
    } else { setSlots([]); }
  }, [selectedDoctor]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${API}/appointments/`, {
        patient: bookForm.patient, slot: bookForm.slot, reason: bookForm.reason,
      }, { headers });
      toast.success('Appointment booked successfully!');
      setShowBooking(false); setBookForm({ patient: '', slot: '', reason: '' }); setSelectedDoctor('');
      const res = await axios.get(`${API}/appointments/`, { headers });
      setAppointments(res.data.results || res.data);
    } catch (err: any) {
      toast.error(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Failed to book.');
    } finally { setLoading(false); }
  };

  const filtered = appointments.filter(a => {
    const matchSearch = !search || `${a.patient_detail?.first_name} ${a.patient_detail?.last_name} ${a.doctor_detail?.first_name}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (pageLoading) return (
    <DashboardLayout title="Appointments" subtitle="">
      <div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Appointments" subtitle="">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize',
                statusFilter === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground')}>
              {s} ({s === 'all' ? appointments.length : appointments.filter(a => a.status === s).length})
            </button>
          ))}
        </div>
        <button onClick={() => setShowBooking(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
          <Plus className="h-4 w-4" /> Book Appointment
        </button>
      </div>

      {/* Book on behalf form */}
      {showBooking && (
        <div className="medicare-card p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Book Appointment for Patient</h3>
            <button onClick={() => setShowBooking(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          <form onSubmit={handleBook} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Patient *</label>
                <select required value={bookForm.patient} onChange={e => setBookForm(f => ({ ...f, patient: e.target.value }))}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select patient...</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} — {p.email} {p.phone ? `(${p.phone})` : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Doctor *</label>
                <select required value={selectedDoctor} onChange={e => { setSelectedDoctor(e.target.value); setBookForm(f => ({ ...f, slot: '' })); }}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select doctor...</option>
                  {doctors.map(d => <option key={d.user?.id} value={d.user?.id}>Dr. {d.user?.first_name} {d.user?.last_name} — {d.specialization}</option>)}
                </select>
              </div>
            </div>
            {selectedDoctor && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Available Slot *</label>
                {slots.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">No available slots for this doctor.</p>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {slots.map(s => (
                      <button key={s.id} type="button" onClick={() => setBookForm(f => ({ ...f, slot: String(s.id) }))}
                        className={cn('p-2 rounded-lg border text-xs text-center transition-all',
                          bookForm.slot === String(s.id) ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-300')}>
                        <p className="font-semibold">{s.date}</p>
                        <p>{s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Reason *</label>
              <textarea required rows={2} value={bookForm.reason} onChange={e => setBookForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Reason for visit..."
                className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>
            <button type="submit" disabled={loading || !bookForm.slot}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading ? 'Booking...' : 'Book Appointment'}
            </button>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Calendar className="h-10 w-10 mx-auto mb-2 opacity-30" /><p>No appointments found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(apt => (
            <div key={apt.id} className="medicare-card p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{apt.patient_detail?.first_name} {apt.patient_detail?.last_name}</p>
                <p className="text-xs text-muted-foreground">Dr. {apt.doctor_detail?.first_name} {apt.doctor_detail?.last_name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{apt.date}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.time_slot}</span>
                </div>
              </div>
              <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', statusStyles[apt.status])}>{apt.status}</span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
