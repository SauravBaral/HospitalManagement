import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/layout/Logo';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function ForcePasswordChangePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('access_token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirm) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 8) { setError('Min 8 characters.'); return; }
    setLoading(true);
    try {
      await axios.post(`${API}/auth/force-password-change/`,
        { new_password: newPassword, new_password_confirm: confirm },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Update local user to remove must_change_password flag
      const saved = localStorage.getItem('user');
      if (saved) {
        const u = JSON.parse(saved);
        u.mustChangePassword = false;
        localStorage.setItem('user', JSON.stringify(u));
      }
      navigate(`/${user?.role || 'patient'}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to change password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100 shadow-sm">
        <div className="container mx-auto flex h-16 items-center px-6"><Logo size="lg" /></div>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-8">
          <div className="text-center mb-6">
            <ShieldCheck className="h-14 w-14 text-orange-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-gray-800">Change Your Password</h2>
            <p className="text-sm text-gray-500 mt-1">
              This is your first login. Please set a new password to continue.
            </p>
          </div>
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input type={show ? 'text' : 'password'} value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)" required
                className="w-full px-4 py-3 pr-11 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
              <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-3.5 text-gray-400">
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
              placeholder="Confirm new password" required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white rounded-xl font-semibold disabled:opacity-60">
              {loading ? 'Updating...' : 'Set New Password & Continue'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
