'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEFAULT_ORG_SETTINGS } from '@/constants/site';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(DEFAULT_ORG_SETTINGS);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const [docForm, setDocForm] = useState({
    title: '',
    document_type: 'registration',
    description: '',
    published_year: '',
    file_url: '',
    storage_path: '',
    is_verified: true,
  });
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [setRes, docRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/documents'),
      ]);
      const setJson = await setRes.json();
      const docJson = await docRes.json();
      if (setJson.settings) {
        setSettings({
          ...DEFAULT_ORG_SETTINGS,
          ...setJson.settings,
          social_links: {
            facebook: '',
            instagram: '',
            youtube: '',
            ...(setJson.settings.social_links || {}),
          },
        });
      }
      setDocuments(docJson.documents || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'org-assets');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Logo upload failed.');
      } else {
        setSettings((prev) => ({ ...prev, logo_url: json.url }));
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setError('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to save settings.');
      } else {
        setSavedMsg('Website settings saved to Supabase.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'transparency-docs');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Document upload failed.');
      } else {
        setDocForm((prev) => ({
          ...prev,
          file_url: json.url,
          storage_path: json.path,
        }));
      }
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (!docForm.file_url) {
      setError('Please upload a PDF or image document first.');
      return;
    }
    const res = await fetch('/api/admin/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(docForm),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Failed to save document.');
    } else {
      setDocForm({
        title: '',
        document_type: 'registration',
        description: '',
        published_year: '',
        file_url: '',
        storage_path: '',
        is_verified: true,
      });
      await loadAll();
    }
  };

  const handleToggleDocumentPublish = async (doc) => {
    await fetch('/api/admin/documents', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: doc.id, is_verified: !doc.is_verified }),
    });
    await loadAll();
  };

  const handleDeleteDocument = async (id) => {
    if (!confirm('Remove this transparency document?')) return;
    await fetch(`/api/admin/documents?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await loadAll();
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1F2421]">
          Website Settings &amp; Transparency Documents
        </h1>
        <p className="text-sm text-[#525B56]">
          Manage public contact details, Regd. Office, About narratives, social
          links, and verified registration/financial documents.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Organization Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm"
      >
        <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
          General &amp; Contact Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold">
              Organization Name
            </label>
            <input
              type="text"
              required
              value={settings.organization_name || ''}
              onChange={(e) =>
                setSettings({ ...settings, organization_name: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Tagline</label>
            <input
              type="text"
              value={settings.tagline || ''}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold">Phone Number</label>
            <input
              type="text"
              value={settings.phone || ''}
              onChange={(e) =>
                setSettings({ ...settings, phone: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={settings.whatsapp_number || ''}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp_number: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Email Address</label>
            <input
              type="email"
              value={settings.email || ''}
              onChange={(e) =>
                setSettings({ ...settings, email: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold">
              Ashrama Address
            </label>
            <textarea
              rows={2}
              value={settings.address || ''}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">
              Regd. Office (Form 10AC)
            </label>
            <textarea
              rows={2}
              value={settings.regd_office || ''}
              onChange={(e) =>
                setSettings({ ...settings, regd_office: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold">Visiting Hours</label>
            <input
              type="text"
              value={settings.visiting_hours || ''}
              onChange={(e) =>
                setSettings({ ...settings, visiting_hours: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">
              Google Maps Link URL
            </label>
            <input
              type="url"
              value={settings.maps_url || ''}
              onChange={(e) =>
                setSettings({ ...settings, maps_url: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold">
              Organization Logo
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2 text-xs font-semibold text-[#1B4332]">
                {uploadingLogo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>Upload Logo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {settings.logo_url && (
                <img
                  src={settings.logo_url}
                  alt="Logo preview"
                  className="h-10 w-10 rounded-full border object-cover"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold">
              Google Maps Embed URL (Optional iframe src)
            </label>
            <input
              type="url"
              value={settings.map_embed_url || ''}
              onChange={(e) =>
                setSettings({ ...settings, map_embed_url: e.target.value })
              }
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold">About Text</label>
          <textarea
            rows={3}
            value={settings.about_text || ''}
            onChange={(e) =>
              setSettings({ ...settings, about_text: e.target.value })
            }
            className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold">History</label>
            <textarea
              rows={3}
              value={settings.history_text || ''}
              onChange={(e) =>
                setSettings({ ...settings, history_text: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Mission</label>
            <textarea
              rows={3}
              value={settings.mission_text || ''}
              onChange={(e) =>
                setSettings({ ...settings, mission_text: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Vision</label>
            <textarea
              rows={3}
              value={settings.vision_text || ''}
              onChange={(e) =>
                setSettings({ ...settings, vision_text: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-semibold">Facebook URL</label>
            <input
              type="url"
              value={settings.social_links?.facebook || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  social_links: {
                    ...settings.social_links,
                    facebook: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Instagram URL</label>
            <input
              type="url"
              value={settings.social_links?.instagram || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  social_links: {
                    ...settings.social_links,
                    instagram: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">YouTube URL</label>
            <input
              type="url"
              value={settings.social_links?.youtube || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  social_links: {
                    ...settings.social_links,
                    youtube: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-[#E5DEC9] bg-[#FAF8F3] p-4">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#1F2421]">
            <input
              type="checkbox"
              checked={Boolean(settings.tax_exemption_enabled)}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  tax_exemption_enabled: e.target.checked,
                })
              }
              className="h-4 w-4 rounded"
            />
            <span>
              Organization holds verified 80G / tax-exemption eligibility
            </span>
          </label>
          {settings.tax_exemption_enabled && (
            <input
              type="text"
              value={settings.tax_exemption_details || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  tax_exemption_details: e.target.value,
                })
              }
              placeholder="Verified Registration & 80G Approval Reference Number"
              className="w-full rounded-xl border border-[#DCD4C0] bg-white px-4 py-2.5 text-sm"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#133024] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4 text-[#E9D9B3]" />
          )}
          Save Website Settings
        </button>
      </form>

      {/* Transparency Documents Management */}
      <div className="space-y-5 rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
            Transparency Document Management
          </h2>
          <p className="text-xs text-[#525B56]">
            Upload, verify, publish/unpublish, and remove official registration
            certificates and financial reports (PDF/JPG/PNG, max 10MB).
          </p>
        </div>

        <form
          onSubmit={handleAddDocument}
          className="grid gap-4 rounded-xl border border-[#EFEAE0] bg-[#FAF8F3] p-4 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold">Document Title *</label>
            <input
              type="text"
              required
              value={docForm.title}
              onChange={(e) =>
                setDocForm({ ...docForm, title: e.target.value })
              }
              placeholder="E.g. Form 10AC Registration Certificate"
              className="mt-1 w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Type *</label>
            <select
              value={docForm.document_type}
              onChange={(e) =>
                setDocForm({ ...docForm, document_type: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-sm"
            >
              <option value="registration">Registration</option>
              <option value="financial_report">Financial Report</option>
              <option value="compliance">Compliance / Certification</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">
              Published Year (Optional)
            </label>
            <input
              type="text"
              value={docForm.published_year}
              onChange={(e) =>
                setDocForm({ ...docForm, published_year: e.target.value })
              }
              placeholder="2025-26"
              className="mt-1 w-full rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">File *</label>
            <div className="mt-1 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DCD4C0] bg-white px-3 py-2 text-xs font-semibold text-[#1B4332]">
                {uploadingDoc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploadingDoc ? 'Uploading...' : 'Upload PDF/Image'}</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={handleDocUpload}
                  className="hidden"
                />
              </label>
              {docForm.file_url && (
                <span className="text-xs text-emerald-700">Uploaded</span>
              )}
            </div>
          </div>
          <div className="sm:col-span-2 flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-[#1F2421]">
              <input
                type="checkbox"
                checked={docForm.is_verified}
                onChange={(e) =>
                  setDocForm({ ...docForm, is_verified: e.target.checked })
                }
              />
              <span>Publish &amp; mark verified immediately</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Save Document
            </button>
          </div>
        </form>

        <div className="divide-y divide-[#F2EDE2]">
          {documents.length === 0 ? (
            <p className="py-4 text-xs text-[#525B56]">
              No transparency documents uploaded yet.
            </p>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-[#1B4332]" />
                  <div>
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#1B4332] hover:underline"
                    >
                      {doc.title}
                    </a>
                    <p className="text-xs text-[#525B56]">
                      {doc.document_type.replace('_', ' ')}
                      {doc.published_year ? ` • ${doc.published_year}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleDocumentPublish(doc)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      doc.is_verified
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {doc.is_verified ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublished
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
