import { useState } from 'react';
import { FileText, Download, Calendar, Users, ClipboardList } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const reports = [
  { type: 'appointments', label: 'Appointment Report', desc: 'All appointments with patient, doctor, date, and status.', icon: Calendar, color: 'bg-blue-100 text-blue-700' },
  { type: 'users', label: 'User Report', desc: 'All users grouped by role with contact info and status.', icon: Users, color: 'bg-teal-100 text-teal-700' },
  { type: 'leaves', label: 'Leave Report', desc: 'All leave requests with staff name, dates, and approval status.', icon: ClipboardList, color: 'bg-orange-100 text-orange-700' },
];

export default function ReportsPage() {
  const [downloading, setDownloading] = useState('');

  const handleDownload = async (type: string) => {
    setDownloading(type);
    const token = localStorage.getItem('access_token');
    try {
      const res = await axios.get(`${API}/auth/reports/?type=${type}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `medicare_${type}_report.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download report. Make sure reportlab is installed on the backend.');
    } finally {
      setDownloading('');
    }
  };

  return (
    <DashboardLayout title="Reports" subtitle="Download PDF reports">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map(r => (
          <div key={r.type} className="medicare-card p-6">
            <div className={`inline-flex p-3 rounded-xl ${r.color} mb-4`}>
              <r.icon className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">{r.label}</h3>
            <p className="text-sm text-muted-foreground mb-4">{r.desc}</p>
            <button onClick={() => handleDownload(r.type)} disabled={downloading === r.type}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60 transition-colors">
              {downloading === r.type ? (
                <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg> Generating...</>
              ) : (
                <><Download className="h-4 w-4" /> Download PDF</>
              )}
            </button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
