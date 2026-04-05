import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Calendar, Pill, CreditCard, Info, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  appointment: { icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
  prescription: { icon: Pill, color: 'text-green-600', bg: 'bg-green-100' },
  bill: { icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-100' },
  system: { icon: Info, color: 'text-gray-600', bg: 'bg-gray-100' },
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchNotifications = () => {
    axios.get(`${API}/auth/notifications/`, { headers })
      .then(r => setNotifications(r.data.results || r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markAllRead = async () => {
    await axios.post(`${API}/auth/notifications/mark-all-read/`, {}, { headers });
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: number) => {
    await axios.patch(`${API}/auth/notifications/${id}/mark-read/`, {}, { headers });
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const deleteNotif = async (id: number) => {
    await axios.delete(`${API}/auth/notifications/${id}/`, { headers });
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const displayed = filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications;
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <DashboardLayout title="Notifications" subtitle={`${user?.firstName} ${user?.lastName}`}>
      {/* Top bar — Mark all read */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
            All ({notifications.length})
          </button>
          <button onClick={() => setFilter('unread')}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === 'unread' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
            Unread ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <button onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-colors">
            <CheckCheck className="h-4 w-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin h-7 w-7 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      ) : displayed.length === 0 ? (
        <div className="medicare-card p-14 text-center text-muted-foreground">
          <Bell className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No {filter === 'unread' ? 'unread ' : ''}notifications</p>
          <p className="text-xs mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map(n => {
            const cfg = typeConfig[n.type] || typeConfig.system;
            const Icon = cfg.icon;
            return (
              <div
                key={n.id}
                onClick={() => !n.is_read && markRead(n.id)}
                className={cn(
                  'medicare-card p-4 flex items-start gap-4 cursor-pointer transition-all',
                  !n.is_read ? 'border-l-4 border-blue-500 bg-blue-50/30' : 'opacity-80'
                )}
              >
                <div className={`p-2.5 rounded-xl ${cfg.bg} shrink-0`}>
                  <Icon className={`h-4 w-4 ${cfg.color}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('font-semibold text-sm', !n.is_read ? 'text-gray-900' : 'text-gray-600')}>
                      {n.title}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      {!n.is_read && (
                        <span className="h-2 w-2 rounded-full bg-blue-600" />
                      )}
                      <button
                        onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                        className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {new Date(n.created_at).toLocaleString('en-GB', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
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
