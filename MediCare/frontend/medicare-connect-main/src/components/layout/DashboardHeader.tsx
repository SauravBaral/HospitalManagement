import { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, Settings, Moon, Sun, ChevronDown, CheckCheck, Trash2, Calendar, Pill, CreditCard, Info, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  appointment: { icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
  prescription: { icon: Pill, color: 'text-green-600', bg: 'bg-green-100' },
  bill: { icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-100' },
  leave: { icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-100' },
  system: { icon: Info, color: 'text-gray-600', bg: 'bg-gray-100' },
};

interface DashboardHeaderProps { title: string; subtitle?: string; onMenuClick?: () => void; }

export function DashboardHeader({ title, subtitle, onMenuClick }: DashboardHeaderProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const profileRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (token) {
      axios.get(`${API}/auth/notifications/`, { headers })
        .then(r => setNotifications(r.data.results || r.data)).catch(() => {});
    }
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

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

  const profilePath = `/${user?.role}/profile`;
  const settingsPath = `/${user?.role}/settings`;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 backdrop-blur px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-accent">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search..." className="w-56 pl-10 bg-secondary border-0" />
          </div>

          {/* Notification Bell */}
          <button onClick={() => setNotifOpen(o => !o)}
            className="relative p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Profile dropdown */}
          <div className="relative" ref={profileRef}>
            <button onClick={() => setProfileOpen(o => !o)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-accent transition-colors">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 overflow-hidden">
                {user?.avatar ? (
                  <img src={String(user.avatar).startsWith('http') ? String(user.avatar) : `http://localhost:8000${user.avatar}`}
                    alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-blue-700 font-bold text-xs">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-foreground leading-tight">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden md:block" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-popover border border-border rounded-xl py-1 z-50">
                <div className="px-4 py-3 border-b border-border">
                  <p className="font-semibold text-sm">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs rounded-full capitalize font-medium">{user?.role}</span>
                </div>
                <Link to={profilePath} onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-accent transition-colors">
                  <User className="h-4 w-4 text-muted-foreground" /> My Profile
                </Link>
                <button onClick={() => { toggleTheme(); setProfileOpen(false); }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-accent transition-colors">
                  {theme === 'dark' ? <Sun className="h-4 w-4 text-muted-foreground" /> : <Moon className="h-4 w-4 text-muted-foreground" />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
                <Link to={settingsPath} onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-accent transition-colors">
                  <Settings className="h-4 w-4 text-muted-foreground" /> Settings
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Notification Slide Panel — right side, 1/4 screen */}
      {notifOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
          <div className="fixed top-16 right-4 lg:right-8 w-full max-w-sm max-h-[65vh] bg-background border border-border rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden">
            {/* Panel Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div>
                <h2 className="font-semibold text-lg">Notifications</h2>
                <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
                <button onClick={() => setNotifOpen(false)} className="p-1.5 hover:bg-accent rounded-lg">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {notifications.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Bell className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No notifications</p>
                </div>
              ) : notifications.map(n => {
                const cfg = typeConfig[n.type] || typeConfig.system;
                const Icon = cfg.icon;
                return (
                  <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                    className={cn('p-3 rounded-xl cursor-pointer transition-all',
                      !n.is_read ? 'bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800' : 'bg-muted/50 hover:bg-muted')}>
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${cfg.bg} shrink-0`}>
                        <Icon className={`h-3.5 w-3.5 ${cfg.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <p className={cn('text-sm font-medium', !n.is_read ? 'text-foreground' : 'text-muted-foreground')}>{n.title}</p>
                          <button onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                            className="p-1 text-gray-300 hover:text-red-500 shrink-0"><Trash2 className="h-3 w-3" /></button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {new Date(n.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
