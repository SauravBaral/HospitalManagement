import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Eye, EyeOff, ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function RegisterPage() {
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    username: '', password: '', password_confirm: '', role: 'patient',
  });
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await axios.post(`${API}/auth/register/`, form);
      setStep('otp');
    } catch (err: any) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Registration failed.');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await axios.post(`${API}/auth/verify-otp/`, { email: form.email, otp });
      navigate('/login', { state: { registered: true } });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  const handleResendOTP = async () => {
    setError('');
    try {
      await axios.post(`${API}/auth/resend-otp/`, { email: form.email, purpose: 'register' });
      setError(''); alert('New OTP sent to your email.');
    } catch { setError('Failed to resend OTP.'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100 shadow-sm">
        <div className="container mx-auto flex h-16 items-center px-6"><Logo size="lg" /></div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">

          {/* OTP Verification Step */}
          {step === 'otp' && (
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-10 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-blue-100 mb-4">
                <ShieldCheck className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">Verify Your Email</h2>
              <p className="text-gray-500 mb-1">We sent a 6-digit OTP to</p>
              <p className="font-semibold text-blue-600 mb-6">{form.email}</p>

              <form onSubmit={handleVerifyOTP} className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}
                <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP" maxLength={6} required
                  className="w-full text-center text-2xl tracking-[0.5em] font-bold px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none" />
                <button type="submit" disabled={loading || otp.length !== 6}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold disabled:opacity-60">
                  {loading ? 'Verifying...' : 'Verify & Activate'}
                </button>
              </form>

              <p className="text-sm text-gray-400 mt-4">
                Didn't receive it?{' '}
                <button onClick={handleResendOTP} className="text-blue-600 font-semibold hover:underline">Resend OTP</button>
              </p>
            </div>
          )}

          {/* Registration Form */}
          {step === 'form' && (
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-teal-600 px-8 py-6 text-white text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-white/20 mb-3">
                <Heart className="h-6 w-6 text-white fill-white" />
              </div>
              <h1 className="text-xl font-bold">Patient Registration</h1>
              <p className="text-blue-100 text-sm mt-1">Create your patient account</p>
            </div>

            <form onSubmit={handleRegister} className="p-8 space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">First Name</label>
                  <input type="text" required value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Ram"
                    className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Last Name</label>
                  <input type="text" required value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Sharma"
                    className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Email Address</label>
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="ram@example.com"
                  className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Username</label>
                  <input type="text" required value={form.username} onChange={e => set('username', e.target.value)} placeholder="ramsharma"
                    className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Phone</label>
                  <input type="text" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+977-98XXXXXXXX"
                    className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} required value={form.password} onChange={e => set('password', e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3 py-2.5 pr-10 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
                  <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-2.5 text-gray-400">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Confirm Password</label>
                <input type="password" required value={form.password_confirm} onChange={e => set('password_confirm', e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:outline-none text-sm" />
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white py-3 rounded-xl font-semibold shadow-lg transition-all disabled:opacity-60">
                {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight className="h-5 w-5" /></>}
              </button>

              <div className="text-center pt-2 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Already have an account?{' '}
                  <Link to="/login" className="text-blue-600 font-semibold hover:underline">Sign in</Link>
                </p>
              </div>
            </form>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}
