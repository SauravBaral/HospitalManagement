import { useEffect, useState } from 'react';
import { MessageSquare, Bell, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Notification types mapped to icons/colors
const typeStyles: Record<string, { color: string; bg: string }> = {
  appointment: { color: 'text-blue-600', bg: 'bg-blue-100' },
  prescription: { color: 'text-green-600', bg: 'bg-green-100' },
  bill: { color: 'text-orange-600', bg: 'bg-orange-100' },
  general: { color: 'text-gray-600', bg: 'bg-gray-100' },
};

export default function PatientMessagesPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    // Try to fetch notifications; fall back to appointment status updates
    axios.get(`${API}/appointments/`, { headers })
      .then(r => {
        const apts = r.data.results || r.data;
        // Generate notification-style messages from appointments
        const msgs = apts.map((a: any) => ({
          id: a.id,
          title: `Appointment ${a.status}`,
          message: `Your appointment with Dr. ${a.doctor_detail?.first_name} ${a.doctor_detail?.last_name} on ${a.date} is ${a.status}.`,
          type: 'appointment',
          isRead: a.status === 'completed' || a.status === 'cancelled',
          createdAt: a.updated_at || a.created_at,
        }));
        setNotifications(msgs);
      })
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <DashboardLayout title="Messages & Notifications" subtitle={`${user?.firstName} ${user?.lastName}`}>
      {unreadCount > 0 && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700 flex items-center gap-2">
          <Bell className="h-4 w-4" />
          You have {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No messages or notifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => {
            const style = typeStyles[n.type] || typeStyles.general;
            return (
              <div key={n.id} className={`medicare-card p-4 flex items-start gap-4 ${!n.isRead ? 'border-l-4 border-blue-500' : ''}`}>
                <div className={`p-2 rounded-full ${style.bg} shrink-0`}>
                  {n.isRead
                    ? <CheckCircle className={`h-4 w-4 ${style.color}`} />
                    : <Bell className={`h-4 w-4 ${style.color}`} />}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <p className="font-medium text-sm">{n.title}</p>
                    {!n.isRead && (
                      <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">New</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(n.createdAt).toLocaleString('en-GB')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
