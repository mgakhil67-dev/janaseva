'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Megaphone,
  Users,
  HeartHandshake,
  XCircle,
  MessageSquare,
  HandHeart,
} from 'lucide-react';
import { formatDate, formatINR } from '@/lib/format';
import DashboardCharts from '@/components/admin/DashboardCharts';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/overview');
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || 'Failed to load dashboard.');
        } else {
          setData(json);
        }
      } catch {
        setError('Unable to load dashboard analytics.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error}
      </div>
    );
  }

  const ov = data?.overview || {};
  const cards = [
    {
      label: 'Total Amount Collected',
      value: formatINR(ov.totalAmountCollected),
      icon: IndianRupee,
    },
    {
      label: 'Total Donations Received',
      value: String(ov.totalDonations ?? 0),
      icon: HeartHandshake,
    },
    {
      label: 'Successful Donations',
      value: String(ov.successfulTransactions ?? 0),
      icon: CheckCircle2,
    },
    {
      label: 'Pending Donations',
      value: String(ov.pendingTransactions ?? 0),
      icon: Clock,
    },
    {
      label: 'Failed / Cancelled',
      value: String(ov.failedTransactions ?? 0),
      icon: XCircle,
    },
    {
      label: 'Total Unique Donors',
      value: String(ov.numberOfDonors ?? 0),
      icon: Users,
    },
    {
      label: 'Active Campaigns',
      value: String(ov.activeCampaigns ?? 0),
      icon: Megaphone,
    },
    {
      label: 'Volunteer Applications',
      value: `${ov.totalVolunteers ?? 0} (${ov.pendingVolunteers ?? 0} pending)`,
      icon: HandHeart,
    },
    {
      label: 'Contact Messages',
      value: `${ov.totalMessages ?? 0} (${ov.unreadMessages ?? 0} unread)`,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#525B56]">
            Live verified metrics from Supabase for Janaseva Ashrama.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {ov.pendingVolunteers > 0 && (
            <Link
              href="/admin/volunteers"
              className="rounded-full bg-[#F2EDE2] px-4 py-2 text-xs font-semibold text-[#1B4332]"
            >
              {ov.pendingVolunteers} Pending Volunteers
            </Link>
          )}
          {ov.unreadMessages > 0 && (
            <Link
              href="/admin/messages"
              className="rounded-full bg-[#C89D42]/25 px-4 py-2 text-xs font-semibold text-[#1B4332]"
            >
              {ov.unreadMessages} Unread Messages
            </Link>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#525B56]">
                  {card.label}
                </span>
                <Icon className="h-5 w-5 text-[#C89D42]" />
              </div>
              <p className="mt-3 font-serif text-2xl font-bold text-[#1B4332] sm:text-3xl">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <DashboardCharts charts={data?.charts} />

      {/* Campaign Performance */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#EFEAE0] px-6 py-4">
          <h3 className="font-serif text-xl font-bold text-[#1F2421]">
            Campaign Performance
          </h3>
          <Link
            href="/admin/campaigns"
            className="text-xs font-semibold text-[#1B4332] hover:underline"
          >
            Manage Campaigns &rarr;
          </Link>
        </div>
        <div className="p-6">
          {(data?.campaignPerformance || []).length === 0 ? (
            <p className="text-center text-xs text-[#525B56]">
              No campaigns created yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.campaignPerformance.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#EFEAE0] bg-[#FAF8F3] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#1F2421]">{c.title}</p>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#1B4332]">
                      {c.status}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-[#525B56]">
                    <span>
                      Raised: <strong>{formatINR(c.amount_raised)}</strong> /{' '}
                      {formatINR(c.target_amount)}
                    </span>
                    <span>{c.donations_count} donations</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
                    <div
                      className="h-full rounded-full bg-[#1B4332]"
                      style={{ width: `${c.progress_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Donations */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#EFEAE0] px-6 py-4">
          <h3 className="font-serif text-xl font-bold text-[#1F2421]">
            Recent Donations
          </h3>
          <Link
            href="/admin/donations"
            className="text-xs font-semibold text-[#1B4332] hover:underline"
          >
            View All Donations &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F3] text-xs uppercase text-[#525B56]">
              <tr>
                <th className="px-6 py-3">Donor</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Receipt</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EDE2]">
              {(data?.recentDonations || []).length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-xs text-[#525B56]"
                  >
                    No donation transactions yet.
                  </td>
                </tr>
              ) : (
                data.recentDonations.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-6 py-3.5 font-medium text-[#1F2421]">
                      {d.donor_name}
                      {d.is_anonymous && (
                        <span className="ml-1.5 text-[10px] text-[#525B56]">
                          (Anon)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-[#525B56]">
                      {d.donation_category}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-[#1B4332]">
                      {formatINR(d.amount)}
                    </td>
                    <td className="px-6 py-3.5">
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
                    <td className="px-6 py-3.5 font-mono text-xs text-[#525B56]">
                      {d.receipt_number || '—'}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#525B56]">
                      {formatDate(d.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Volunteers & Latest Contact Messages */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EFEAE0] px-6 py-4">
            <h3 className="font-serif text-xl font-bold text-[#1F2421]">
              Recent Volunteer Registrations
            </h3>
            <Link
              href="/admin/volunteers"
              className="text-xs font-semibold text-[#1B4332] hover:underline"
            >
              Manage &rarr;
            </Link>
          </div>
          <div className="divide-y divide-[#F2EDE2] p-4">
            {(data?.recentVolunteers || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-[#525B56]">
                No volunteer applications yet.
              </p>
            ) : (
              data.recentVolunteers.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1F2421]">
                      {v.full_name}
                    </p>
                    <p className="text-xs text-[#525B56]">
                      {v.interest} &bull; {v.availability}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F2EDE2] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#1B4332]">
                    {v.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EFEAE0] px-6 py-4">
            <h3 className="font-serif text-xl font-bold text-[#1F2421]">
              Latest Contact Messages
            </h3>
            <Link
              href="/admin/messages"
              className="text-xs font-semibold text-[#1B4332] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="divide-y divide-[#F2EDE2] p-4">
            {(data?.latestMessages || []).length === 0 ? (
              <p className="py-6 text-center text-xs text-[#525B56]">
                No contact messages yet.
              </p>
            ) : (
              data.latestMessages.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1F2421]">
                      {m.subject || 'General Inquiry'} — {m.name}
                    </p>
                    <p className="truncate text-xs text-[#525B56]">
                      {m.message}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      m.is_read === false || m.status === 'unread'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
