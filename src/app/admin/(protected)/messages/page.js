'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  CheckCircle2,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatDate } from '@/lib/format';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selected, setSelected] = useState(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (filter !== 'all') params.set('filter', filter);
      params.set('page', String(page));
      const res = await fetch(`/api/admin/messages?${params.toString()}`);
      const json = await res.json();
      setMessages(json.messages || []);
      setPagination(json.pagination || { total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [search, filter, page]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const updateMessage = async (id, payload) => {
    const res = await fetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload }),
    });
    const json = await res.json();
    if (res.ok && selected?.id === id) {
      setSelected(json.message);
    }
    await loadMessages();
  };

  const handleOpen = async (msg) => {
    setSelected(msg);
    if (!msg.is_read) {
      await updateMessage(msg.id, { is_read: true });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact message permanently?')) return;
    await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (selected?.id === id) setSelected(null);
    await loadMessages();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Contact Message Management
        </h1>
        <p className="text-sm text-[#525B56]">
          Read inquiries, mark read/unread or resolved, reply by email, and
          remove spam.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525B56]" />
          <input
            type="text"
            placeholder="Search sender, email, subject..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => {
            setPage(1);
            setFilter(e.target.value);
          }}
          className="rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread Only</option>
          <option value="read">Read</option>
          <option value="open">Unresolved</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#1B4332]" />
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3C9B2] bg-white p-10 text-center text-sm text-[#525B56]">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const isUnread = msg.is_read === false || msg.status === 'unread';
            return (
              <div
                key={msg.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                  isUnread
                    ? 'border-[#C89D42] ring-1 ring-[#C89D42]/30'
                    : 'border-[#E5DEC9]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isUnread && (
                        <span className="rounded-full bg-[#C89D42] px-2 py-0.5 text-[10px] font-bold text-[#143024]">
                          NEW
                        </span>
                      )}
                      <h3 className="font-serif text-xl font-bold text-[#1F2421]">
                        {msg.subject || 'General Inquiry'}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          msg.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#525B56]">
                      From <strong>{msg.name}</strong> ({msg.email}
                      {msg.phone ? ` • ${msg.phone}` : ''}) &bull;{' '}
                      {formatDate(msg.created_at, true)}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[#3F4742]">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpen(msg)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DCD4C0] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F2EDE2]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateMessage(msg.id, { is_read: isUnread })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#DCD4C0] px-3.5 py-1.5 text-xs font-semibold text-[#525B56] hover:bg-[#F2EDE2]"
                    >
                      <MailOpen className="h-3.5 w-3.5" />
                      {isUnread ? 'Mark Read' : 'Mark Unread'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateMessage(msg.id, {
                          status:
                            msg.status === 'resolved' ? 'open' : 'resolved',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#1B4332] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {msg.status === 'resolved' ? 'Reopen' : 'Resolve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex items-center justify-between pt-2 text-xs text-[#525B56]">
            <span>
              Page {page} of {pagination.totalPages} ({pagination.total}{' '}
              messages)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[#DCD4C0] bg-white px-3 py-1 font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#DCD4C0] bg-white px-3 py-1 font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Message Modal */}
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
                {selected.subject || 'General Inquiry'}
              </h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1 hover:bg-[#F2EDE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-xs text-[#525B56]">
              <p>
                <strong>From:</strong> {selected.name} ({selected.email})
              </p>
              {selected.phone && (
                <p>
                  <strong>Phone:</strong> {selected.phone}
                </p>
              )}
              <p>
                <strong>Received:</strong>{' '}
                {formatDate(selected.created_at, true)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F3] p-4 text-sm leading-relaxed text-[#1F2421]">
              {selected.message}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  `Re: ${selected.subject || 'Your inquiry to Janaseva Ashrama'}`
                )}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white"
              >
                <Mail className="h-3.5 w-3.5" />
                Reply via Email
              </a>
              <button
                type="button"
                onClick={() =>
                  updateMessage(selected.id, { status: 'resolved' })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4332] px-4 py-2 text-xs font-semibold text-[#1B4332]"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
