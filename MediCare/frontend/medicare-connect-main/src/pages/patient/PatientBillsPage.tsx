import { useEffect, useState } from 'react';
import { CreditCard, CheckCircle, XCircle, ChevronDown, ChevronUp, RefreshCw, Star } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/sonner';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700',
};

export default function PatientBillsPage() {
  const { user } = useAuth();
  const [bills, setBills] = useState<any[]>([]);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [ratingBillId, setRatingBillId] = useState<number | null>(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [appointments, setAppointments] = useState<any[]>([]);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchBills = () => {
    axios.get(`${API}/bills/`, { headers }).then(r => setBills(r.data.results || r.data)).catch(() => {});
    axios.get(`${API}/appointments/`, { headers }).then(r => setAppointments(r.data.results || r.data)).catch(() => {});
  };

  useEffect(() => {
    fetchBills();
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const billId = params.get('bill_id');
    const esewaData = params.get('data');
    if (payment === 'success' && billId) {
      axios.post(`${API}/bills/${billId}/verify-payment/`, { data: esewaData || '' }, { headers })
        .then(() => { setMessage({ type: 'success', text: 'Payment successful!' }); fetchBills(); })
        .catch(() => setMessage({ type: 'error', text: 'Payment verification failed.' }));
      window.history.replaceState({}, '', '/patient/bills');
    } else if (payment === 'failed') {
      setMessage({ type: 'error', text: 'Payment failed or cancelled.' });
      window.history.replaceState({}, '', '/patient/bills');
    }
  }, []);

  const handleEsewaPay = async (billId: number) => {
    setPayingId(billId);
    try {
      const res = await axios.post(`${API}/bills/${billId}/esewa-initiate/`, {}, { headers });
      const d = res.data;
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = d.esewa_url;
      Object.entries(d).forEach(([k, v]) => {
        if (k === 'esewa_url') return;
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = k; input.value = String(v);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch {
      setMessage({ type: 'error', text: 'Failed to initiate payment.' });
      setPayingId(null);
    }
  };

  const handleVerifyPayment = async (billId: number) => {
    setVerifyingId(billId);
    try {
      await axios.post(`${API}/bills/${billId}/verify-payment/`, { data: '' }, { headers });
      setMessage({ type: 'success', text: 'Payment confirmed successfully!' });
      fetchBills();
    } catch {
      setMessage({ type: 'error', text: 'Verification failed.' });
    } finally { setVerifyingId(null); }
  };

  const handleRate = async (appointmentId: number) => {
    try {
      await axios.post(`${API}/appointments/${appointmentId}/rate/`, { rating: ratingValue, comment: ratingComment }, { headers });
      toast.success('Thank you for your rating!');
      setRatingBillId(null); setRatingValue(0); setRatingComment('');
      fetchBills();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to submit rating.');
    }
  };

  const pending = bills.filter(b => b.status === 'pending');
  const paid = bills.filter(b => b.status === 'paid');

  return (
    <DashboardLayout title="My Bills" subtitle={`${user?.firstName} ${user?.lastName}`}>
      {message && (
        <div className={cn('p-3 rounded-xl text-sm mb-4 flex items-center gap-2',
          message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700')}>
          {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {message.text}
          <button onClick={() => setMessage(null)} className="ml-auto text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Total</p><p className="text-2xl font-bold">{bills.length}</p></div>
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-bold text-yellow-600">{pending.length}</p></div>
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Paid</p><p className="text-2xl font-bold text-green-600">{paid.length}</p></div>
      </div>

      {bills.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <CreditCard className="h-10 w-10 mx-auto mb-2 opacity-30" /><p>No bills yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bills.map(bill => {
            const isExpanded = expandedId === bill.id;
            const hasEsewaInitiated = bill.payment_method?.startsWith('esewa:');
            return (
              <div key={bill.id} className="medicare-card overflow-hidden">
                <button onClick={() => setExpandedId(isExpanded ? null : bill.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={cn('p-2 rounded-lg', bill.status === 'paid' ? 'bg-green-100' : 'bg-yellow-100')}>
                      <CreditCard className={cn('h-4 w-4', bill.status === 'paid' ? 'text-green-700' : 'text-yellow-700')} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Bill #{bill.id}</p>
                      <p className="text-xs text-muted-foreground">{bill.created_at?.split('T')[0]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-sm">Rs. {Number(bill.total).toLocaleString()}</p>
                      <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium capitalize', statusStyles[bill.status])}>{bill.status}</span>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t space-y-3">
                    {bill.items?.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-3 mt-3">
                        {bill.items.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between text-sm py-1">
                            <span>{item.description} × {item.quantity}</span>
                            <span className="font-medium">Rs. {Number(item.total).toLocaleString()}</span>
                          </div>
                        ))}
                        <div className="border-t mt-2 pt-2 flex justify-between font-bold text-sm">
                          <span>Total</span><span>Rs. {Number(bill.total).toLocaleString()}</span>
                        </div>
                      </div>
                    )}

                    {bill.status === 'paid' && (
                      <div className="flex items-center gap-2 text-green-600 text-sm p-3 bg-green-50 rounded-xl">
                        <CheckCircle className="h-4 w-4" />
                        {bill.payment_method?.toLowerCase().startsWith('esewa') ? 'Paid through eSewa' :
                         bill.payment_method?.toLowerCase() === 'cash' ? 'Paid through Cash' :
                         bill.payment_method ? `Paid via ${bill.payment_method}` : 'Paid'}
                        {bill.paid_at && ` on ${bill.paid_at.split('T')[0]}`}
                      </div>
                    )}

                    {/* Rating section — only for paid bills */}
                    {bill.status === 'paid' && bill.appointment && (() => {
                      const apt = appointments.find((a: any) => a.id === bill.appointment);
                      if (!apt) return null;
                      if (apt.rating) return (
                        <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-xl text-sm">
                          <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={cn('h-4 w-4', s <= apt.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />)}</div>
                          <span className="text-gray-600">{apt.rating_comment || 'Rated'}</span>
                        </div>
                      );
                      if (ratingBillId === bill.id) return (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl space-y-2">
                          <p className="text-xs font-semibold text-yellow-700 uppercase">Rate your experience</p>
                          <div className="flex gap-1">{[1,2,3,4,5].map(s => (
                            <button key={s} onClick={() => setRatingValue(s)}>
                              <Star className={cn('h-7 w-7 transition-colors', s <= ratingValue ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 hover:text-yellow-400')} />
                            </button>
                          ))}</div>
                          <textarea rows={2} value={ratingComment} onChange={e => setRatingComment(e.target.value)}
                            placeholder="Write a comment (optional)..."
                            className="w-full px-3 py-2 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-yellow-400" />
                          <div className="flex gap-2">
                            <button onClick={() => handleRate(apt.id)} disabled={ratingValue === 0}
                              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50">Submit</button>
                            <button onClick={() => { setRatingBillId(null); setRatingValue(0); setRatingComment(''); }}
                              className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
                          </div>
                        </div>
                      );
                      return (
                        <button onClick={() => setRatingBillId(bill.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 rounded-xl text-sm text-yellow-700 font-medium transition-colors">
                          <Star className="h-4 w-4" /> Rate Doctor
                        </button>
                      );
                    })()}

                    {bill.status === 'pending' && (
                      <div className="space-y-2 mt-2">
                        <button onClick={() => handleEsewaPay(bill.id)} disabled={payingId === bill.id}
                          className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60">
                          {payingId === bill.id ? 'Redirecting to eSewa...' : '💳 Pay with eSewa'}
                        </button>

                        {/* Show verify button if eSewa was initiated (for when redirect fails in dev) */}
                        {hasEsewaInitiated && (
                          <button onClick={() => handleVerifyPayment(bill.id)} disabled={verifyingId === bill.id}
                            className="w-full flex items-center justify-center gap-2 px-5 py-2.5 border-2 border-green-300 text-green-700 rounded-xl text-sm font-medium hover:bg-green-50 disabled:opacity-60">
                            <RefreshCw className={cn('h-4 w-4', verifyingId === bill.id && 'animate-spin')} />
                            {verifyingId === bill.id ? 'Verifying...' : 'I already paid — Confirm Payment'}
                          </button>
                        )}

                        <p className="text-xs text-muted-foreground text-center">
                          After paying on eSewa, click "Confirm Payment" if you're not redirected back automatically.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
