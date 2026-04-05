import { useEffect, useState } from 'react';
import { FileText, Image, ChevronDown, ChevronUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:8000';

export default function PatientHistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/medical-records/`, { headers }).then(r => setRecords(r.data.results || r.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout title="Medical History" subtitle={`${user?.firstName} ${user?.lastName}`}>
      <div className="medicare-card p-4 flex items-center gap-3 mb-6 w-fit">
        <div className="p-2 rounded-lg bg-blue-100"><FileText className="h-5 w-5 text-blue-700" /></div>
        <div><p className="text-xs text-muted-foreground">Total Records</p><p className="text-2xl font-bold">{records.length}</p></div>
      </div>

      {records.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No medical records yet.</p>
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
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4 text-blue-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{record.diagnosis}</p>
                      <p className="text-xs text-muted-foreground">
                        Dr. {record.doctor_detail?.first_name} {record.doctor_detail?.last_name} · {record.created_at?.split('T')[0]}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {record.report_images?.length > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs">
                        <Image className="h-3 w-3" /> {record.report_images.length}
                      </span>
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
                          ))}</div>
                        </div>
                      )}
                      {record.notes && <div><p className="font-medium mb-1">Notes</p><p className="text-muted-foreground">{record.notes}</p></div>}
                    </div>
                    {record.report_images?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Report Photos</p>
                        <div className="flex flex-wrap gap-3">
                          {record.report_images.map((img: string, i: number) => (
                            <a key={i} href={`${BASE}${img}`} target="_blank" rel="noopener noreferrer">
                              <img src={`${BASE}${img}`} alt={`Report ${i + 1}`}
                                className="h-24 w-24 object-cover rounded-xl border shadow-sm hover:shadow-md transition-shadow" />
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
