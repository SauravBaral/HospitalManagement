import { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, ChevronLeft, ChevronRight, X, Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

interface Slot { id: number; date: string; start_time: string; end_time: string; is_booked: boolean; }

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function DoctorSlotsPage() {
  const { user } = useAuth();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [form, setForm] = useState({ date: '', start_time: '', end_time: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchSlots(); }, []);
  const fetchSlots = async () => {
    try { const res = await axios.get(`${API}/appointments/slots/`, { headers }); setSlots(res.data.results || res.data); } catch {}
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await axios.post(`${API}/appointments/slots/`, form, { headers });
      setForm({ date: selectedDate || '', start_time: '', end_time: '' }); setShowForm(false); fetchSlots();
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed to create slot.');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: number) => {
    try { await axios.delete(`${API}/appointments/slots/${id}/`, { headers }); setSlots(prev => prev.filter(s => s.id !== id)); } catch {}
  };

  const openAddForm = (dateStr?: string) => { setForm({ date: dateStr || '', start_time: '', end_time: '' }); setError(''); setShowForm(true); };

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const todayStr = today.toISOString().split('T')[0];

  const prevMonth = () => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); };
  const nextMonth = () => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); };
  const dateStr = (day: number) => `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const slotsForDate = (d: string) => slots.filter(s => s.date === d);
  const selectedSlots = selectedDate ? slotsForDate(selectedDate) : [];

  return (
    <DashboardLayout title="Manage Slots" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-100"><Calendar className="h-5 w-5 text-blue-700" /></div>
          <div><p className="text-xs text-muted-foreground">Total Slots</p><p className="text-xl font-bold">{slots.length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-green-100"><Clock className="h-5 w-5 text-green-700" /></div>
          <div><p className="text-xs text-muted-foreground">Available</p><p className="text-xl font-bold text-green-600">{slots.filter(s => !s.is_booked && s.date >= todayStr).length}</p></div>
        </div>
        <div className="medicare-card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-100"><Clock className="h-5 w-5 text-red-700" /></div>
          <div><p className="text-xs text-muted-foreground">Booked</p><p className="text-xl font-bold text-red-500">{slots.filter(s => s.is_booked).length}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 medicare-card p-6">
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-muted transition-colors"><ChevronLeft className="h-5 w-5" /></button>
            <h2 className="font-bold text-lg">{MONTHS[calMonth]} {calYear}</h2>
            <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-muted transition-colors"><ChevronRight className="h-5 w-5" /></button>
          </div>

          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => <div key={d} className="text-center text-xs font-bold text-muted-foreground py-2 uppercase tracking-wider">{d}</div>)}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const ds = dateStr(day);
              const daySlots = slotsForDate(ds);
              const isToday = ds === todayStr;
              const isPast = ds < todayStr;
              const isSelected = ds === selectedDate;
              const available = daySlots.filter(s => !s.is_booked).length;
              const booked = daySlots.filter(s => s.is_booked).length;

              return (
                <button key={day} onClick={() => !isPast && setSelectedDate(isSelected ? null : ds)} disabled={isPast}
                  className={cn(
                    'relative min-h-[72px] p-2 rounded-xl border-2 text-left transition-all',
                    isSelected ? 'border-blue-500 bg-blue-50 shadow-md' :
                    isPast ? 'border-transparent bg-gray-50 opacity-40 cursor-not-allowed' :
                    isToday ? 'border-blue-300 bg-blue-50/50 hover:shadow-sm' :
                    'border-transparent hover:border-gray-200 hover:bg-gray-50 cursor-pointer'
                  )}>
                  <span className={cn('text-sm font-bold block', isToday ? 'text-blue-600' : isPast ? 'text-gray-400' : 'text-gray-800')}>{day}</span>
                  {daySlots.length > 0 && (
                    <div className="mt-1 space-y-0.5">
                      {available > 0 && <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500" /><span className="text-[10px] text-green-600 font-medium">{available} free</span></div>}
                      {booked > 0 && <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400" /><span className="text-[10px] text-red-500 font-medium">{booked} booked</span></div>}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-5 mt-5 pt-4 border-t text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Available</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400" /> Booked</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded border-2 border-blue-400" /> Today</span>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          <button onClick={() => openAddForm(selectedDate || todayStr)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white rounded-xl font-semibold text-sm shadow-lg transition-all">
            <Plus className="h-4 w-4" /> Add New Slot
          </button>

          {showForm && (
            <div className="medicare-card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">New Slot</h3>
                <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-gray-400" /></button>
              </div>
              <form onSubmit={handleAdd} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Date *</label>
                  <input type="date" required min={todayStr} value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Start *</label>
                    <input type="time" required value={form.start_time}
                      onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                      className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">End *</label>
                    <input type="time" required value={form.end_time}
                      onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                      className="w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                {error && <p className="text-red-600 text-xs">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
                  {loading ? 'Adding...' : 'Save Slot'}
                </button>
              </form>
            </div>
          )}

          {selectedDate ? (
            <div className="medicare-card p-5">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h3>
              {selectedSlots.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p>No slots for this day.</p>
                  <button onClick={() => openAddForm(selectedDate)} className="mt-2 text-blue-600 hover:underline text-xs font-medium">+ Add a slot</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedSlots.map(slot => (
                    <div key={slot.id} className={cn(
                      'flex items-center justify-between p-3.5 rounded-xl border-2',
                      slot.is_booked ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                    )}>
                      <div>
                        <p className="text-sm font-bold">{slot.start_time.slice(0, 5)} — {slot.end_time.slice(0, 5)}</p>
                        <span className={cn('text-xs font-semibold', slot.is_booked ? 'text-red-600' : 'text-green-600')}>
                          {slot.is_booked ? '● Booked' : '● Available'}
                        </span>
                      </div>
                      {!slot.is_booked && (
                        <button onClick={() => handleDelete(slot.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="medicare-card p-8 text-center text-muted-foreground text-sm">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p>Select a date on the calendar to view or manage slots.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
