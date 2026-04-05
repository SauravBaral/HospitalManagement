import { useEffect, useState } from 'react';
import { Users, Phone, Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function DoctorPatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    // Get unique patients from doctor's appointments
    axios.get(`${API}/appointments/`, { headers }).then(r => {
      const apts = r.data.results || r.data;
      const seen = new Map<number, any>();
      apts.forEach((a: any) => {
        if (a.patient_detail && !seen.has(a.patient_detail.id)) {
          seen.set(a.patient_detail.id, { ...a.patient_detail, lastVisit: a.date, lastReason: a.reason });
        }
      });
      setPatients(Array.from(seen.values()));
    }).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="My Patients" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      <div className="medicare-card p-4 flex items-center gap-3 mb-6 w-fit">
        <div className="p-2 rounded-lg bg-teal-100"><Users className="h-5 w-5 text-teal-700" /></div>
        <div><p className="text-xs text-muted-foreground">Total Patients</p><p className="text-2xl font-bold">{patients.length}</p></div>
      </div>

      {patients.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No patients yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patients.map(p => (
            <div key={p.id} className="medicare-card p-5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-primary font-bold">{p.first_name?.[0]}{p.last_name?.[0]}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{p.first_name} {p.last_name}</p>
                  <p className="text-sm text-muted-foreground">{p.email}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                    {p.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{p.phone}</span>}
                  </div>
                  {p.lastVisit && <p className="text-xs text-muted-foreground mt-2">Last visit: {p.lastVisit} — {p.lastReason}</p>}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs shrink-0 ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {p.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
