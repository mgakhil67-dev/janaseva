'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/format';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/messages');
      const json = await res.json();
      setMessages(json.messages || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleToggleStatus = async (msg) => {
    const next = msg.status === 'unread' ? 'resolved' : 'unread';
    await fetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: msg.id, status: next }),
    });
    await loadMessages();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact message permanently?')) return;
    await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await loadMessages();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Contact Messages
        </h1>
        <p className="text-sm text-[#525B56]">
          Respond to inquiries, mark messages as resolved, or remove spam.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#1B4332]" />
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3C9B2] bg-white p-10 text-center text-sm text-[#525B56]">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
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
                    {msg.phone ? ` • ${msg.phone}` : ''}) on{' '}
                    {formatDate(msg.created_at, true)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(msg)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4332] px-4 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {msg.status === 'unread' ? 'Mark Resolved' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-[#FAF8F3] p-4 text-sm leading-relaxed text-[#1F2421]">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
