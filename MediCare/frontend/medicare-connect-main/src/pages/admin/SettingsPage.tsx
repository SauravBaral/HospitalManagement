import { useState, useEffect } from 'react';
import { User, Lock, Sun, Moon, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  // Profile form
  const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '', phone: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form
  const [pw, setPw] = useState({ old_password: '', new_password: '', new_password_confirm: '' });
  const [otp, setOtp] = useState('');
  const [pwStep, setPwStep] = useState<'enter' | 'otp'>('enter');
  const [showPw, setShowPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.firstName || '',
        last_name: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true); setProfileMsg('');
    try {
      await axios.patch(`${API}/auth/user/`, profile, { headers });
      updateUser({ firstName: profile.first_name, lastName: profile.last_name, email: profile.email, phone: profile.phone });
      setProfileMsg('Profile updated successfully.');
    } catch {
      setProfileMsg('Failed to update profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(''); setPwError('');

    if (pwStep === 'enter') {
      // Step 1: verify old password and send OTP
      if (pw.new_password !== pw.new_password_confirm) {
        setPwError('New passwords do not match.');
        return;
      }
      if (pw.new_password.length < 8) {
        setPwError('New password must be at least 8 characters.');
        return;
      }
      setPwLoading(true);
      try {
        await axios.post(`${API}/auth/change-password/`, { step: 'request_otp', old_password: pw.old_password }, { headers });
        setPwStep('otp');
        setPwMsg('OTP sent to your email. Enter it below.');
      } catch (err: any) {
        setPwError(err.response?.data?.detail || 'Current password is incorrect.');
      } finally { setPwLoading(false); }
    } else {
      // Step 2: verify OTP and change password
      if (!otp || otp.length !== 6) {
        setPwError('Enter the 6-digit OTP.');
        return;
      }
      setPwLoading(true);
      try {
        await axios.post(`${API}/auth/change-password/`, {
          step: 'verify_and_change', otp, new_password: pw.new_password,
        }, { headers });
        setPwMsg('Password changed successfully!');
        setPw({ old_password: '', new_password: '', new_password_confirm: '' });
        setOtp('');
        setPwStep('enter');
      } catch (err: any) {
        setPwError(err.response?.data?.detail || 'Failed to change password.');
      } finally { setPwLoading(false); }
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Manage your profile and preferences">
      <div className="max-w-2xl space-y-6">

        {/* Profile */}
        <div className="medicare-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900">
              <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">Profile Information</h3>
          </div>

          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative group">
              {user?.avatar ? (
                <img src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:8000${user.avatar}`}
                  alt="Avatar" className="h-16 w-16 rounded-full object-cover border-2 border-gray-200" />
              ) : (
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-xl">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <span className="text-white text-xs font-medium">Change</span>
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const fd = new FormData();
                  fd.append('avatar', file);
                  try {
                    const res = await axios.patch(`${API}/auth/user/`, fd, {
                      headers: { ...headers, 'Content-Type': 'multipart/form-data' },
                    });
                    updateUser({ avatar: res.data.avatar });
                    setProfileMsg('Profile photo updated successfully!');
                  } catch { setProfileMsg('Failed to upload photo.'); }
                }} />
              </label>
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-100">{user?.firstName} {user?.lastName}</p>
              <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">First Name</label>
                <input value={profile.first_name} onChange={e => setProfile(p => ({ ...p, first_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Last Name</label>
                <input value={profile.last_name} onChange={e => setProfile(p => ({ ...p, last_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Email</label>
              <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Phone</label>
              <input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {profileMsg && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle className="h-4 w-4" /> {profileMsg}
              </div>
            )}
            <button type="submit" disabled={profileLoading}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
              {profileLoading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="medicare-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-900">
              <Lock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">Change Password</h3>
          </div>
          <form onSubmit={changePassword} className="space-y-4">
            {pwStep === 'enter' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Current Password</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} required value={pw.old_password} onChange={e => setPw(p => ({ ...p, old_password: e.target.value }))}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-2.5 text-gray-400">
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">New Password</label>
                  <input type="password" required value={pw.new_password} onChange={e => setPw(p => ({ ...p, new_password: e.target.value }))}
                    placeholder="Min 8 characters"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Confirm New Password</label>
                  <input type="password" required value={pw.new_password_confirm} onChange={e => setPw(p => ({ ...p, new_password_confirm: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </>
            )}

            {pwStep === 'otp' && (
              <>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                  OTP sent to your email. Enter it below to confirm the password change.
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-1">Enter OTP</label>
                  <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit OTP" maxLength={6} required
                    className="w-full text-center text-2xl tracking-[0.5em] font-bold px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </>
            )}

            {pwError && <p className="text-red-600 text-sm">{pwError}</p>}
            {pwMsg && <div className="flex items-center gap-2 text-green-600 text-sm"><CheckCircle className="h-4 w-4" />{pwMsg}</div>}

            <div className="flex gap-3">
              <button type="submit" disabled={pwLoading}
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                {pwLoading ? 'Processing...' : pwStep === 'enter' ? 'Send OTP' : 'Verify & Change Password'}
              </button>
              {pwStep === 'otp' && (
                <button type="button" onClick={() => { setPwStep('enter'); setOtp(''); setPwError(''); setPwMsg(''); }}
                  className="px-5 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
                  Back
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Appearance */}
        <div className="medicare-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900">
              {theme === 'dark' ? <Moon className="h-5 w-5 text-purple-600 dark:text-purple-400" /> : <Sun className="h-5 w-5 text-purple-600" />}
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">Appearance</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              </p>
            </div>
            <button onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
