import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowLeft, ShieldCheck, CheckCircle } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'email' | 'otp' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await axios.post(`${API}/auth/forgot-password/`, { email });
      setStep('otp');
    } catch { setError('Failed to send OTP.'); }
    finally { setLoading(false); }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await axios.post(`${API}/auth/forgot-password/verify/`, {
        email, otp, new_password: newPassword,
      });
      setStep('done');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reset password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100 shadow-sm">
        <div className="container mx-auto flex h-16 items-center px-6"><Logo size="lg" /></div>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8">

            {step === 'done' && (
              <div className="text-center">
                <CheckCircle className="h-14 w-14 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-800 mb-2">Password Reset!</h2>
                <p className="text-gray-500 mb-6">Your password has been changed successfully.</p>
                <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold">
                  Sign In Now
                </Link>
              </div>
            )}

            {step === 'email' && (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-blue-100 mb-4">
                    <Heart className="h-7 w-7 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">Forgot Password</h2>
                  <p className="text-sm text-gray-500 mt-1">Enter your email to receive a reset OTP</p>
                </div>
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                  <button type="submit" disabled={loading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold disabled:opacity-60">
                    {loading ? 'Sending...' : 'Send OTP'}
                  </button>
                </form>
                <div className="text-center mt-4">
                  <Link to="/login" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-blue-600">
                    <ArrowLeft className="h-4 w-4" /> Back to Login
                  </Link>
                </div>
              </>
            )}

            {step === 'otp' && (
              <>
                <div className="text-center mb-6">
                  <ShieldCheck className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                  <h2 className="text-xl font-bold text-gray-800">Reset Password</h2>
                  <p className="text-sm text-gray-500 mt-1">Enter the OTP sent to <span className="font-semibold text-blue-600">{email}</span></p>
                </div>
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-4">{error}</div>}
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit OTP" maxLength={6} required
                    className="w-full text-center text-2xl tracking-[0.5em] font-bold px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
                  <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                    placeholder="New password (min 8 chars)" required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                  <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password" required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                  <button type="submit" disabled={loading || otp.length !== 6}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold disabled:opacity-60">
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </form>
              </>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
