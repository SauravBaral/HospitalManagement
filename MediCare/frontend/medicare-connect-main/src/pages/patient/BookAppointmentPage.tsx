import { useState, useEffect } from 'react';
import { Calendar, Clock, Stethoscope, CheckCircle, Building2, Search, ChevronRight, Star } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Doctor {
  id: number;
  user: { id: number; first_name: string; last_name: string; email: string };
  specialization: string;
  qualification: string;
  experience: number;
  consultation_fee: string;
  department_name: string;
}

interface Slot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  is_booked: boolean;
  doctor: number;
  doctor_name: string;
  doctor_specialization: string;
  doctor_fee: string;
}

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [allSlots, setAllSlots] = useState<Slot[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [reason, setReason] = useState('');
  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/doctors/`, { headers })
      .then(r => setDoctors(r.data.results || r.data))
      .catch(() => {});
    // Load all available slots upfront
    axios.get(`${API}/appointments/slots/?is_booked=false`, { headers })
      .then(r => setAllSlots(r.data.results || r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedDoctor) return;
    setSlotsLoading(true);
    axios.get(`${API}/appointments/slots/?doctor=${selectedDoctor.user.id}&is_booked=false`, { headers })
      .then(r => setSlots(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setSlotsLoading(false));
  }, [selectedDoctor]);

  const handleBook = async () => {
    if (!selectedSlot || !reason.trim()) return;
    setLoading(true); setError('');
    try {
      await axios.post(`${API}/appointments/`, { slot: selectedSlot.id, reason }, { headers });
      setBooked(true);
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setBooked(false); setStep(1); setSelectedDoctor(null);
    setSelectedSlot(null); setReason(''); setError(''); setSlots([]);
  };

  const filteredDoctors = doctors.filter(d =>
    !search || `${d.user.first_name} ${d.user.last_name} ${d.specialization} ${d.department_name}`.toLowerCase().includes(search.toLowerCase())
  );

  // Count available slots per doctor
  const slotCountByDoctor = allSlots.reduce((acc, s) => {
    acc[s.doctor] = (acc[s.doctor] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  // Group slots by date
  const slotsByDate = slots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, Slot[]>);

  if (booked) {
    return (
      <DashboardLayout title="Book Appointment" subtitle={`${user?.firstName} ${user?.lastName}`}>
        <div className="max-w-md mx-auto">
          <div className="medicare-card p-10 text-center">
            <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Appointment Booked!</h2>
            <p className="text-muted-foreground mb-1 font-medium">Dr. {selectedDoctor?.user.first_name} {selectedDoctor?.user.last_name}</p>
            <p className="text-muted-foreground text-sm mb-1">{selectedSlot?.date} · {selectedSlot?.start_time} — {selectedSlot?.end_time}</p>
            <p className="text-muted-foreground text-sm mb-5">Reason: {reason}</p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6 text-xs text-yellow-700">
              Your appointment is <strong>pending confirmation</strong> from the doctor. You'll be notified once confirmed.
            </div>
            <div className="flex gap-3">
              <button onClick={reset}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold hover:bg-gray-50">
                Book Another
              </button>
              <button onClick={() => window.location.href = '/patient/appointments'}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
                My Appointments
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Book Appointment" subtitle={`${user?.firstName} ${user?.lastName}`}>
      {/* Steps */}
      <div className="flex items-center gap-3 mb-8">
        {['Select Doctor', 'Choose Slot', 'Confirm'].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
              ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-sm hidden sm:block ${step === i + 1 ? 'font-semibold text-blue-600' : 'text-gray-400'}`}>{label}</span>
            {i < 2 && <div className={`h-0.5 w-10 ${step > i + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {/* STEP 1 — Select Doctor */}
      {step === 1 && (
        <div>
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, specialization or department..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="medicare-card p-12 text-center text-muted-foreground">
              <Stethoscope className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No doctors found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDoctors.map(doc => {
                const availableSlots = slotCountByDoctor[doc.user.id] || 0;
                return (
                  <button key={doc.id}
                    onClick={() => { setSelectedDoctor(doc); setStep(2); }}
                    className="medicare-card p-5 text-left hover:border-blue-400 hover:shadow-md transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center shrink-0">
                        <span className="text-white font-bold text-lg">{doc.user.first_name[0]}{doc.user.last_name[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900">Dr. {doc.user.first_name} {doc.user.last_name}</p>
                        <p className="text-sm text-blue-600 font-medium">{doc.specialization}</p>
                        <p className="text-xs text-gray-400">{doc.qualification}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                          {doc.department_name && (
                            <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{doc.department_name}</span>
                          )}
                          <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />{doc.experience} yrs</span>
                          <span className="font-semibold text-teal-700">Rs. {doc.consultation_fee}</span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${availableSlots > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {availableSlots > 0 ? `${availableSlots} slots` : 'No slots'}
                        </span>
                        <ChevronRight className="h-4 w-4 text-gray-400 mt-2 ml-auto group-hover:text-blue-600 transition-colors" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* STEP 2 — Choose Slot */}
      {step === 2 && selectedDoctor && (
        <div>
          {/* Doctor summary */}
          <div className="medicare-card p-4 mb-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center shrink-0">
              <span className="text-white font-bold">{selectedDoctor.user.first_name[0]}{selectedDoctor.user.last_name[0]}</span>
            </div>
            <div>
              <p className="font-bold text-gray-900">Dr. {selectedDoctor.user.first_name} {selectedDoctor.user.last_name}</p>
              <p className="text-sm text-blue-600">{selectedDoctor.specialization} · Rs. {selectedDoctor.consultation_fee}</p>
            </div>
          </div>

          {slotsLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
          ) : Object.keys(slotsByDate).length === 0 ? (
            <div className="medicare-card p-10 text-center text-muted-foreground">
              <Clock className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No available slots</p>
              <p className="text-xs mt-1">This doctor hasn't added any slots yet. Try another doctor.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(slotsByDate).sort(([a], [b]) => a.localeCompare(b)).map(([date, daySlots]) => (
                <div key={date}>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <p className="font-semibold text-gray-800">
                      {new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                    <span className="text-xs text-gray-400">({daySlots.length} slot{daySlots.length > 1 ? 's' : ''})</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
                    {daySlots.map(slot => (
                      <button key={slot.id}
                        onClick={() => { setSelectedSlot(slot); setStep(3); }}
                        className="p-3 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left group">
                        <Clock className="h-3.5 w-3.5 text-blue-500 mb-1" />
                        <p className="font-bold text-sm text-gray-800">{slot.start_time}</p>
                        <p className="text-xs text-gray-400">to {slot.end_time}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button onClick={() => { setStep(1); setSelectedDoctor(null); setSlots([]); }}
            className="mt-6 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
            ← Back to Doctors
          </button>
        </div>
      )}

      {/* STEP 3 — Confirm */}
      {step === 3 && selectedDoctor && selectedSlot && (
        <div className="max-w-lg space-y-5">
          <div className="medicare-card p-5">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-600" /> Appointment Summary
            </h3>
            <div className="space-y-3 text-sm">
              {[
                { label: 'Doctor',            value: `Dr. ${selectedDoctor.user.first_name} ${selectedDoctor.user.last_name}` },
                { label: 'Specialization',    value: selectedDoctor.specialization },
                { label: 'Date',              value: new Date(selectedSlot.date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) },
                { label: 'Time',              value: `${selectedSlot.start_time} — ${selectedSlot.end_time}` },
                { label: 'Consultation Fee',  value: `Rs. ${selectedDoctor.consultation_fee}` },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="text-gray-500">{r.label}</span>
                  <span className="font-semibold text-gray-800">{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Reason for Visit <span className="text-red-500">*</span>
            </label>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
              placeholder="Describe your symptoms or reason for the visit..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep(2)}
              className="px-5 py-2.5 border border-gray-300 rounded-xl text-sm hover:bg-gray-50">
              ← Back
            </button>
            <button onClick={handleBook} disabled={!reason.trim() || loading}
              className="flex-1 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold disabled:opacity-50 transition-colors">
              {loading ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
