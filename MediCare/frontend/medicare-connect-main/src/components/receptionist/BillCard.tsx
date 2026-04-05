import { useState } from 'react';
import { Calendar, User, DollarSign, Receipt } from 'lucide-react';
import { Bill } from '@/types';
import { mockPatients } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface BillCardProps {
  bill: Bill;
  onUpdateStatus: (billId: string, status: 'paid' | 'cancelled', paymentMethod?: string) => void;
}

export function BillCard({ bill, onUpdateStatus }: BillCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  
  const patient = mockPatients.find(p => p.id === bill.patientId);

  const statusStyles = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const handleMarkAsPaid = () => {
    onUpdateStatus(bill.id, 'paid', paymentMethod);
    setShowPayment(false);
  };

  return (
    <>
      <div className="medicare-card p-4 hover:border-primary/30 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-foreground">Bill #{bill.id}</p>
                <span className={cn('status-badge', statusStyles[bill.status])}>
                  {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                </span>
              </div>
              {patient && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {patient.firstName} {patient.lastName}
                </p>
              )}
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(bill.createdAt).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">NPR {bill.total.toLocaleString()}</p>
            {bill.status === 'paid' && bill.paidAt && (
              <p className="text-xs text-muted-foreground">
                Paid on {new Date(bill.paidAt).toLocaleDateString()}
              </p>
            )}
            {bill.paymentMethod && (
              <p className="text-xs text-muted-foreground">via {bill.paymentMethod}</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowDetails(true)}
          >
            View Details
          </Button>
          
          {bill.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => setShowPayment(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Mark as Paid
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onUpdateStatus(bill.id, 'cancelled')}
                className="text-red-600 hover:text-red-700"
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Bill Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bill Details - #{bill.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Patient</p>
                <p className="font-medium">{patient?.firstName} {patient?.lastName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-medium">{new Date(bill.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium">Description</th>
                    <th className="text-center p-3 text-sm font-medium">Qty</th>
                    <th className="text-right p-3 text-sm font-medium">Unit Price</th>
                    <th className="text-right p-3 text-sm font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.items.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="p-3">{item.description}</td>
                      <td className="p-3 text-center">{item.quantity}</td>
                      <td className="p-3 text-right">NPR {item.unitPrice.toLocaleString()}</td>
                      <td className="p-3 text-right">NPR {item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>NPR {bill.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (13%)</span>
                <span>NPR {bill.tax.toLocaleString()}</span>
              </div>
              {bill.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>- NPR {bill.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span>NPR {bill.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Amount to Pay</p>
              <p className="text-3xl font-bold text-primary">NPR {bill.total.toLocaleString()}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Payment Method</label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Card">Card</SelectItem>
                  <SelectItem value="Mobile Payment">Mobile Payment</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Insurance">Insurance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowPayment(false)}>
                Cancel
              </Button>
              <Button onClick={handleMarkAsPaid} className="bg-green-600 hover:bg-green-700">
                Confirm Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
