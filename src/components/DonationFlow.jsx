'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Heart,
  Loader2,
  Lock,
  QrCode,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  XCircle,
  Zap,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  DIRECT_UPI_DETAILS,
  DONATION_CATEGORIES,
  PRESET_DONATION_AMOUNTS,
} from '@/constants/site';
import { formatINR } from '@/lib/format';

const STEPS = [
  'Category',
  'Amount',
  'Donor Details',
  'Summary',
  'Payment',
];

export default function DonationFlow({ campaigns = [], settings = {} }) {
  const flowRef = useRef(null);

  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(
    DONATION_CATEGORIES[0].title
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');

  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [includePanBilling, setIncludePanBilling] = useState(false);
  const [panNumber, setPanNumber] = useState('');
  const [billingAddress, setBillingAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentResult, setPaymentResult] = useState(null); // { status: 'success' | 'pending_upi' | 'failed' | 'cancelled', ... }

  const [razorpayReady, setRazorpayReady] = useState(false);
  const [qrTab, setQrTab] = useState('standee'); // 'standee' | 'dynamic'
  const [upiCopied, setUpiCopied] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [submittingUpi, setSubmittingUpi] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => r.json())
      .then((j) => {
        if (active) setRazorpayReady(Boolean(j?.razorpayConfigured));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeCampaigns = campaigns.filter((c) => c.status === 'active');
  const selectedCampaign = activeCampaigns.find(
    (c) => c.id === selectedCampaignId
  );

  const scrollToFlow = () => {
    flowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategoryCard = (cat) => {
    setSelectedCategory(cat.title);
    setSelectedCampaignId('');
    setAmount(cat.suggestedAmount);
    setCustomAmount('');
    setPaymentResult(null);
    setErrorMsg('');
    setStep(2);
    scrollToFlow();
  };

  const handleSelectCampaign = (campaign) => {
    setSelectedCampaignId(campaign.id);
    setSelectedCategory(`Campaign: ${campaign.title}`);
    setPaymentResult(null);
    setErrorMsg('');
    setStep(2);
    scrollToFlow();
  };

  const effectiveAmount = customAmount ? Number(customAmount) : Number(amount);

  const validateStep3 = () => {
    if (!donorName.trim() || donorName.trim().length < 2) {
      return 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim())) {
      return 'Please enter a valid email address for your receipt.';
    }
    if (!/^[+]?[\d\s()-]{8,18}$/.test(donorPhone.trim())) {
      return 'Please enter a valid 10-digit mobile number.';
    }
    if (
      includePanBilling &&
      panNumber.trim() &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panNumber.trim().toUpperCase())
    ) {
      return 'Please enter a valid 10-character PAN (e.g. ABCDE1234F).';
    }
    return '';
  };

  const handleProceedToDetails = () => {
    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 1) {
      setErrorMsg('Please select or enter a valid donation amount (minimum ₹1).');
      return;
    }
    setErrorMsg('');
    setStep(3);
  };

  const handleProceedToSummary = (e) => {
    e.preventDefault();
    const validationError = validateStep3();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg('');
    setStep(4);
  };

  const recordFailure = async (orderId, status, reason) => {
    try {
      await fetch('/api/donations/failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: orderId,
          status,
          reason,
        }),
      });
    } catch {
      // Non-blocking audit log
    }
  };

  const handleLaunchRazorpay = async () => {
    setErrorMsg('');
    setLoading(true);
    setPaymentResult(null);

    try {
      const orderRes = await fetch('/api/donations/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          donorPhone: donorPhone.trim(),
          amount: effectiveAmount,
          donationCategory: selectedCategory,
          campaignId: selectedCampaignId || null,
          donorMessage: donorMessage.trim(),
          isAnonymous,
          panNumber: includePanBilling ? panNumber.trim().toUpperCase() : '',
          billingAddress: includePanBilling ? billingAddress.trim() : '',
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setErrorMsg(
          orderData.error || 'Could not initialize payment. Please try again.'
        );
        setLoading(false);
        return;
      }

      if (typeof window === 'undefined' || !window.Razorpay) {
        setErrorMsg(
          'Razorpay Checkout script failed to load. Please check your internet connection and refresh.'
        );
        setLoading(false);
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: settings?.organization_name || 'Janaseva Ashrama',
        description: selectedCategory,
        order_id: orderData.orderId,
        prefill: {
          name: donorName.trim(),
          email: donorEmail.trim(),
          contact: donorPhone.trim(),
        },
        notes: {
          category: selectedCategory,
        },
        theme: {
          color: '#1B4332',
        },
        handler: async (response) => {
          // Step 6: Strictly verify payment on the server before marking successful
          setStep(6);
          setVerifying(true);
          try {
            const verifyRes = await fetch('/api/donations/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setPaymentResult({
                status: 'failed',
                message:
                  verifyData.error ||
                  'Payment signature verification failed on the server.',
              });
              setStep(7);
              return;
            }

            setPaymentResult({
              status: 'success',
              receiptNumber: verifyData.receiptNumber,
              orderId: verifyData.orderId,
              paymentId: verifyData.paymentId,
              receiptToken: verifyData.receiptToken,
              donation: verifyData.donation,
            });
            setStep(7);
          } catch {
            setPaymentResult({
              status: 'failed',
              message:
                'Network error while verifying payment. If amount was debited, webhook verification will reconcile your receipt.',
            });
            setStep(7);
          } finally {
            setVerifying(false);
            setLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await recordFailure(
              orderData.orderId,
              'cancelled',
              'Donor closed Razorpay checkout window.'
            );
            setLoading(false);
            setPaymentResult({
              status: 'cancelled',
              message:
                'Payment was cancelled before completion. No amount was recorded as paid.',
            });
            setStep(7);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (failureEvent) => {
        const desc =
          failureEvent?.error?.description || 'Payment failed at gateway.';
        await recordFailure(orderData.orderId, 'failed', desc);
        setLoading(false);
        setPaymentResult({
          status: 'failed',
          message: desc,
        });
        setStep(7);
      });

      setStep(5);
      rzp.open();
    } catch {
      setErrorMsg('Unable to start Razorpay checkout. Please try again.');
      setLoading(false);
    }
  };

  const resetForRetry = () => {
    setPaymentResult(null);
    setErrorMsg('');
    setStep(4);
  };

  const startNewDonation = () => {
    setPaymentResult(null);
    setErrorMsg('');
    setDonorMessage('');
    setUtrNumber('');
    setStep(1);
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(DIRECT_UPI_DETAILS.upiId);
      setUpiCopied(true);
      setTimeout(() => setUpiCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    DIRECT_UPI_DETAILS.upiId
  )}&pn=${encodeURIComponent(
    DIRECT_UPI_DETAILS.merchantName
  )}&am=${encodeURIComponent(
    Number(effectiveAmount || 0).toFixed(2)
  )}&cu=INR&tn=${encodeURIComponent(
    `Janaseva Ashrama - ${selectedCategory}`.slice(0, 60)
  )}`;

  const handleDirectUpiSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUtr = utrNumber.trim().toUpperCase();
    if (!/^[A-Z0-9]{8,40}$/.test(cleanUtr)) {
      setErrorMsg(
        'Please enter your valid UPI Transaction ID / 12-digit UTR number after scanning and paying.'
      );
      return;
    }

    setSubmittingUpi(true);
    try {
      const res = await fetch('/api/donations/direct-upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          donorPhone: donorPhone.trim(),
          amount: effectiveAmount,
          donationCategory: selectedCategory,
          campaignId: selectedCampaignId || null,
          donorMessage: donorMessage.trim(),
          isAnonymous,
          panNumber: includePanBilling ? panNumber.trim().toUpperCase() : '',
          billingAddress: includePanBilling ? billingAddress.trim() : '',
          utrNumber: cleanUtr,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(
          json.error ||
            'Could not save your UPI reference. Please verify your UTR and try again.'
        );
        return;
      }

      setPaymentResult({
        status: 'pending_upi',
        referenceId: json.referenceId,
        utrNumber: json.utrNumber,
        amount: json.amount,
        donorName: isAnonymous ? 'Anonymous Donor' : donorName.trim(),
        donationCategory: selectedCategory,
      });
      setStep(7);
    } catch {
      setErrorMsg('Network error while submitting UPI payment reference.');
    } finally {
      setSubmittingUpi(false);
    }
  };

  return (
    <section id="donate" className="bg-[#FAF8F3] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
            Make a Difference Today
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-5xl">
            Choose How You Would Like to Support Our 25 Children
          </h2>
          <p className="mt-3 text-base text-[#525B56]">
            Select a cause below or contribute any custom amount via UPI, Google
            Pay, PhonePe, Cards, or Net Banking.
          </p>
        </div>

        {/* 6 Donation Category Cards */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DONATION_CATEGORIES.map((cat) => {
            const isSelected =
              !selectedCampaignId && selectedCategory === cat.title;
            return (
              <div
                key={cat.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected
                    ? 'border-[#1B4332] ring-2 ring-[#1B4332]/20'
                    : 'border-[#E5DEC9]'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2EDE2]">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F3]/95 px-3 py-1 text-[11px] font-semibold text-[#1B4332] shadow-sm">
                    {cat.shortLabel}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                      {cat.title}
                    </h3>
                    <span className="shrink-0 text-sm font-bold text-[#1B4332]">
                      Suggested {formatINR(cat.suggestedAmount)}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#525B56]">
                    {cat.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectCategoryCard(cat)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#133024]"
                  >
                    <Heart className="h-4 w-4 text-[#E9D9B3]" />
                    Donate to {cat.title}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Campaigns from Supabase */}
        {activeCampaigns.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
                  Active Fundraising Campaigns
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-[#1F2421] sm:text-3xl">
                  Current Priority Needs
                </h3>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaigns.map((camp) => {
                const target = Number(camp.target_amount || 1);
                const raised = Number(camp.amount_raised || 0);
                const pct = Math.min(100, Math.round((raised / target) * 100));
                return (
                  <div
                    key={camp.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#DFD4BC] bg-[#F2EDE2] shadow-sm"
                  >
                    {camp.image_url && (
                      <img
                        src={camp.image_url}
                        alt={camp.title}
                        className="aspect-[16/9] w-full object-cover"
                      />
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <h4 className="font-serif text-2xl font-bold text-[#1F2421]">
                        {camp.title}
                      </h4>
                      <p className="mt-2 flex-1 text-sm text-[#525B56]">
                        {camp.description}
                      </p>
                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-semibold text-[#1B4332]">
                          <span>Raised: {formatINR(raised)}</span>
                          <span>Goal: {formatINR(target)}</span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white">
                          <div
                            className="h-full rounded-full bg-[#1B4332] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-right text-[11px] font-medium text-[#525B56]">
                          {pct}% funded
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectCampaign(camp)}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#133024]"
                      >
                        Support This Campaign
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive 7-Step Donation Checkout Box */}
        <div
          ref={flowRef}
          id="donation-checkout"
          className="mx-auto mt-16 max-w-3xl scroll-mt-24 overflow-hidden rounded-3xl border border-[#DFD4BC] bg-white shadow-xl"
        >
          {/* Stepper Header */}
          <div className="border-b border-[#E5DEC9] bg-[#143024] px-6 py-5 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E9D9B3]">
                  Secure Online Donation
                </p>
                <h3 className="font-serif text-2xl font-bold">
                  {step <= 5
                    ? `Step ${step} of 5: ${STEPS[step - 1]}`
                    : step === 6
                      ? 'Step 6: Verifying Payment'
                      : 'Donation Status'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-[#1B4332] px-3 py-1 text-xs text-[#E9D9B3]">
                <Lock className="h-3.5 w-3.5" />
                <span>Razorpay Verified</span>
              </div>
            </div>
            {step <= 5 && (
              <div className="mt-4 grid grid-cols-5 gap-2">
                {STEPS.map((label, idx) => {
                  const active = idx + 1 <= step;
                  return (
                    <div key={label} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          active ? 'bg-[#C89D42]' : 'bg-white/20'
                        }`}
                      />
                      <p className="hidden text-[11px] text-[#DCE4DF] sm:block">
                        {label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: Category Selection */}
            {step === 1 && (
              <div className="space-y-5">
                <p className="text-sm text-[#525B56]">
                  Select a donation category to direct your support:
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {DONATION_CATEGORIES.map((cat) => {
                    const active =
                      !selectedCampaignId && selectedCategory === cat.title;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.title);
                          setSelectedCampaignId('');
                          setAmount(cat.suggestedAmount);
                          setCustomAmount('');
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                          active
                            ? 'border-[#1B4332] bg-[#F2EDE2] ring-1 ring-[#1B4332]'
                            : 'border-[#E5DEC9] hover:border-[#1B4332]/50'
                        }`}
                      >
                        <p className="font-semibold text-[#1F2421]">
                          {cat.title}
                        </p>
                        <p className="mt-1 text-xs text-[#525B56]">
                          Suggested: {formatINR(cat.suggestedAmount)}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                  >
                    Continue to Amount
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Amount Selection */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="rounded-xl bg-[#F2EDE2] px-4 py-3 text-sm text-[#1F2421]">
                  Selected Cause:{' '}
                  <strong className="text-[#1B4332]">{selectedCategory}</strong>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1F2421]">
                    Choose a Preset Amount
                  </label>
                  <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {PRESET_DONATION_AMOUNTS.map((preset) => {
                      const active = !customAmount && Number(amount) === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setAmount(preset);
                            setCustomAmount('');
                            setErrorMsg('');
                          }}
                          className={`rounded-xl border py-3 text-sm font-bold transition ${
                            active
                              ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm'
                              : 'border-[#DCD4C0] bg-[#FAF8F3] text-[#1F2421] hover:border-[#1B4332]'
                          }`}
                        >
                          {formatINR(preset)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-amount"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Or Enter a Custom Donation Amount (INR)
                  </label>
                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[#525B56]">
                      ₹
                    </span>
                    <input
                      id="custom-amount"
                      type="number"
                      min="1"
                      max="10000000"
                      placeholder="Enter any amount (e.g. 1500)"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setErrorMsg('');
                      }}
                      className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-3 pl-9 pr-4 text-base font-medium text-[#1F2421] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B56] hover:text-[#1F2421]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToDetails}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                  >
                    Continue ({formatINR(effectiveAmount || 0)})
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Donor Information Form */}
            {step === 3 && (
              <form onSubmit={handleProceedToSummary} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F2EDE2] px-4 py-3 text-sm">
                  <span>
                    Category: <strong>{selectedCategory}</strong>
                  </span>
                  <span>
                    Amount:{' '}
                    <strong className="text-[#1B4332]">
                      {formatINR(effectiveAmount)}
                    </strong>
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="donor-name"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="donor-name"
                      type="text"
                      required
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="donor-phone"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="donor-phone"
                      type="tel"
                      required
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="donor-email"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Email Address (for receipt confirmation) *
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    required
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-message"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Optional Message or Occasion Note
                  </label>
                  <textarea
                    id="donor-message"
                    rows={2}
                    maxLength={500}
                    value={donorMessage}
                    onChange={(e) => setDonorMessage(e.target.value)}
                    placeholder="E.g., Birthday blessing, family remembrance, or words of encouragement"
                    className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-sm text-[#1F2421]">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="h-4 w-4 rounded border-[#DCD4C0] text-[#1B4332] focus:ring-[#1B4332]"
                    />
                    <span>Make my donation anonymous on public displays</span>
                  </label>

                  <label className="flex items-center gap-2.5 text-sm text-[#1F2421]">
                    <input
                      type="checkbox"
                      checked={includePanBilling}
                      onChange={(e) => setIncludePanBilling(e.target.checked)}
                      className="h-4 w-4 rounded border-[#DCD4C0] text-[#1B4332] focus:ring-[#1B4332]"
                    />
                    <span>
                      Provide PAN &amp; billing address (only if needed for
                      record/compliance)
                    </span>
                  </label>
                </div>

                {includePanBilling && (
                  <div className="grid gap-4 rounded-xl border border-[#E5DEC9] bg-[#FAF8F3] p-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pan-number"
                        className="block text-xs font-semibold text-[#1F2421]"
                      >
                        PAN Number (Optional)
                      </label>
                      <input
                        id="pan-number"
                        type="text"
                        maxLength={10}
                        value={panNumber}
                        onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F"
                        className="mt-1 w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-sm uppercase focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="billing-address"
                        className="block text-xs font-semibold text-[#1F2421]"
                      >
                        City / Billing Address (Optional)
                      </label>
                      <input
                        id="billing-address"
                        type="text"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        placeholder="Full address"
                        className="mt-1 w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B56] hover:text-[#1F2421]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                  >
                    Review Summary
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Donation Summary & Payment */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-5">
                  <h4 className="font-serif text-xl font-bold text-[#1B4332]">
                    Donation Summary
                  </h4>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#525B56]">Category / Campaign</dt>
                      <dd className="font-semibold text-[#1F2421]">
                        {selectedCategory}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#525B56]">Donor Name</dt>
                      <dd className="font-semibold text-[#1F2421]">
                        {donorName}{' '}
                        {isAnonymous && (
                          <span className="text-xs text-[#525B56]">
                            (Shown as Anonymous)
                          </span>
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#525B56]">Email &amp; Mobile</dt>
                      <dd className="font-medium text-[#1F2421]">
                        {donorEmail} &bull; {donorPhone}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#E5DEC9] pt-3 text-base">
                      <dt className="font-semibold text-[#1F2421]">
                        Total Contribution
                      </dt>
                      <dd className="font-serif text-2xl font-bold text-[#1B4332]">
                        {formatINR(effectiveAmount)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Direct Axis Bank Scan & Pay Scanner & Account Details */}
                <div className="overflow-hidden rounded-2xl border border-[#C7DFD1] bg-[#FAFDFB] p-5 sm:p-6">
                  <div className="flex flex-col items-center text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                      <Zap className="h-3.5 w-3.5 text-[#C89D42]" />
                      Scan &amp; Pay (0% Platform Fee &bull; Direct Axis Bank)
                    </span>

                    {/* Switch between Standee Photo QR and Mobile UPI Deep Link */}
                    <div className="mt-4 grid w-full max-w-md grid-cols-2 rounded-full border border-[#DCE6DF] bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setQrTab('standee')}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                          qrTab === 'standee'
                            ? 'bg-[#143024] text-white shadow-sm'
                            : 'text-[#525B56] hover:text-[#1F2421]'
                        }`}
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Axis Standee QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrTab('dynamic')}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                          qrTab === 'dynamic'
                            ? 'bg-[#143024] text-white shadow-sm'
                            : 'text-[#525B56] hover:text-[#1F2421]'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        UPI App ({formatINR(effectiveAmount)})
                      </button>
                    </div>

                    {qrTab === 'standee' ? (
                      <div className="mt-5 flex flex-col items-center">
                        <div className="overflow-hidden rounded-2xl border-2 border-[#68B088] bg-white p-2 shadow-sm">
                          <img
                            src={DIRECT_UPI_DETAILS.qrImage}
                            alt="Official Axis Bank Merchant Standee QR for Janaseva Samruddi Educati"
                            className="max-h-72 w-auto rounded-xl object-contain"
                          />
                        </div>
                        <p className="mt-3 text-xs font-semibold text-[#1B4332]">
                          &check; Official Axis Bank Merchant Standee (Banashankari Branch)
                        </p>
                      </div>
                    ) : (
                      <div className="mt-5 w-full max-w-md rounded-2xl border border-[#DFD4BC] bg-white p-5 text-center shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#525B56]">
                          Pay Directly via GPay, PhonePe, Paytm or BHIM
                        </p>
                        <p className="mt-2 font-serif text-3xl font-bold text-[#1B4332]">
                          {formatINR(effectiveAmount)}
                        </p>
                        <p className="mt-1 text-xs text-[#525B56]">
                          To: {DIRECT_UPI_DETAILS.merchantName}
                        </p>
                        <a
                          href={upiDeepLink}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024]"
                        >
                          <Smartphone className="h-4 w-4 text-[#E9D9B3]" />
                          Open UPI App to Pay {formatINR(effectiveAmount)}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <p className="mt-2.5 text-[11px] text-[#525B56]">
                          If on desktop, switch to the <strong>Axis Standee QR</strong> tab and scan with any UPI app.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Merchant & Account Details Card */}
                  <div className="mt-5 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EDE2] pb-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525B56]">
                          Trust Merchant Name
                        </p>
                        <p className="text-sm font-bold text-[#1F2421]">
                          {DIRECT_UPI_DETAILS.merchantName}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-[#1B4332]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified NGO
                      </span>
                    </div>

                    <div className="grid gap-3 border-b border-[#F2EDE2] py-3 text-xs sm:grid-cols-2">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#525B56]">
                          Bank &amp; Branch
                        </p>
                        <p className="mt-0.5 font-medium text-[#1F2421]">
                          {DIRECT_UPI_DETAILS.bankName}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#525B56]">
                          Merchant / Account Ref
                        </p>
                        <p className="mt-0.5 font-mono font-semibold text-[#1F2421]">
                          {DIRECT_UPI_DETAILS.merchantCode} &bull;{' '}
                          {DIRECT_UPI_DETAILS.accountNumberRef}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#525B56]">
                          Official Axis Bank UPI ID
                        </p>
                        <p className="truncate font-mono text-sm font-bold text-[#1B4332]">
                          {DIRECT_UPI_DETAILS.upiId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#143024] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1B4332]"
                      >
                        {upiCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#E9D9B3]" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#E9D9B3]" />
                            Copy UPI
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* UTR Confirmation Form after scanning & paying */}
                  <form
                    onSubmit={handleDirectUpiSubmit}
                    className="mt-5 space-y-3 border-t border-[#DCE6DF] pt-4"
                  >
                    <label
                      htmlFor="utr-number"
                      className="block text-xs font-semibold text-[#1F2421]"
                    >
                      Completed your UPI transfer of {formatINR(effectiveAmount)}?
                      Enter your 12-digit UPI Transaction ID / UTR below for
                      verification:
                    </label>
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <input
                        id="utr-number"
                        type="text"
                        required
                        value={utrNumber}
                        onChange={(e) =>
                          setUtrNumber(e.target.value.toUpperCase())
                        }
                        placeholder="Enter UPI UTR / Ref No. (e.g. 435128904321)"
                        className="flex-1 rounded-xl border border-[#DCD4C0] bg-white px-4 py-2.5 font-mono text-sm focus:border-[#1B4332] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={submittingUpi}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024] disabled:opacity-60"
                      >
                        {submittingUpi ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-[#E9D9B3]" />
                            Submit UPI Reference
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Razorpay Option (Shown cleanly when configured, or info note otherwise) */}
                {razorpayReady && (
                  <div className="rounded-2xl border border-[#E5DEC9] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#525B56]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#1B4332]">
                          <CreditCard className="h-4 w-4 text-[#C89D42]" />
                          Cards, Net Banking &amp; Instant Razorpay Receipt
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleLaunchRazorpay}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-full border border-[#1B4332] bg-[#FAF8F3] px-5 py-2.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Opening Razorpay...
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Pay via Razorpay Checkout
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-[#525B56]">
                  {settings?.tax_exemption_enabled &&
                  settings?.tax_exemption_details
                    ? settings.tax_exemption_details
                    : 'Direct Axis Bank UPI transfers are verified against our bank statement before your official acknowledgement receipt is issued. We never collect UPI PINs or bank passwords.'}
                </p>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={loading || submittingUpi}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B56] hover:text-[#1F2421]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Edit Details
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5 & 6: Checkout Active / Backend Verification */}
            {(step === 5 || step === 6) && (
              <div className="flex flex-col items-center py-10 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-[#1B4332]" />
                <h4 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
                  {verifying
                    ? 'Verifying Payment Signature...'
                    : 'Waiting for Razorpay Checkout...'}
                </h4>
                <p className="mt-2 max-w-md text-sm text-[#525B56]">
                  {verifying
                    ? 'We are securely verifying your payment with Razorpay on our server and generating your official receipt.'
                    : 'Please complete the payment inside the Razorpay checkout window.'}
                </p>
              </div>
            )}

            {/* STEP 7: Verified Confirmation OR Failure/Cancelled */}
            {step === 7 && paymentResult?.status === 'success' && (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#1B4332]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
                    Payment Verified
                  </p>
                  <h4 className="mt-1 font-serif text-3xl font-bold text-[#1F2421]">
                    Thank You for Your Generosity!
                  </h4>
                  <p className="mt-2 text-sm text-[#525B56]">
                    Your contribution has been verified and recorded to support
                    our 25 children.
                  </p>
                </div>

                <div className="mx-auto max-w-md rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-5 text-left text-sm">
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Receipt Reference</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      {paymentResult.receiptNumber}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Amount Paid</span>
                    <span className="font-bold text-[#1F2421]">
                      {formatINR(paymentResult.donation?.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Category</span>
                    <span className="font-medium text-[#1F2421]">
                      {paymentResult.donation?.donationCategory}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Transaction ID</span>
                    <span className="font-mono text-xs text-[#1F2421]">
                      {paymentResult.paymentId}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={`/donate/receipt?receipt=${encodeURIComponent(
                      paymentResult.receiptNumber
                    )}&orderId=${encodeURIComponent(
                      paymentResult.orderId
                    )}&token=${encodeURIComponent(paymentResult.receiptToken)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                  >
                    <Receipt className="h-4 w-4 text-[#E9D9B3]" />
                    View &amp; Download Receipt
                  </Link>
                  <button
                    type="button"
                    onClick={startNewDonation}
                    className="rounded-full border border-[#DCD4C0] px-6 py-3 text-sm font-semibold text-[#1F2421] hover:bg-[#F2EDE2]"
                  >
                    Make Another Donation
                  </button>
                </div>
              </div>
            )}

            {step === 7 && paymentResult?.status === 'pending_upi' && (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-[#1B4332]">
                  <Clock className="h-9 w-9 text-amber-700" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
                    UTR Reference Submitted
                  </p>
                  <h4 className="mt-1 font-serif text-3xl font-bold text-[#1F2421]">
                    Thank You! Verification in Progress
                  </h4>
                  <p className="mt-2 text-sm text-[#525B56]">
                    Your Direct Axis Bank UPI reference has been recorded as{' '}
                    <strong>Pending Verification</strong>. Once confirmed against
                    our Axis Bank statement, your official receipt will be
                    issued to your email.
                  </p>
                </div>

                <div className="mx-auto max-w-md rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-5 text-left text-sm">
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Tracking Reference</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      {paymentResult.referenceId}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">UPI UTR Number</span>
                    <span className="font-mono font-semibold text-[#1F2421]">
                      {paymentResult.utrNumber}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Amount</span>
                    <span className="font-bold text-[#1F2421]">
                      {formatINR(paymentResult.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#525B56]">Category</span>
                    <span className="font-medium text-[#1F2421]">
                      {paymentResult.donationCategory}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startNewDonation}
                  className="rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                >
                  Make Another Donation
                </button>
              </div>
            )}

            {step === 7 &&
              paymentResult &&
              paymentResult.status !== 'success' &&
              paymentResult.status !== 'pending_upi' && (
                <div className="space-y-5 py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <XCircle className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="font-serif text-2xl font-bold text-[#1F2421]">
                      {paymentResult.status === 'cancelled'
                        ? 'Payment Cancelled'
                        : 'Payment Could Not Be Completed'}
                    </h4>
                    <p className="mt-2 text-sm text-[#525B56]">
                      {paymentResult.message}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetForRetry}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024]"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry Payment
                    </button>
                    <button
                      type="button"
                      onClick={startNewDonation}
                      className="rounded-full border border-[#DCD4C0] px-6 py-3 text-sm font-semibold text-[#1F2421] hover:bg-[#F2EDE2]"
                    >
                      Change Details
                    </button>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </section>
  );
}
