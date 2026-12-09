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
      label: 'Total Donations',
      value: String(ov.totalDonations ?? 0),
      icon: HeartHandshake,
    },
    {
      label: 'Successful Transactions',
      value: String(ov.successfulTransactions ?? 0),
      icon: CheckCircle2,
    },
    {
      label: 'Pending Transactions',
      value: String(ov.pendingTransactions ?? 0),
      icon: Clock,
    },
    {
      label: 'Number of Donors',
      value: String(ov.numberOfDonors ?? 0),
      icon: Users,
    },
    {
      label: 'Active Campaigns',
      value: String(ov.activeCampaigns ?? 0),
      icon: Megaphone,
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
            Overview of verified donations, campaigns, volunteers, and community
            inquiries.
          </p>
        </div>
        <div className="flex gap-3">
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
              className="rounded-full bg-[#F2EDE2] px-4 py-2 text-xs font-semibold text-[#1B4332]"
            >
              {ov.unreadMessages} Unread Messages
            </Link>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#525B56]">
                  {card.label}
                </span>
                <Icon className="h-5 w-5 text-[#C89D42]" />
              </div>
              <p className="mt-3 font-serif text-3xl font-bold text-[#1B4332]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <DashboardCharts charts={data?.charts} />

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
    </div>
  );
}
