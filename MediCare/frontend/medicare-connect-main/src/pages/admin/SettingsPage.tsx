import { useState } from 'react';
import { Lock, Sun, Moon, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const [pw, setPw] = useState({ old_password: '', new_password: '', new_password_confirm: '' });
  const [otp, setOtp] = useState('');
  const [pwStep, setPwStep] = useState<'enter' | 'otp'>('enter');
  const [showPw, setShowPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault(); setPwMsg(''); setPwError('');
    if (pwStep === 'enter') {
      if (pw.new_password !== pw.new_password_confirm) { setPwError('Passwords do not match.'); return; }
      if (pw.new_password.length < 8) { setPwError('Min 8 characters.'); return; }
      setPwLoading(true);
      try {
        await axios.post(`${API}/auth/change-password/`, { step: 'request_otp', old_password: pw.old_password }, { headers });
        setPwStep('otp'); setPwMsg('OTP sent to your email.');
      } catch (err: any) { setPwError(err.response?.data?.detail || 'Current password is incorrect.'); }
      finally { setPwLoading(false); }
    } else {
      if (!otp || otp.length !== 6) { setPwError('Enter 6-digit OTP.'); return; }
      setPwLoading(true);
      try {
        await axios.post(`${API}/auth/change-password/`, { step: 'verify_and_change', otp, new_password: pw.new_password }, { headers });
        setPwMsg('Password changed!'); setPw({ old_password: '', new_password: '', new_password_confirm: '' }); setOtp(''); setPwStep('enter');
      } catch (err: any) { setPwError(err.response?.data?.detail || 'Failed.'); }
      finally { setPwLoading(false); }
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="">
      <div className="max-w-2xl space-y-6">
        {/* Change Password */}
        <div className="medicare-card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Lock className="h-4 w-4 text-orange-600" /> Change Password
          </h3>
          <form onSubmit={changePassword} className="space-y-4">
            {pwStep === 'enter' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">Current Password</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} required value={pw.old_password} onChange={e => setPw(p => ({ ...p, old_password: e.target.value }))}
                      className="w-full px-3 py-2 pr-10 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-2.5 text-gray-400">
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">New Password</label>
                  <input type="password" required value={pw.new_password} onChange={e => setPw(p => ({ ...p, new_password: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">Confirm New Password</label>
                  <input type="password" required value={pw.new_password_confirm} onChange={e => setPw(p => ({ ...p, new_password_confirm: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </>
            )}
            {pwStep === 'otp' && (
              <>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">OTP sent to your email.</div>
                <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit OTP" maxLength={6} required
                  className="w-full text-center text-2xl tracking-[0.5em] font-bold px-4 py-3 border rounded-lg bg-white dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </>
            )}
            {pwError && <p className="text-red-600 text-sm">{pwError}</p>}
            {pwMsg && <div className="flex items-center gap-2 text-green-600 text-sm"><CheckCircle className="h-4 w-4" />{pwMsg}</div>}
            <div className="flex gap-3">
              <button type="submit" disabled={pwLoading}
                className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60">
                {pwLoading ? 'Processing...' : pwStep === 'enter' ? 'Send OTP' : 'Verify & Change'}
              </button>
              {pwStep === 'otp' && (
                <button type="button" onClick={() => { setPwStep('enter'); setOtp(''); setPwError(''); setPwMsg(''); }}
                  className="px-5 py-2 border rounded-lg text-sm hover:bg-gray-50">Back</button>
              )}
            </div>
          </form>
        </div>

        {/* Appearance */}
        <div className="medicare-card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            {theme === 'dark' ? <Moon className="h-4 w-4 text-purple-600" /> : <Sun className="h-4 w-4 text-purple-600" />} Appearance
          </h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-700 dark:text-gray-300">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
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
