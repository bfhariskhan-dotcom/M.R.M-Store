import React, { useState } from 'react';
import { Edit3, KeyRound, Plus, Trash2, Upload } from 'lucide-react';
import { Category, SiteContent, StoreSettings } from '../../types';
import { ResilientImage } from '../ResilientImage';

interface AdminCategoriesPanelProps {
  token: string;
  categories: Category[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminCategoriesPanel: React.FC<AdminCategoriesPanelProps> = ({
  token,
  categories,
  onRefresh,
  onToast,
}) => {
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ dataUrl: reader.result }),
      });
      const data = await res.json();
      if (res.ok) setEditing({ ...editing, image: data.url });
      else onToast(data.error || 'Upload failed', 'error');
    };
    reader.readAsDataURL(file);
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const url = editing.id ? `/api/admin/categories/${editing.id}` : '/api/admin/categories';
    const method = editing.id ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: editing.name,
        slug: editing.slug,
        description: editing.description || '',
        image: editing.image || '',
        sort_order: Number(editing.sort_order || 0),
        is_visible: editing.is_visible ?? true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error || 'Could not save category', 'error');
      return;
    }
    onToast('Category saved');
    setEditing(null);
    await onRefresh();
  };

  const deleteCategory = async (id: number) => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) onToast(data.error || 'Cannot delete category', 'error');
    else {
      onToast('Category deleted');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setEditing({ name: '', slug: '', description: '', image: '', sort_order: categories.length + 1, is_visible: true })}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#D94B2B] text-white text-xs font-semibold rounded-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((c) => (
          <div key={c.id} className="bg-white border border-[#E6E2DA] rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F2EFE9]">
              <ResilientImage src={c.image} alt={c.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#141619]">{c.name}</h3>
                  <span className="text-xs text-[#7B828A] tabular-nums">Order {c.sort_order}</span>
                </div>
                <p className="text-xs text-[#5A616A] mt-1 line-clamp-2">{c.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#F0EDE6] text-xs">
                <span className={c.is_visible ? 'text-emerald-700 font-semibold' : 'text-[#7B828A]'}>
                  {c.is_visible ? 'Visible' : 'Hidden'}
                </span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setEditing(c)} className="p-1.5 hover:bg-[#FAF9F7] rounded">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => deleteCategory(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <form onSubmit={saveCategory} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#141619]">{editing.id ? 'Edit Category' : 'New Category'}</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.image || ''}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  className="flex-1 px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
                <label className="px-3 py-2 bg-[#F2EFE9] border border-[#E6E2DA] rounded-md text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleUpload} />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-semibold mb-1">Sort Order</label>
                <input
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_visible ?? true}
                  onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })}
                />
                <span>Visible on Storefront</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs font-semibold border border-[#E6E2DA] rounded-md">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#D94B2B] text-white rounded-md">
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

interface AdminContentPanelProps {
  token: string;
  content: SiteContent;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminContentPanel: React.FC<AdminContentPanelProps> = ({
  token,
  content,
  onRefresh,
  onToast,
}) => {
  const [draft, setDraft] = useState<SiteContent>(content);
  const [saving, setSaving] = useState(false);

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        onToast('Website content updated');
        await onRefresh();
      } else {
        onToast('Failed to update content', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={saveContent} className="space-y-6">
      {/* Announcement */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#141619]">Top Announcement Banner</h3>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={draft.announcement.enabled}
              onChange={(e) =>
                setDraft({ ...draft, announcement: { ...draft.announcement, enabled: e.target.checked } })
              }
            />
            <span>Enabled</span>
          </label>
        </div>
        <input
          type="text"
          value={draft.announcement.text}
          onChange={(e) => setDraft({ ...draft, announcement: { ...draft.announcement, text: e.target.value } })}
          className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
        />
      </div>

      {/* Hero Slides */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#141619]">Hero Slider Banners</h3>
        <div className="space-y-4">
          {draft.heroSlides.map((slide, idx) => (
            <div key={slide.id} className="p-4 border border-[#E6E2DA] rounded-lg bg-[#FAF9F7] space-y-3">
              <p className="text-xs font-bold text-[#D94B2B]">Slide {idx + 1}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={slide.kicker}
                  onChange={(e) => {
                    const next = [...draft.heroSlides];
                    next[idx] = { ...slide, kicker: e.target.value };
                    setDraft({ ...draft, heroSlides: next });
                  }}
                  placeholder="Kicker"
                  className="px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded"
                />
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => {
                    const next = [...draft.heroSlides];
                    next[idx] = { ...slide, ctaLabel: e.target.value };
                    setDraft({ ...draft, heroSlides: next });
                  }}
                  placeholder="Button Label"
                  className="px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded"
                />
              </div>
              <input
                type="text"
                value={slide.title}
                onChange={(e) => {
                  const next = [...draft.heroSlides];
                  next[idx] = { ...slide, title: e.target.value };
                  setDraft({ ...draft, heroSlides: next });
                }}
                placeholder="Headline"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E6E2DA] rounded"
              />
              <input
                type="text"
                value={slide.subtitle}
                onChange={(e) => {
                  const next = [...draft.heroSlides];
                  next[idx] = { ...slide, subtitle: e.target.value };
                  setDraft({ ...draft, heroSlides: next });
                }}
                placeholder="Subtitle"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={slide.ctaLink}
                  onChange={(e) => {
                    const next = [...draft.heroSlides];
                    next[idx] = { ...slide, ctaLink: e.target.value };
                    setDraft({ ...draft, heroSlides: next });
                  }}
                  placeholder="Link e.g. /category/stationery"
                  className="px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded"
                />
                <input
                  type="text"
                  value={slide.image}
                  onChange={(e) => {
                    const next = [...draft.heroSlides];
                    next[idx] = { ...slide, image: e.target.value };
                    setDraft({ ...draft, heroSlides: next });
                  }}
                  placeholder="Banner Image URL"
                  className="px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* About & Policies */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#141619]">About Us & Store Policies</h3>
        <div>
          <label className="block text-xs font-semibold mb-1">About Heading</label>
          <input
            type="text"
            value={draft.about.heading}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })}
            className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">About Story</label>
          <textarea
            rows={3}
            value={draft.about.story}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, story: e.target.value } })}
            className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Shipping Policy</label>
            <textarea
              rows={3}
              value={draft.policies.shipping}
              onChange={(e) => setDraft({ ...draft, policies: { ...draft.policies, shipping: e.target.value } })}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Return & Exchange Policy</label>
            <textarea
              rows={3}
              value={draft.policies.returns}
              onChange={(e) => setDraft({ ...draft, policies: { ...draft.policies, returns: e.target.value } })}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#D94B2B] text-white text-xs font-semibold rounded-md hover:bg-[#B83B1F]"
        >
          {saving ? 'Saving Content...' : 'Save Website Content'}
        </button>
      </div>
    </form>
  );
};

interface AdminSettingsPanelProps {
  token: string;
  settings: StoreSettings;
  isDefaultPassword: boolean;
  onPasswordChanged: () => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminSettingsPanel: React.FC<AdminSettingsPanelProps> = ({
  token,
  settings,
  isDefaultPassword,
  onPasswordChanged,
  onRefresh,
  onToast,
}) => {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        onToast('Store settings saved');
        await onRefresh();
      } else {
        onToast('Failed to save settings', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || 'Could not change password', 'error');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      onPasswordChanged();
      onToast('Admin password updated securely');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={saveSettings} className="bg-white border border-[#E6E2DA] rounded-lg p-6 space-y-5">
        <h3 className="text-base font-bold text-[#141619]">Store Configuration & Payments</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Store Name</label>
            <input
              type="text"
              value={draft.storeName}
              onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Logo URL</label>
            <input
              type="text"
              value={draft.logoUrl}
              onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number (Country Code)</label>
            <input
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Address</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Shop Address</label>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Flat Shipping Fee ({draft.currency})</label>
            <input
              type="number"
              value={draft.shippingFee}
              onChange={(e) => setDraft({ ...draft, shippingFee: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Free Shipping Threshold ({draft.currency})</label>
            <input
              type="number"
              value={draft.freeShippingThreshold}
              onChange={(e) => setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook URL</label>
            <input
              type="text"
              value={draft.socialLinks?.facebook || ''}
              onChange={(e) =>
                setDraft({ ...draft, socialLinks: { ...draft.socialLinks, facebook: e.target.value } })
              }
              className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram URL</label>
            <input
              type="text"
              value={draft.socialLinks?.instagram || ''}
              onChange={(e) =>
                setDraft({ ...draft, socialLinks: { ...draft.socialLinks, instagram: e.target.value } })
              }
              className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">TikTok URL</label>
            <input
              type="text"
              value={draft.socialLinks?.tiktok || ''}
              onChange={(e) =>
                setDraft({ ...draft, socialLinks: { ...draft.socialLinks, tiktok: e.target.value } })
              }
              className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-semibold">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.codEnabled}
              onChange={(e) => setDraft({ ...draft, codEnabled: e.target.checked })}
            />
            <span>Cash on Delivery Enabled</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.maintenanceMode}
              onChange={(e) => setDraft({ ...draft, maintenanceMode: e.target.checked })}
            />
            <span>Maintenance Mode</span>
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B]">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Security & Change Admin Password */}
      <div className="bg-white border border-[#E6E2DA] rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#D94B2B]" />
          <h3 className="text-base font-bold text-[#141619]">Admin Password & Security</h3>
        </div>
        {isDefaultPassword && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3">
            The temporary development password (0000) is currently active. Replace it with a strong password (minimum 6
            characters) before deploying your live storefront.
          </p>
        )}
        <form onSubmit={handleChangePassword} className="grid sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
          </div>
          <button
            type="submit"
            disabled={changingPw}
            className="py-2.5 px-4 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B]"
          >
            {changingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};
