import { useState, useEffect } from 'react';
import { CheckCircle, Camera } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '', phone: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/auth/user/`, { headers }).then(r => {
      const d = r.data;
      setProfile({ first_name: d.first_name || '', last_name: d.last_name || '', email: d.email || '', phone: d.phone || '' });
      const av = d.avatar ? (d.avatar.startsWith('http') ? d.avatar : `http://localhost:8000${d.avatar}`) : undefined;
      updateUser({ firstName: d.first_name, lastName: d.last_name, email: d.email, phone: d.phone, avatar: av });
    }).catch(() => {
      if (user) setProfile({ first_name: user.firstName || '', last_name: user.lastName || '', email: user.email || '', phone: user.phone || '' });
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await axios.patch(`${API}/auth/user/`, profile, { headers });
      updateUser({ firstName: profile.first_name, lastName: profile.last_name, email: profile.email, phone: profile.phone });
      setMsg('Profile updated successfully.');
    } catch { setMsg('Failed to update.'); }
    finally { setLoading(false); }
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await axios.patch(`${API}/auth/user/`, fd, { headers: { ...headers, 'Content-Type': 'multipart/form-data' } });
      const url = res.data.avatar?.startsWith('http') ? res.data.avatar : `http://localhost:8000${res.data.avatar}`;
      updateUser({ avatar: url });
      setMsg('Photo updated!');
    } catch { setMsg('Failed to upload.'); }
  };

  return (
    <DashboardLayout title="My Profile" subtitle="">
      <div className="max-w-2xl">
        <div className="medicare-card p-6">
          {/* Avatar + Info */}
          <div className="flex items-center gap-5 mb-6 pb-6 border-b">
            <div className="relative group">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="h-20 w-20 rounded-full object-cover border-2 border-gray-200" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-700 font-bold text-2xl">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <Camera className="h-5 w-5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
              </label>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {profile.first_name || user?.firstName} {profile.last_name || user?.lastName}
              </p>
              <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
              <p className="text-sm text-muted-foreground">{profile.email || user?.email}</p>
              {(profile.phone || user?.phone) && <p className="text-sm text-muted-foreground">{profile.phone || user?.phone}</p>}
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">First Name</label>
                <input value={profile.first_name} onChange={e => setProfile(p => ({ ...p, first_name: e.target.value }))}
                  className="w-full px-3 py-2.5 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">Last Name</label>
                <input value={profile.last_name} onChange={e => setProfile(p => ({ ...p, last_name: e.target.value }))}
                  className="w-full px-3 py-2.5 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">Email</label>
              <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                className="w-full px-3 py-2.5 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">Phone</label>
              <input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                className="w-full px-3 py-2.5 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {msg && <div className="flex items-center gap-2 text-green-600 text-sm"><CheckCircle className="h-4 w-4" />{msg}</div>}
            <button type="submit" disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
