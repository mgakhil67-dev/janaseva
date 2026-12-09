'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { GALLERY_CATEGORY_NAMES } from '@/lib/validation';

export default function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: GALLERY_CATEGORY_NAMES[0],
    image_url: '',
    storage_path: '',
  });

  const loadGallery = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/gallery');
      const json = await res.json();
      setItems(json.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'gallery-images');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image_url) {
      setError('Please upload an image first.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to add gallery photo.');
      } else {
        setForm({
          title: '',
          description: '',
          category: GALLERY_CATEGORY_NAMES[0],
          image_url: '',
          storage_path: '',
        });
        await loadGallery();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this photograph from the gallery?')) return;
    await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    await loadGallery();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Gallery Management
        </h1>
        <p className="text-sm text-[#525B56]">
          Upload consented Ashrama photographs to Supabase Storage with captions
          and categories.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm"
      >
        <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
          Upload New Photograph
        </h2>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#1F2421]">
              Photo Title / Caption *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="E.g. Evening Study Session"
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1F2421]">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
            >
              {GALLERY_CATEGORY_NAMES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1F2421]">
            Description (Optional)
          </label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief context for this photo..."
            className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-xs font-semibold text-[#1B4332] hover:bg-[#F2EDE2]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>
              {uploading ? 'Uploading to Storage...' : 'Choose Image File'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {form.image_url && (
            <img
              src={form.image_url}
              alt="Preview"
              className="h-12 w-16 rounded-lg border object-cover"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#133024] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Publish to Gallery
        </button>
      </form>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#1B4332]" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3C9B2] bg-white p-10 text-center text-sm text-[#525B56]">
          No gallery photographs uploaded yet.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm"
            >
              <img
                src={item.image_url}
                alt={item.title}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-4">
                <span className="inline-block rounded-full bg-[#F2EDE2] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                  {item.category}
                </span>
                <h3 className="mt-2 font-serif text-xl font-bold text-[#1F2421]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-1 text-xs text-[#525B56]">
                    {item.description}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Photo
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
