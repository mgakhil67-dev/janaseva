'use client';

import { useEffect, useState, useCallback } from 'react';
import { Download, Eye, Loader2, Search, X } from 'lucide-react';
import { DONATION_CATEGORY_NAMES } from '@/lib/validation';
import { formatDate, formatINR } from '@/lib/format';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selected, setSelected] = useState(null);

  const buildQueryString = useCallback(
    (extra = {}) => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (status !== 'all') params.set('status', status);
      if (category !== 'all') params.set('category', category);
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      Object.entries(extra).forEach(([k, v]) => params.set(k, v));
      return params.toString();
    },
    [search, status, category, fromDate, toDate]
  );

  const loadDonations = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/admin/donations?${qs}`);
      const json = await res.json();
      setDonations(json.donations || []);
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  const handleExportCsv = () => {
    const qs = buildQueryString({ format: 'csv' });
    window.location.href = `/api/admin/donations?${qs}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
            Donation Management
          </h1>
          <p className="text-sm text-[#525B56]">
            Search, filter, inspect Razorpay payment IDs, and export verified
            donation records.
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
      <div className="grid gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525B56]" />
          <input
            type="text"
            placeholder="Search donor, receipt, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {DONATION_CATEGORY_NAMES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From Date"
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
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
                <th className="px-5 py-3">Donor</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Receipt #</th>
                <th className="px-5 py-3">Payment ID</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Details</th>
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
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#1F2421]">
                        {d.donor_name}
                      </p>
                      <p className="text-xs text-[#525B56]">{d.donor_email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#525B56]">
                      {d.donation_category}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#1B4332]">
                      {formatINR(d.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          d.payment_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.payment_status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {d.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#1F2421]">
                      {d.receipt_number || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#525B56]">
                      {d.razorpay_payment_id || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#525B56]">
                      {formatDate(d.created_at, true)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(d)}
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
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
              <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                Donation Details
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1 hover:bg-[#F2EDE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Donor Name</dt>
                <dd className="font-semibold">
                  {selected.donor_name}{' '}
                  {selected.is_anonymous ? '(Publicly Anonymous)' : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Email</dt>
                <dd>{selected.donor_email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#525B56]">Phone</dt>
                <dd>{selected.donor_phone}</dd>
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
                <dt className="text-[#525B56]">Payment Status</dt>
                <dd className="capitalize font-semibold">
                  {selected.payment_status}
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
              {selected.pan_number && (
                <div className="flex justify-between">
                  <dt className="text-[#525B56]">PAN</dt>
                  <dd className="font-mono">{selected.pan_number}</dd>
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
          </div>
        </div>
      )}
    </div>
  );
}
