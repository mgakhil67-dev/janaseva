'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  HeartHandshake,
  Loader2,
  Printer,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { formatDate, formatINR } from '@/lib/format';

export default function ReceiptViewer({ receiptNumber, orderId, token }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!receiptNumber || !orderId || !token) {
        setError('Missing receipt verification parameters.');
        setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          receipt: receiptNumber,
          orderId,
          token,
        });
        const res = await fetch(`/api/donations/receipt?${params.toString()}`);
        const json = await res.json();
        if (!active) return;

        if (!res.ok) {
          setError(json.error || 'Could not verify receipt.');
        } else {
          setData(json);
        }
      } catch {
        if (active) setError('Unable to load donation receipt.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [receiptNumber, orderId, token]);

  const handleDownloadHtmlReceipt = () => {
    if (!data) return;
    const { receipt, organization } = data;
    const isTaxEligible =
      organization?.tax_exemption_enabled &&
      organization?.tax_exemption_details;

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Donation Receipt ${receipt.receiptNumber}</title>
<style>
  body { font-family: Georgia, serif; background: #FAF8F3; color: #1F2421; padding: 40px; }
  .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #DFD4BC; border-radius: 16px; padding: 36px; }
  h1 { color: #1B4332; margin: 0 0 6px; }
  .meta { color: #525B56; font-family: sans-serif; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin: 24px 0; font-family: sans-serif; font-size: 14px; }
  td { padding: 10px 0; border-bottom: 1px solid #EFEAE0; }
  td:first-child { color: #525B56; width: 42%; }
  td:last-child { font-weight: 600; text-align: right; }
  .notice { background: #F2EDE2; padding: 14px 16px; border-radius: 10px; font-family: sans-serif; font-size: 12px; line-height: 1.5; }
</style>
</head>
<body>
  <div class="card">
    <h1>${organization.organization_name}</h1>
    <div class="meta">${organization.address} | ${organization.email} | ${organization.phone}</div>
    <hr style="border:none;border-top:1px solid #E5DEC9;margin:20px 0;" />
    <h2 style="margin:0 0 8px;">${
      isTaxEligible
        ? 'Official Donation & Tax-Exemption Receipt'
        : 'Official Donation Acknowledgement Receipt'
    }</h2>
    <table>
      <tr><td>Receipt Reference</td><td>${receipt.receiptNumber}</td></tr>
      <tr><td>Donor Name</td><td>${receipt.donorName}</td></tr>
      <tr><td>Donation Category</td><td>${receipt.donationCategory}</td></tr>
      <tr><td>Amount Received</td><td>INR ${Number(receipt.amount).toLocaleString('en-IN')}</td></tr>
      <tr><td>Razorpay Payment ID</td><td>${receipt.paymentId}</td></tr>
      <tr><td>Razorpay Order ID</td><td>${receipt.orderId}</td></tr>
      <tr><td>Payment Date</td><td>${formatDate(receipt.paidAt, true)}</td></tr>
      ${receipt.panNumber ? `<tr><td>PAN Number</td><td>${receipt.panNumber}</td></tr>` : ''}
      ${receipt.billingAddress ? `<tr><td>Billing Address</td><td>${receipt.billingAddress}</td></tr>` : ''}
    </table>
    <div class="notice">
      ${
        isTaxEligible
          ? `<strong>Tax Exemption Disclosure:</strong> ${organization.tax_exemption_details}`
          : '<strong>Acknowledgement Notice:</strong> This document is a verified payment acknowledgement receipt for your contribution. It is NOT a Section 80G tax-exemption certificate unless verified tax-exemption registration details are separately provided by the organization.'
      }
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptNumber}-Janaseva-Ashrama-Receipt.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-9 w-9 animate-spin text-[#1B4332]" />
        <p className="mt-3 text-sm text-[#525B56]">
          Verifying official receipt...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
        <h2 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
          Receipt Unavailable
        </h2>
        <p className="mt-2 text-sm text-[#525B56]">{error}</p>
        <Link
          href="/donate"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Donate Page
        </Link>
      </div>
    );
  }

  const { receipt, organization } = data;
  const isTaxEligible =
    organization?.tax_exemption_enabled && organization?.tax_exemption_details;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B56] hover:text-[#1B4332]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-[#1B4332] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B4332] hover:bg-[#F2EDE2]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadHtmlReceipt}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133024]"
          >
            <Download className="h-4 w-4 text-[#E9D9B3]" />
            Download Receipt
          </button>
        </div>
      </div>

      {/* Printable Receipt Card */}
      <div className="overflow-hidden rounded-3xl border border-[#DFD4BC] bg-white shadow-lg">
        <div className="border-b border-[#E5DEC9] bg-[#143024] px-8 py-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C89D42] text-[#143024]">
                <HeartHandshake className="h-6 w-6" />
              </span>
              <div>
                <h1 className="font-serif text-2xl font-bold">
                  {organization?.organization_name || 'Janaseva Ashrama'}
                </h1>
                <p className="text-xs text-[#DCE4DF]">
                  {organization?.address}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-3.5 py-1.5 text-xs font-semibold text-[#E9D9B3]">
              <CheckCircle2 className="h-4 w-4" />
              Verified Payment
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#EFEAE0] pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
                {isTaxEligible
                  ? 'Official Donation & Tax-Exemption Receipt'
                  : 'Official Donation Acknowledgement Receipt'}
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#1F2421]">
                {formatINR(receipt.amount)}
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#525B56]">Receipt Reference</p>
              <p className="font-mono text-base font-bold text-[#1B4332]">
                {receipt.receiptNumber}
              </p>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-[#F2EDE2] text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-[#525B56]">Donor Name</dt>
              <dd className="font-semibold text-[#1F2421]">
                {receipt.donorName}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#525B56]">Donation Category</dt>
              <dd className="font-semibold text-[#1F2421]">
                {receipt.donationCategory}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#525B56]">Payment Date</dt>
              <dd className="font-medium text-[#1F2421]">
                {formatDate(receipt.paidAt, true)}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#525B56]">Transaction Reference (Payment ID)</dt>
              <dd className="font-mono text-xs font-medium text-[#1F2421]">
                {receipt.paymentId}
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[#525B56]">Order Reference</dt>
              <dd className="font-mono text-xs text-[#525B56]">
                {receipt.orderId}
              </dd>
            </div>
            {receipt.panNumber && (
              <div className="flex justify-between py-3">
                <dt className="text-[#525B56]">PAN Provided</dt>
                <dd className="font-mono font-medium text-[#1F2421]">
                  {receipt.panNumber}
                </dd>
              </div>
            )}
            {receipt.billingAddress && (
              <div className="flex justify-between py-3">
                <dt className="text-[#525B56]">Billing Address</dt>
                <dd className="max-w-xs text-right text-[#1F2421]">
                  {receipt.billingAddress}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-4 text-xs leading-relaxed text-[#525B56]">
            {isTaxEligible ? (
              <p>
                <strong className="text-[#1B4332]">
                  Verified Tax-Exemption Disclosure:
                </strong>{' '}
                {organization.tax_exemption_details}
              </p>
            ) : (
              <p>
                <strong className="text-[#1F2421]">
                  Important Receipt Distinction:
                </strong>{' '}
                This receipt serves as an official donation acknowledgement for
                your contribution to {organization?.organization_name}. It is
                not a Section 80G tax-exemption certificate unless verified
                eligibility and registration details are supplied and enabled by
                the organization.
              </p>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-[#525B56]">
            Questions? Contact us at {organization?.email} or{' '}
            {organization?.phone}.
          </p>
        </div>
      </div>
    </div>
  );
}
