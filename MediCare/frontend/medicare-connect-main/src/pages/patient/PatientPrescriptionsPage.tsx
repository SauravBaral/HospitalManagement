import { useEffect, useState } from 'react';
import { Pill, ChevronDown, ChevronUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function PatientPrescriptionsPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/prescriptions/`, { headers }).then(r => setPrescriptions(r.data.results || r.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="My Prescriptions" subtitle={`${user?.firstName} ${user?.lastName}`}>
      <div className="medicare-card p-4 flex items-center gap-3 mb-6 w-fit">
        <div className="p-2 rounded-lg bg-green-100"><Pill className="h-5 w-5 text-green-700" /></div>
        <div><p className="text-xs text-muted-foreground">Total Prescriptions</p><p className="text-2xl font-bold">{prescriptions.length}</p></div>
      </div>

      {prescriptions.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <Pill className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No prescriptions yet.</p>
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
                      <Pill className="h-4 w-4 text-green-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">
                        Dr. {rx.doctor_detail?.first_name} {rx.doctor_detail?.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {rx.created_at?.split('T')[0]} · Valid until: {rx.valid_until}
                      </p>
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
                    {(rx.medications || []).length > 0 && (
                      <div className="space-y-2 mt-3">
                        {rx.medications.map((med: any, i: number) => (
                          <div key={i} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg text-sm">
                            <Pill className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <p className="font-medium">{med.name} — {med.dosage}</p>
                              <p className="text-muted-foreground">{med.frequency} · {med.duration}</p>
                            </div>
                          </div>
                        ))}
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
