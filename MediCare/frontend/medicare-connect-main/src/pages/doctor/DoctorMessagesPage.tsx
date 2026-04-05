import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function DoctorMessagesPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API}/auth/notifications/`, { headers })
      .then(r => setNotifications(r.data.results || r.data)).catch(() => {});
  }, []);

  const markRead = async (id: number) => {
    try {
      await axios.patch(`${API}/auth/notifications/${id}/mark-read/`, {}, { headers });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  return (
    <DashboardLayout title="Messages" subtitle={`Dr. ${user?.firstName} ${user?.lastName}`}>
      {notifications.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No messages</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
              className={`medicare-card p-4 flex items-start gap-4 cursor-pointer ${!n.is_read ? 'border-l-4 border-primary' : ''}`}>
              <div className="p-2 rounded-full bg-primary/10 shrink-0">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <p className="font-medium">{n.title}</p>
                  {!n.is_read && <span className="text-xs bg-primary text-white px-2 py-0.5 rounded-full">New</span>}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-2">{new Date(n.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
