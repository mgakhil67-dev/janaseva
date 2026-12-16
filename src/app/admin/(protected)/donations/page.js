'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Download,
  Eye,
  Loader2,
  Receipt,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { DONATION_CATEGORY_NAMES } from '@/lib/validation';
import { formatDate, formatINR } from '@/lib/format';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [campaignId, setCampaignId] = useState('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const [selected, setSelected] = useState(null);
  const [donorHistory, setDonorHistory] = useState([]);
  const [refundReason, setRefundReason] = useState('');
  const [refunding, setRefunding] = useState(false);
  const [refundMsg, setRefundMsg] = useState('');
  const [verifyingUpi, setVerifyingUpi] = useState(false);

  const buildQueryString = useCallback(
    (extra = {}) => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (status !== 'all') params.set('status', status);
      if (category !== 'all') params.set('category', category);
      if (campaignId !== 'all') params.set('campaignId', campaignId);
      if (minAmount) params.set('minAmount', minAmount);
      if (maxAmount) params.set('maxAmount', maxAmount);
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      params.set('page', String(page));
      Object.entries(extra).forEach(([k, v]) => params.set(k, v));
      return params.toString();
    },
    [
      search,
      status,
      category,
      campaignId,
      minAmount,
      maxAmount,
      fromDate,
      toDate,
      page,
    ]
  );

  const loadDonations = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/admin/donations?${qs}`);
      const json = await res.json();
      setDonations(json.donations || []);
      setPagination(json.pagination || { total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  useEffect(() => {
    fetch('/api/admin/campaigns')
      .then((r) => r.json())
      .then((j) => setCampaigns(j.campaigns || []))
      .catch(() => {});
  }, []);

  const handleOpenDetails = async (donation) => {
    setSelected(donation);
    setRefundReason('');
    setRefundMsg('');
    setDonorHistory([]);
    if (donation?.donor_email) {
      try {
        const res = await fetch(
          `/api/admin/donations?donorEmail=${encodeURIComponent(
            donation.donor_email
          )}&limit=10`
        );
        const json = await res.json();
        setDonorHistory(json.donations || []);
      } catch {
        // Ignore history lookup failure
      }
    }
  };

  const handleRefund = async () => {
    if (!selected) return;
    if (
      !confirm(
        `Issue a full Razorpay refund of ${formatINR(selected.amount)} to ${selected.donor_name}?`
      )
    ) {
      return;
    }

    setRefunding(true);
    setRefundMsg('');
    try {
      const res = await fetch(`/api/admin/donations/${selected.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: refundReason.trim() || 'Refund initiated by administrator',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setRefundMsg(json.error || 'Refund failed.');
      } else {
        setRefundMsg(`Refunded successfully (Refund ID: ${json.refundId}).`);
        setSelected(json.donation);
        await loadDonations();
      }
    } finally {
      setRefunding(false);
    }
  };

  const handleVerifyDirectUpi = async () => {
    if (!selected) return;
    if (
      !confirm(
        `Confirm you received ${formatINR(selected.amount)} in Axis Bank (UTR: ${selected.razorpay_payment_id || 'N/A'}) and issue an official receipt?`
      )
    ) {
      return;
    }

    setVerifyingUpi(true);
    setRefundMsg('');
    try {
      const res = await fetch(`/api/admin/donations/${selected.id}/verify-upi`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setRefundMsg(json.error || 'Verification failed.');
      } else {
        setRefundMsg(
          `Verified as Paid! Receipt issued: ${json.donation.receipt_number}.`
        );
        setSelected(json.donation);
        await loadDonations();
      }
    } finally {
      setVerifyingUpi(false);
    }
  };

  const handleExportCsv = () => {
    const qs = buildQueryString({ format: 'csv' });
    window.location.href = `/api/admin/donations?${qs}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
            Donor &amp; Donation Management
          </h1>
          <p className="text-sm text-[#525B56]">
            Search by name/email/phone, filter by campaign or amount, download
            receipts, export CSV, or process refunds.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133024]"
        >
          <Download className="h-4 w-4 text-[#E9D9B3]" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525B56]" />
          <input
            type="text"
            placeholder="Search name, email, phone, receipt..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>

        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {DONATION_CATEGORY_NAMES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={campaignId}
          onChange={(e) => {
            setPage(1);
            setCampaignId(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Campaigns</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min Amount (₹)"
          value={minAmount}
          onChange={(e) => {
            setPage(1);
            setMinAmount(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        />

        <input
          type="number"
          placeholder="Max Amount (₹)"
          value={maxAmount}
          onChange={(e) => {
            setPage(1);
            setMaxAmount(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        />

        <input
          type="date"
          value={fromDate}
          onChange={(e) => {
            setPage(1);
            setFromDate(e.target.value);
          }}
          aria-label="From Date"
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => {
            setPage(1);
            setToDate(e.target.value);
          }}
          aria-label="To Date"
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F3] text-xs uppercase text-[#525B56]">
              <tr>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Category / Campaign</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Receipt #</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EDE2]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#1B4332]" />
                  </td>
                </tr>
              ) : donations.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-[#525B56]"
                  >
                    No matching donation records found.
                  </td>
                </tr>
              ) : (
                donations.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#1F2421]">
                        {d.donor_name}
                        {d.is_anonymous && (
                          <span className="ml-1.5 rounded bg-[#F2EDE2] px-1.5 py-0.5 text-[10px] text-[#525B56]">
                            Anon
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#525B56]">{d.donor_email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525B56]">
                      {d.donor_phone}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#1B4332]">
                      {formatINR(d.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525B56]">
                      <p className="font-medium text-[#1F2421]">
                        {d.donation_category}
                      </p>
                      {d.campaigns?.title && <p>{d.campaigns.title}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          d.payment_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.payment_status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : d.payment_status === 'refunded'
                                ? 'bg-slate-200 text-slate-800'
                                : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {d.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#1F2421]">
                      {d.receipt_number || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#525B56]">
                      {formatDate(d.created_at, true)}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {d.receipt_token && (
                        <Link
                          href={`/donate/receipt?receipt=${encodeURIComponent(
                            d.receipt_number
                          )}&orderId=${encodeURIComponent(
                            d.razorpay_order_id
                          )}&token=${encodeURIComponent(d.receipt_token)}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C0] px-2.5 py-1 text-xs font-medium text-[#1B4332] hover:bg-[#F2EDE2]"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Receipt
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(d)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C0] px-2.5 py-1 text-xs font-medium text-[#1B4332] hover:bg-[#F2EDE2]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#EFEAE0] px-5 py-3 text-xs text-[#525B56]">
          <span>
            Page {page} of {pagination.totalPages} ({pagination.total} records)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[#DCD4C0] px-3 py-1 font-medium disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#DCD4C0] px-3 py-1 font-medium disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
              <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                Donation Record Details
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1 hover:bg-[#F2EDE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Donor Name</dt>
                <dd className="font-semibold">
                  {selected.donor_name}{' '}
                  {selected.is_anonymous ? '(Publicly Anonymous)' : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Email &amp; Phone</dt>
                <dd>
                  {selected.donor_email} &bull; {selected.donor_phone}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Amount</dt>
                <dd className="font-bold text-[#1B4332]">
                  {formatINR(selected.amount)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Category</dt>
                <dd>{selected.donation_category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Status &amp; Method</dt>
                <dd className="capitalize font-semibold">
                  {selected.payment_status}
                  {selected.payment_method ? ` (${selected.payment_method})` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Receipt Number</dt>
                <dd className="font-mono text-xs">
                  {selected.receipt_number || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Razorpay Order ID</dt>
                <dd className="font-mono text-xs">
                  {selected.razorpay_order_id}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Razorpay Payment ID</dt>
                <dd className="font-mono text-xs">
                  {selected.razorpay_payment_id || '—'}
                </dd>
              </div>
              {selected.refund_id && (
                <div className="flex justify-between">
                  <dt className="text-[#525B56]">Razorpay Refund ID</dt>
                  <dd className="font-mono text-xs">{selected.refund_id}</dd>
                </div>
              )}
              {selected.pan_number && (
                <div className="flex justify-between">
                  <dt className="text-[#525B56]">PAN</dt>
                  <dd className="font-mono">{selected.pan_number}</dd>
                </div>
              )}
              {selected.billing_address && (
                <div className="flex justify-between">
                  <dt className="text-[#525B56]">Billing Address</dt>
                  <dd className="text-right">{selected.billing_address}</dd>
                </div>
              )}
              {selected.donor_message && (
                <div className="pt-2">
                  <dt className="text-[#525B56]">Donor Message</dt>
                  <dd className="mt-1 rounded-xl bg-[#FAF8F3] p-3 text-xs">
                    {selected.donor_message}
                  </dd>
                </div>
              )}
              {selected.failure_reason && (
                <div className="pt-2">
                  <dt className="text-red-700">Failure Reason</dt>
                  <dd className="mt-1 rounded-xl bg-red-50 p-3 text-xs text-red-800">
                    {selected.failure_reason}
                  </dd>
                </div>
              )}
            </dl>

            {/* Direct UPI Admin Verification Action */}
            {selected.payment_status === 'pending' && (
              <div className="mt-5 rounded-2xl border border-[#DFD4BC] bg-[#F2EDE2] p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                  Pending Payment Verification
                </p>
                <p className="text-xs text-[#3F4742]">
                  After verifying {formatINR(selected.amount)} (UTR:{' '}
                  <strong className="font-mono">
                    {selected.razorpay_payment_id || 'N/A'}
                  </strong>
                  ) in your Axis Bank statement, mark it verified to issue a
                  receipt and update campaign totals.
                </p>
                <button
                  type="button"
                  onClick={handleVerifyDirectUpi}
                  disabled={verifyingUpi}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133024] disabled:opacity-60"
                >
                  {verifyingUpi && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Verify &amp; Mark Paid (Issue Receipt)
                </button>
                {refundMsg && (
                  <p className="text-xs font-medium text-[#1B4332]">
                    {refundMsg}
                  </p>
                )}
              </div>
            )}

            {/* Razorpay Refund Action */}
            {selected.payment_status === 'paid' &&
              selected.razorpay_payment_id && (
                <div className="mt-5 rounded-2xl border border-[#E5DEC9] bg-[#FAF8F3] p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F2421]">
                    Server-Side Razorpay Refund
                  </p>
                  <input
                    type="text"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="Reason for refund (optional)"
                    className="w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleRefund}
                    disabled={refunding}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-60"
                  >
                    {refunding ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" />
                    )}
                    Process Full Refund ({formatINR(selected.amount)})
                  </button>
                  {refundMsg && (
                    <p className="text-xs font-medium text-[#1B4332]">
                      {refundMsg}
                    </p>
                  )}
                </div>
              )}

            {/* Donor History */}
            {donorHistory.length > 1 && (
              <div className="mt-5 border-t border-[#EFEAE0] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#525B56]">
                  Donation History for {selected.donor_email}
                </p>
                <div className="mt-2 space-y-1.5 text-xs">
                  {donorHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-lg bg-[#FAF8F3] px-3 py-2"
                    >
                      <span>
                        {formatDate(h.created_at)} &bull; {h.donation_category}
                      </span>
                      <span className="font-semibold capitalize">
                        {formatINR(h.amount)} ({h.payment_status})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
