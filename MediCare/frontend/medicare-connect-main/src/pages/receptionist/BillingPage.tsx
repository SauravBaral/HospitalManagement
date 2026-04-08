import { useState, useEffect } from 'react';
import { CreditCard, Search, ChevronDown, ChevronUp, CheckCircle, Clock, Banknote, Undo2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700',
};

function getPaymentLabel(method: string | undefined) {
  if (!method) return '';
  const lower = method.toLowerCase();
  if (lower.startsWith('esewa')) return 'Paid through eSewa';
  if (lower === 'cash') return 'Paid through Cash';
  return `Paid via ${method}`;
}

export default function BillingPage() {
  const [bills, setBills] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loadingAction, setLoadingAction] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const token = localStorage.getItem('access_token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchBills = () => {
    axios.get(`${API}/bills/`, { headers }).then(r => setBills(r.data.results || r.data)).catch(() => {});
  };

  useEffect(() => { fetchBills(); }, []);

  const handleMarkPaid = async (billId: number, paymentMethod: string) => {
    setLoadingAction(billId);
    try {
      await axios.post(`${API}/bills/${billId}/mark-paid/`, { payment_method: paymentMethod }, { headers });
      setMessage({ type: 'success', text: `Bill #${billId} marked as paid (${paymentMethod}).` });
      fetchBills();
    } catch {
      setMessage({ type: 'error', text: 'Failed to update bill.' });
    } finally { setLoadingAction(null); }
  };

  const handleMarkUnpaid = async (billId: number) => {
    setLoadingAction(billId);
    try {
      await axios.post(`${API}/bills/${billId}/mark-unpaid/`, {}, { headers });
      setMessage({ type: 'success', text: `Bill #${billId} reverted to pending.` });
      fetchBills();
    } catch {
      setMessage({ type: 'error', text: 'Failed to update bill.' });
    } finally { setLoadingAction(null); }
  };

  const filtered = bills.filter(b => {
    const matchSearch = !search || `${b.patient_detail?.first_name} ${b.patient_detail?.last_name}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = bills.filter(b => b.status === 'paid').reduce((s, b) => s + Number(b.total), 0);

  return (
    <DashboardLayout title="Billing" subtitle="Manage all transactions">
      {message && (
        <div className={cn('p-3 rounded-xl text-sm mb-4 flex items-center gap-2',
          message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700')}>
          {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
          {message.text}
          <button onClick={() => setMessage(null)} className="ml-auto text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Total Bills</p><p className="text-2xl font-bold">{bills.length}</p></div>
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-bold text-yellow-600">{bills.filter(b => b.status === 'pending').length}</p></div>
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Paid</p><p className="text-2xl font-bold text-green-600">{bills.filter(b => b.status === 'paid').length}</p></div>
        <div className="medicare-card p-4"><p className="text-xs text-muted-foreground">Revenue</p><p className="text-2xl font-bold text-blue-600">Rs. {totalRevenue.toLocaleString()}</p></div>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input placeholder="Search by patient name..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {['all', 'pending', 'paid', 'cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={cn('px-4 py-2 rounded-lg text-sm font-medium capitalize',
              statusFilter === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground')}>
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="medicare-card p-12 text-center text-muted-foreground">
          <CreditCard className="h-10 w-10 mx-auto mb-2 opacity-30" /><p>No bills found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(bill => {
            const isExpanded = expandedId === bill.id;
            const payLabel = getPaymentLabel(bill.payment_method);
            const txnId = bill.payment_method?.includes(':') ? bill.payment_method.split(':')[1] : '';
            return (
              <div key={bill.id} className="medicare-card overflow-hidden">
                <button onClick={() => setExpandedId(isExpanded ? null : bill.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={cn('p-2 rounded-lg', bill.status === 'paid' ? 'bg-green-100' : 'bg-yellow-100')}>
                      {bill.status === 'paid' ? <CheckCircle className="h-4 w-4 text-green-700" /> : <Clock className="h-4 w-4 text-yellow-700" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Bill #{bill.id}</p>
                      <p className="text-xs text-muted-foreground">
                        {bill.patient_detail?.first_name} {bill.patient_detail?.last_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-sm">Rs. {Number(bill.total).toLocaleString()}</p>
                      <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium capitalize', statusStyles[bill.status])}>
                        {bill.status}
                      </span>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t space-y-3">
                    <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Patient</p>
                        <p className="font-medium">{bill.patient_detail?.first_name} {bill.patient_detail?.last_name}</p>
                        <p className="text-xs text-muted-foreground">{bill.patient_detail?.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Date</p>
                        <p className="font-medium">{bill.created_at?.split('T')[0]}</p>
                      </div>
                    </div>

                    {bill.items?.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Items</p>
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

                    {/* Payment info for paid bills */}
                    {bill.status === 'paid' && (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                        <p className="text-xs font-semibold text-green-700 uppercase mb-2">Payment Details</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="text-gray-500">Status:</span> <span className="font-medium text-green-700">{payLabel}</span></div>
                          <div><span className="text-gray-500">Paid on:</span> <span className="font-medium">{bill.paid_at?.split('T')[0]}</span></div>
                          {txnId && <div className="col-span-2"><span className="text-gray-500">Transaction ID:</span> <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{txnId}</span></div>}
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    {bill.status === 'pending' && (
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => handleMarkPaid(bill.id, 'Cash')}
                          disabled={loadingAction === bill.id}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60 transition-colors">
                          <Banknote className="h-4 w-4" />
                          {loadingAction === bill.id ? 'Updating...' : 'Mark Paid (Cash)'}
                        </button>
                      </div>
                    )}

                    {bill.status === 'paid' && (
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => handleMarkUnpaid(bill.id)}
                          disabled={loadingAction === bill.id}
                          className="flex items-center gap-2 px-4 py-2 border-2 border-yellow-300 text-yellow-700 rounded-xl text-sm font-medium hover:bg-yellow-50 disabled:opacity-60 transition-colors">
                          <Undo2 className="h-4 w-4" />
                          {loadingAction === bill.id ? 'Updating...' : 'Revert to Pending'}
                        </button>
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
