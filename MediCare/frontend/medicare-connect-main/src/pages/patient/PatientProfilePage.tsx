import { useState, useEffect, useRef } from 'react';
import { Camera, CheckCircle, Edit2, Save, X } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function PatientProfilePage() {
  const { user } = useAuth();
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    date_of_birth: '', gender: '', blood_group: '', address: '', emergency_contact: '',
  });

  useEffect(() => {
    // Load user + patient profile
    axios.get(`${API}/auth/user/`, { headers }).then(r => {
      setForm(f => ({ ...f, first_name: r.data.first_name, last_name: r.data.last_name, email: r.data.email, phone: r.data.phone || '' }));
      if (r.data.avatar) setAvatarPreview(r.data.avatar);
    }).catch(() => {});

    axios.get(`${API}/patients/`, { headers }).then(r => {
      const profiles = r.data.results || r.data;
      const mine = profiles.find((p: any) => p.user?.id === user?.id || profiles[0]);
      if (mine) {
        setForm(f => ({
          ...f,
          date_of_birth: mine.date_of_birth || '',
          gender: mine.gender || '',
          blood_group: mine.blood_group || '',
          address: mine.address || '',
          emergency_contact: mine.emergency_contact || '',
        }));
      }
    }).catch(() => {});
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      // Update user fields
      await axios.patch(`${API}/auth/user/`, {
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
      }, { headers });

      // Upload avatar if changed
      if (avatarFile) {
        const fd = new FormData();
        fd.append('avatar', avatarFile);
        await axios.patch(`${API}/auth/user/`, fd, {
          headers: { ...headers, 'Content-Type': 'multipart/form-data' },
        });
      }

      setMsg('Profile updated successfully.');
      setEditing(false);
    } catch {
      setMsg('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`;

  const fields = [
    { label: 'First Name', key: 'first_name', type: 'text' },
    { label: 'Last Name', key: 'last_name', type: 'text' },
    { label: 'Email', key: 'email', type: 'email', readOnly: true },
    { label: 'Phone', key: 'phone', type: 'text' },
    { label: 'Date of Birth', key: 'date_of_birth', type: 'date' },
    { label: 'Address', key: 'address', type: 'text' },
    { label: 'Emergency Contact', key: 'emergency_contact', type: 'text' },
  ];

  const selectFields = [
    { label: 'Gender', key: 'gender', options: ['Male', 'Female', 'Other'] },
    { label: 'Blood Group', key: 'blood_group', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  ];

  return (
    <DashboardLayout title="My Profile" subtitle={`${user?.firstName} ${user?.lastName}`}>
      <div className="max-w-2xl">
        <form onSubmit={handleSave}>
          {/* Profile Card */}
          <div className="medicare-card p-6 mb-6">
            <div className="flex items-start justify-between mb-6">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Personal Information</h3>
              {!editing ? (
                <button type="button" onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors">
                  <Edit2 className="h-4 w-4" /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditing(false)}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                    <X className="h-4 w-4" /> Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                    <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div className="flex items-center gap-5 mb-6">
              <div className="relative">
                <div className="h-20 w-20 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" className="h-full w-full object-cover" />
                    : <span className="text-white font-bold text-2xl">{initials}</span>
                  }
                </div>
                {editing && (
                  <button type="button" onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 h-7 w-7 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-md">
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <div>
                <p className="font-bold text-lg text-gray-800 dark:text-gray-100">{user?.firstName} {user?.lastName}</p>
                <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
                {editing && <p className="text-xs text-blue-500 mt-1">Click camera icon to change photo</p>}
              </div>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{f.label}</label>
                  {editing && !f.readOnly ? (
                    <input type={f.type} value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  ) : (
                    <p className="text-sm text-gray-800 dark:text-gray-200 py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      {(form as any)[f.key] || <span className="text-gray-400">—</span>}
                    </p>
                  )}
                </div>
              ))}

              {selectFields.map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{f.label}</label>
                  {editing ? (
                    <select value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select...</option>
                      {f.options.map(o => <option key={o} value={o.toLowerCase()}>{o}</option>)}
                    </select>
                  ) : (
                    <p className="text-sm text-gray-800 dark:text-gray-200 py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded-lg capitalize">
                      {(form as any)[f.key] || <span className="text-gray-400">—</span>}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {msg && (
              <div className={`mt-4 flex items-center gap-2 text-sm ${msg.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                <CheckCircle className="h-4 w-4" /> {msg}
              </div>
            )}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
