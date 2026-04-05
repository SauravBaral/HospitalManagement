import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const uid = searchParams.get('uid');
    const token = searchParams.get('token');
    if (!uid || !token) {
      setStatus('error');
      setMessage('Invalid verification link.');
      return;
    }
    axios.get(`${API}/auth/verify-email/?uid=${uid}&token=${token}`)
      .then(r => { setStatus('success'); setMessage(r.data.detail); })
      .catch(e => { setStatus('error'); setMessage(e.response?.data?.detail || 'Verification failed.'); });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col">
      <header className="bg-white/80 border-b border-blue-100 shadow-sm">
        <div className="container mx-auto flex h-16 items-center px-6">
          <Logo size="lg" />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-10 text-center max-w-md w-full">
          {status === 'loading' && (
            <>
              <Loader className="h-14 w-14 text-blue-500 mx-auto mb-4 animate-spin" />
              <h2 className="text-xl font-bold text-gray-800">Verifying your email...</h2>
            </>
          )}
          {status === 'success' && (
            <>
              <CheckCircle className="h-14 w-14 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Email Verified!</h2>
              <p className="text-gray-500 mb-6">{message}</p>
              <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors">
                Sign In Now
              </Link>
            </>
          )}
          {status === 'error' && (
            <>
              <XCircle className="h-14 w-14 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Verification Failed</h2>
              <p className="text-gray-500 mb-6">{message}</p>
              <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors">
                Register Again
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
