import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { OptimisticButton } from '@/components/ui/optimistic-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Heart, CreditCard, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import { createDonation } from '@/services/firestoreService';
import { Donation } from '@/types/database';

interface DonationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const DonationModal = ({ open, onOpenChange }: DonationModalProps) => {
  const [amount, setAmount] = useState('');
  const [donationType, setDonationType] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [savedDonationAmount, setSavedDonationAmount] = useState('');
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const [mtnPaymentReference, setMtnPaymentReference] = useState('');
  const [receiptLink, setReceiptLink] = useState('');

  const resetForm = () => {
    setAmount('');
    setDonationType('');
    setDonorName('');
    setDonorEmail('');
    setDonorPhone('');
    setPaymentMethod('');
    setPaymentReference('');
    setMessage('');
    setIsAnonymous(false);
    setSavedDonationAmount('');
    setReceiptLink('');
    setCheckoutUrl('');
    setMtnPaymentReference('');
  };

  const predefinedAmounts = [25000, 50000, 100000, 250000]; // RWF amounts

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!/^\d+$/.test(amount) || Number(amount) < 1000) {
      toast.error('Please enter a valid donation amount (minimum 1,000 RWF)');
      return;
    }

    if (!donationType) {
      toast.error('Please select a donation type');
      return;
    }

    if (!isAnonymous && (!donorName || !donorEmail)) {
      toast.error('Please provide your name and email, or choose to donate anonymously');
      return;
    }

    if (donorEmail) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(donorEmail.trim().toLowerCase())) {
        toast.error('Please provide a valid email address');
        return;
      }
    }

    if (paymentMethod === 'mtn_momo' && !/^07\d{8}$/.test(donorPhone.trim()) && !/^2507\d{8}$/.test(donorPhone.trim())) {
      toast.error('Enter a valid Rwanda MTN number, for example 0780000000.');
      return;
    }

    setIsProcessing(true);

    try {
      const donationBase: Omit<Donation, 'id' | 'created_at' | 'updated_at'> = {
        donor_name: isAnonymous ? 'Anonymous donor' : donorName.trim(),
        donor_email: isAnonymous ? undefined : donorEmail.trim().toLowerCase(),
        donor_phone: donorPhone.trim() || undefined,
        amount: Number(amount),
        currency: 'RWF',
        donation_type: donationType as Donation['donation_type'],
        payment_method: paymentMethod || undefined,
        payment_provider:
          paymentMethod === 'flutterwave'
            ? 'flutterwave'
            : paymentMethod === 'bank_transfer'
              ? 'bank_transfer'
              : paymentMethod === 'cash'
                ? 'cash'
                : paymentMethod === 'mtn_momo'
                  ? 'mtn_momo'
                : paymentMethod
                  ? 'other'
                  : undefined,
        payment_status: 'pending',
        payment_reference: paymentReference.trim() || undefined,
        message: message.trim() || undefined,
        is_anonymous: isAnonymous,
      };

      const saved = await createDonation({
        ...donationBase,
        receipt_url: receiptLink.trim() || undefined,
      });

      if (paymentMethod === 'flutterwave') {
        const response = await fetch('/api/donations-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: Number(amount),
            currency: 'RWF',
            email: isAnonymous ? undefined : donorEmail.trim().toLowerCase(),
            name: isAnonymous ? 'Anonymous donor' : donorName.trim(),
            donationId: saved.id,
            donationType,
          }),
        });

        if (!response.ok) {
          throw new Error('Could not start payment');
        }

        const result = await response.json();
        const link = result?.data?.link;
        if (!link) {
          throw new Error('Payment link missing');
        }

        setCheckoutUrl(link);
        window.location.href = link;
      } else if (paymentMethod === 'mtn_momo') {
        const normalizedPhone = donorPhone.trim().startsWith('250') ? donorPhone.trim() : `250${donorPhone.trim().slice(1)}`;
        const response = await fetch('/api/mtn-momo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ donationId: saved.id, payerPhone: normalizedPhone }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result?.error || 'Could not start MTN MoMo payment');
        setSavedDonationAmount(amount);
        setMtnPaymentReference(result.paymentReference || '');
        setIsSuccess(true);
        toast.success('MTN MoMo request sent. Approve it on your phone; confirmation is still pending.');
      } else {
        setSavedDonationAmount(amount);
        setIsSuccess(true);
        toast.success('Your donation has been recorded. Please complete payment using the reference provided.');
        setTimeout(() => {
          setIsSuccess(false);
          resetForm();
          onOpenChange(false);
        }, 3000);
      }

      setIsProcessing(false);
    } catch (error) {
      console.error('Failed to submit donation:', error);
      setIsProcessing(false);
      toast.error('We could not record your donation right now. Please try again.');
    }
  };

  if (isSuccess) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
            <p className="text-gray-600 mb-4">
              Your donation request of {parseFloat(savedDonationAmount || amount).toLocaleString()} RWF has been recorded.
            </p>
            {mtnPaymentReference ? (
              <p className="text-sm text-amber-700 mb-4">
                MTN MoMo status: <strong>PENDING</strong>. Approve the request on your phone. Reference: {mtnPaymentReference}
              </p>
            ) : null}
            <p className="text-sm text-gray-500">
              Our finance team can now review and confirm it in the NSS system.
            </p>
            {checkoutUrl ? (
              <p className="mt-3 text-sm text-gray-500 flex items-center justify-center gap-2">
                <LinkIcon className="h-4 w-4" /> If you were not redirected,{' '}
                <a className="text-orange-600 underline" href={checkoutUrl}>open your payment link</a>.
              </p>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Support Our STEM Future</span>
          </DialogTitle>
          <DialogDescription>
            Your contribution helps fund laboratories, equipment, scholarships, and future-ready learning for Nyagatare Secondary School students.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleDonate} className="space-y-6">
          {/* Donation Amount */}
          <div>
            <Label htmlFor="amount">Donation Amount (RWF) *</Label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {predefinedAmounts.map((preAmount) => (
                <Button
                  key={preAmount}
                  type="button"
                  variant={amount === preAmount.toString() ? "default" : "outline"}
                  onClick={() => setAmount(preAmount.toString())}
                  className="text-sm"
                >
                  {preAmount.toLocaleString()} RWF
                </Button>
              ))}
            </div>
            <Input
              id="amount"
              name="amount"
              type="number"
              autoComplete="off"
              placeholder="Enter custom amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1000"
              step="1"
              className="focus:ring-2 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">Minimum donation: 1,000 RWF</p>
          </div>

          {/* Donation Type */}
          <div>
            <Label htmlFor="donationType">Donation Purpose *</Label>
            <Select value={donationType} onValueChange={setDonationType}>
              <SelectTrigger id="donationType" className="focus:ring-2 focus:ring-orange-500">
                <SelectValue placeholder="Select donation purpose" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General Support</SelectItem>
                <SelectItem value="scholarship">Student Scholarships</SelectItem>
                <SelectItem value="equipment">Laboratory Equipment</SelectItem>
                <SelectItem value="infrastructure">Infrastructure Development</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Anonymous Option */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="anonymous"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
            />
            <Label htmlFor="anonymous" className="text-sm">
              I prefer to donate anonymously
            </Label>
          </div>

          {/* Donor Information */}
          {!isAnonymous && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="donorName">Full Name *</Label>
                <Input
                  id="donorName"
                  name="donorName"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <Label htmlFor="donorEmail">Email Address *</Label>
                <Input
                  id="donorEmail"
                  name="donorEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="donorPhone">Phone Number</Label>
              <Input
                id="donorPhone"
                name="donorPhone"
                autoComplete="tel"
                placeholder="Enter your phone number"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                className="focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger id="paymentMethod" className="focus:ring-2 focus:ring-orange-500">
                  <SelectValue placeholder="Choose a method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="flutterwave">Mobile Money / Card (Flutterwave)</SelectItem>
                  <SelectItem value="mtn_momo">MTN MoMo</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer (enter reference)</SelectItem>
                  <SelectItem value="cash">Cash / Pledge</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {paymentMethod === 'mtn_momo' ? (
            <p className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
              After submitting, approve the MTN MoMo request on your Rwanda MTN phone. Your donation remains pending until MTN confirms payment.
            </p>
          ) : null}

          <div>
            <Label htmlFor="paymentReference">Payment Reference</Label>
            <Input
              id="paymentReference"
              name="paymentReference"
              autoComplete="off"
              placeholder="Transaction code, receipt number, or pledge reference"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              className="focus:ring-2 focus:ring-orange-500"
            />
          </div>

          {paymentMethod === 'bank_transfer' ? (
            <div>
              <Label htmlFor="receiptLink">Receipt Link (optional)</Label>
              <Input
                id="receiptLink"
                name="receiptLink"
                autoComplete="url"
                placeholder="Paste a bank receipt link, Google Drive link, or shared document URL"
                value={receiptLink}
                onChange={(e) => setReceiptLink(e.target.value)}
                className="focus:ring-2 focus:ring-orange-500"
              />
              <p className="text-xs text-gray-500 mt-1">If you already paid by bank transfer, paste a shareable receipt link to speed up confirmation.</p>
            </div>
          ) : null}

          {/* Message */}
          <div>
            <Label htmlFor="message">Message (Optional)</Label>
            <Textarea
              id="message"
              name="donationMessage"
              autoComplete="off"
              placeholder="Leave a message of support..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="focus:ring-2 focus:ring-orange-500"
              rows={3}
            />
          </div>

          {/* Submit Button */}
          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <OptimisticButton
              type="submit"
              className="flex-1 bg-orange-500 hover:bg-orange-600 focus:ring-2 focus:ring-orange-300"
              pending={isProcessing}
              pendingLabel="Preparing donation…"
            >
              <><CreditCard className="mr-2 h-4 w-4" />Donate Now</>
            </OptimisticButton>
          </div>
        </form>

        <div className="text-xs text-gray-500 text-center mt-4">
          <p>Your donation record is saved securely and reviewed through the NSS finance workflow.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
