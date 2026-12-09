'use client';

import { useEffect, useState, useCallback } from 'react';
import { Loader2, Search } from 'lucide-react';
import { formatDate } from '@/lib/format';

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadVolunteers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/volunteers?${params.toString()}`);
      const json = await res.json();
      setVolunteers(json.volunteers || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadVolunteers();
  }, [loadVolunteers]);

  const handleStatusChange = async (id, status) => {
    await fetch('/api/admin/volunteers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    await loadVolunteers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Volunteer Management
        </h1>
        <p className="text-sm text-[#525B56]">
          Review volunteer applications, search applicants, and update outreach
          status.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525B56]" />
          <input
            type="text"
            placeholder="Search by name, email, or interest..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="contacted">Contacted</option>
          <option value="approved">Approved</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F3] text-xs uppercase text-[#525B56]">
              <tr>
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Interest</th>
                <th className="px-5 py-3">Availability</th>
                <th className="px-5 py-3">Message</th>
                <th className="px-5 py-3">Submitted</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EDE2]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#1B4332]" />
                  </td>
                </tr>
              ) : volunteers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-[#525B56]"
                  >
                    No volunteer applications found.
                  </td>
                </tr>
              ) : (
                volunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#1F2421]">
                        {v.full_name}
                      </p>
                      <p className="text-xs text-[#525B56]">
                        {v.email} &bull; {v.phone}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-[#1F2421]">{v.interest}</td>
                    <td className="px-5 py-3.5 text-[#525B56]">
                      {v.availability}
                    </td>
                    <td className="max-w-xs px-5 py-3.5 text-xs text-[#525B56]">
                      {v.message || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#525B56]">
                      {formatDate(v.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={v.status}
                        onChange={(e) =>
                          handleStatusChange(v.id, e.target.value)
                        }
                        className="rounded-lg border border-[#DCD4C0] bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-semibold capitalize text-[#1B4332] focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="approved">Approved</option>
                        <option value="archived">Archived</option>
                      </select>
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
