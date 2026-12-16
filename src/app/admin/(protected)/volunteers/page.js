'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Download,
  Eye,
  Loader2,
  Mail,
  Phone,
  Save,
  Search,
  X,
} from 'lucide-react';
import { formatDate } from '@/lib/format';

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const loadVolunteers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('page', String(page));
      const res = await fetch(`/api/admin/volunteers?${params.toString()}`);
      const json = await res.json();
      setVolunteers(json.volunteers || []);
      setPagination(json.pagination || { total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadVolunteers();
  }, [loadVolunteers]);

  const handleStatusChange = async (id, status) => {
    await fetch('/api/admin/volunteers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (selected?.id === id) {
      setSelected((prev) => ({ ...prev, status }));
    }
    await loadVolunteers();
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const res = await fetch('/api/admin/volunteers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selected.id, admin_notes: notes }),
      });
      const json = await res.json();
      if (res.ok && json.volunteer) {
        setSelected(json.volunteer);
        await loadVolunteers();
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter !== 'all') params.set('status', statusFilter);
    params.set('format', 'csv');
    window.location.href = `/api/admin/volunteers?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
            Volunteer Management
          </h1>
          <p className="text-sm text-[#525B56]">
            Review applications, save internal notes, contact volunteers, and
            export CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133024]"
        >
          <Download className="h-4 w-4 text-[#E9D9B3]" />
          Export Volunteers CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525B56]" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or interest..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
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
                <th className="px-5 py-3">Applied</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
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
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(v);
                          setNotes(v.admin_notes || '');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C0] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#F2EDE2]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#EFEAE0] px-5 py-3 text-xs text-[#525B56]">
          <span>
            Page {page} of {pagination.totalPages} ({pagination.total}{' '}
            applications)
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

      {/* Volunteer Detail & Admin Notes Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
              <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                {selected.full_name}
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1 hover:bg-[#F2EDE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm">
              <p>
                <strong>Interest:</strong> {selected.interest}
              </p>
              <p>
                <strong>Availability:</strong> {selected.availability}
              </p>
              <p>
                <strong>Applied On:</strong>{' '}
                {formatDate(selected.created_at, true)}
              </p>
              {selected.message && (
                <div className="rounded-xl bg-[#FAF8F3] p-3 text-xs">
                  <strong>Applicant Message:</strong>
                  <p className="mt-1">{selected.message}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  'Volunteering with Janaseva Ashrama'
                )}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4332] px-4 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Volunteer
              </a>
              <a
                href={`tel:${selected.phone}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD4C0] px-4 py-2 text-xs font-semibold text-[#1F2421] hover:bg-[#F2EDE2]"
              >
                <Phone className="h-3.5 w-3.5" />
                Call {selected.phone}
              </a>
            </div>

            <div className="space-y-2 border-t border-[#EFEAE0] pt-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#525B56]">
                Internal Administrative Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add internal coordination notes..."
                className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] p-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white hover:bg-[#133024]"
              >
                {savingNotes ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
