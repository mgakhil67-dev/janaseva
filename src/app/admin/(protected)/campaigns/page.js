'use client';

import { useEffect, useState } from 'react';
import { Archive, Loader2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { formatINR } from '@/lib/format';

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    target_amount: '',
    image_url: '',
    storage_path: '',
    status: 'active',
  });

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/campaigns');
      const json = await res.json();
      setCampaigns(json.campaigns || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'campaign-images');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Image upload failed.');
      } else {
        setForm((prev) => ({
          ...prev,
          image_url: json.url,
          storage_path: json.path,
        }));
      }
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      target_amount: '',
      image_url: '',
      storage_path: '',
      status: 'active',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const endpoint = editingId
        ? `/api/admin/campaigns/${editingId}`
        : '/api/admin/campaigns';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not save campaign.');
      } else {
        resetForm();
        await loadCampaigns();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (camp) => {
    setEditingId(camp.id);
    setForm({
      title: camp.title,
      description: camp.description,
      target_amount: String(camp.target_amount),
      image_url: camp.image_url || '',
      storage_path: camp.storage_path || '',
      status: camp.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`/api/admin/campaigns/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadCampaigns();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this campaign permanently?')) return;
    await fetch(`/api/admin/campaigns/${id}`, { method: 'DELETE' });
    await loadCampaigns();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Campaign Management
        </h1>
        <p className="text-sm text-[#525B56]">
          Create, edit, activate, pause, complete, or archive fundraising
          campaigns.
        </p>
      </div>

      {/* Create / Edit Campaign Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
            {editingId ? 'Edit Campaign' : 'Create New Campaign'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[#525B56] hover:text-[#1F2421]"
            >
              Cancel Editing
            </button>
          )}
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#1F2421]">
              Campaign Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="E.g. Annual School Kits for 25 Children"
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1F2421]">
              Target Goal (INR) *
            </label>
            <input
              type="number"
              min="100"
              required
              value={form.target_amount}
              onChange={(e) =>
                setForm({ ...form, target_amount: e.target.value })
              }
              placeholder="50000"
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1F2421]">
            Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe how funds raised will support the children..."
            className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#1F2421]">
              Campaign Image (JPEG/PNG/WebP, max 5MB)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F2EDE2]">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {form.image_url && (
                <span className="truncate text-xs text-emerald-700">
                  Image ready
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1F2421]">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#133024] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {editingId ? 'Save Changes' : 'Create Campaign'}
        </button>
      </form>

      {/* Campaign List */}
      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#1B4332]" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3C9B2] bg-white p-10 text-center text-sm text-[#525B56]">
          No campaigns created yet. Use the form above to launch your first
          campaign.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((camp) => {
            const target = Number(camp.target_amount || 1);
            const raised = Number(camp.amount_raised || 0);
            const pct = Math.min(100, Math.round((raised / target) * 100));
            return (
              <div
                key={camp.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm"
              >
                {camp.image_url && (
                  <img
                    src={camp.image_url}
                    alt={camp.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl font-bold text-[#1F2421]">
                      {camp.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        camp.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : camp.status === 'paused'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-xs text-[#525B56]">
                    {camp.description}
                  </p>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs font-semibold text-[#1B4332]">
                      <span>
                        {formatINR(raised)} / {formatINR(target)}
                      </span>
                      <span>
                        {pct}% ({camp.donations_count || 0} donations)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F2EDE2]">
                      <div
                        className="h-full rounded-full bg-[#1B4332]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EFEAE0] pt-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(camp)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCD4C0] px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAF8F3]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <select
                      value={camp.status}
                      onChange={(e) =>
                        handleStatusChange(camp.id, e.target.value)
                      }
                      aria-label="Campaign Status"
                      className="rounded-lg border border-[#DCD4C0] bg-[#FAF8F3] px-2 py-1.5 text-xs font-medium"
                    >
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(camp.id, 'archived')}
                      title="Archive campaign"
                      className="rounded-lg border border-[#DCD4C0] p-1.5 text-[#525B56] hover:bg-[#FAF8F3]"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(camp.id)}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
