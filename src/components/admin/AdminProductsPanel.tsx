import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { Category, Product } from '../../types';
import { ResilientImage } from '../ResilientImage';

interface AdminProductsPanelProps {
  token: string;
  products: Product[];
  categories: Category[];
  currencySymbol: string;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface ProductFormState {
  id?: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  price: string;
  sale_price: string;
  stock: string;
  description: string;
  images: string[];
  sizesText: string;
  colorsText: string;
  tagsText: string;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  is_published: boolean;
}

export const AdminProductsPanel: React.FC<AdminProductsPanelProps> = ({
  token,
  products,
  categories,
  currencySymbol,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [form, setForm] = useState<ProductFormState>({
    name: '',
    slug: '',
    sku: '',
    category_id: categories[0]?.id || 1,
    price: '',
    sale_price: '',
    stock: '10',
    description: '',
    images: [],
    sizesText: '',
    colorsText: '',
    tagsText: '',
    is_featured: false,
    is_new: true,
    is_bestseller: false,
    is_published: true,
  });

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.category_name || '').toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setForm({
      name: '',
      slug: '',
      sku: `MRM-${Math.floor(1000 + Math.random() * 9000)}`,
      category_id: categories[0]?.id || 1,
      price: '',
      sale_price: '',
      stock: '20',
      description: '',
      images: [],
      sizesText: '',
      colorsText: '',
      tagsText: '',
      is_featured: false,
      is_new: true,
      is_bestseller: false,
      is_published: true,
    });
    setNewImageUrl('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      category_id: p.category_id,
      price: String(p.price),
      sale_price: p.sale_price !== null ? String(p.sale_price) : '',
      stock: String(p.stock),
      description: p.description,
      images: [...p.images],
      sizesText: p.sizes.join(', '),
      colorsText: p.colors.join(', '),
      tagsText: p.tags.join(', '),
      is_featured: p.is_featured,
      is_new: p.is_new,
      is_bestseller: p.is_bestseller,
      is_published: p.is_published,
    });
    setNewImageUrl('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onToast('Image must be 3MB or smaller', 'error');
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ dataUrl: reader.result }),
        });
        const data = await res.json();
        if (!res.ok) {
          onToast(data.error || 'Upload failed', 'error');
        } else {
          setForm((prev) => ({ ...prev, images: [...prev.images, data.url] }));
          onToast('Image uploaded');
        }
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const next = [...prev.images];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, images: next };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const splitList = (txt: string) =>
        txt
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        sku: form.sku,
        category_id: Number(form.category_id),
        price: Number(form.price),
        sale_price: form.sale_price.trim() !== '' ? Number(form.sale_price) : null,
        stock: Number(form.stock),
        description: form.description,
        images: form.images,
        sizes: splitList(form.sizesText),
        colors: splitList(form.colorsText),
        tags: splitList(form.tagsText),
        is_featured: form.is_featured,
        is_new: form.is_new,
        is_bestseller: form.is_bestseller,
        is_published: form.is_published,
      };

      const url = form.id ? `/api/admin/products/${form.id}` : '/api/admin/products';
      const method = form.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onToast(data.error || 'Unable to save product', 'error');
        return;
      }
      onToast(form.id ? 'Product updated' : 'Product created');
      setModalOpen(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}/duplicate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      onToast('Product duplicated (unpublished draft)');
      await onRefresh();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      onToast('Product deleted');
      setDeleteTarget(null);
      await onRefresh();
    }
  };

  const handleBulk = async (action: 'publish' | 'unpublish' | 'delete') => {
    if (selectedIds.length === 0) return;
    const res = await fetch('/api/admin/products/bulk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ids: selectedIds, action }),
    });
    if (res.ok) {
      setSelectedIds([]);
      onToast(`Bulk ${action} completed`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#7B828A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, SKU, or category..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E2DA] rounded-md"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D94B2B] text-white text-xs font-semibold rounded-md hover:bg-[#B83B1F] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {selectedIds.length > 0 && (
        <div className="bg-[#141619] text-white px-4 py-2.5 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
          <span>{selectedIds.length} selected</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => handleBulk('publish')} className="px-3 py-1 bg-white/15 rounded hover:bg-white/25">
              Publish
            </button>
            <button type="button" onClick={() => handleBulk('unpublish')} className="px-3 py-1 bg-white/15 rounded hover:bg-white/25">
              Unpublish
            </button>
            <button type="button" onClick={() => handleBulk('delete')} className="px-3 py-1 bg-red-600 rounded hover:bg-red-700">
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E6E2DA] rounded-lg overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF9F7] border-b border-[#E6E2DA] text-xs uppercase tracking-wider text-[#5A616A]">
            <tr>
              <th className="p-3 w-10">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])}
                />
              </th>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF9F7]/60">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={(e) =>
                      setSelectedIds((prev) =>
                        e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                      )
                    }
                  />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-9 rounded bg-[#F2EFE9] overflow-hidden shrink-0">
                      <ResilientImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#141619] truncate max-w-[240px]">{p.name}</p>
                      <p className="text-xs font-mono-num text-[#7B828A]">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-xs text-[#3A4047]">{p.category_name}</td>
                <td className="p-3 tabular-nums text-xs font-semibold text-[#141619]">
                  {currencySymbol} {(p.sale_price ?? p.price).toLocaleString()}
                  {p.sale_price !== null && (
                    <span className="block text-[11px] text-[#7B828A] line-through">
                      {currencySymbol} {p.price.toLocaleString()}
                    </span>
                  )}
                </td>
                <td className="p-3 tabular-nums text-xs font-semibold">
                  <span className={p.stock <= 8 ? 'text-red-600' : 'text-[#141619]'}>{p.stock}</span>
                </td>
                <td className="p-3 text-xs">
                  <span className={p.is_published ? 'text-emerald-700 font-semibold' : 'text-[#7B828A]'}>
                    {p.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Edit"
                      className="p-1.5 text-[#3A4047] hover:text-[#141619] hover:bg-[#F2EFE9] rounded"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(p.id)}
                      title="Duplicate"
                      className="p-1.5 text-[#3A4047] hover:text-[#141619] hover:bg-[#F2EFE9] rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      title="Delete"
                      className="p-1.5 text-[#3A4047] hover:text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#141619]">Delete Product?</h3>
            <p className="text-sm text-[#5A616A]">
              Are you sure you want to remove <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#E6E2DA] rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteTarget.id)}
                className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
              <h3 className="text-lg font-bold text-[#141619]">
                {form.id ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 hover:bg-[#FAF9F7] rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Sale Price</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sale_price}
                    onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug (Auto if empty)</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>

              {/* Images Upload & Reorder */}
              <div className="space-y-2 border-t border-[#F0EDE6] pt-3">
                <label className="block text-xs font-semibold">Product Images</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Paste image URL..."
                    className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setForm((prev) => ({ ...prev, images: [...prev.images, newImageUrl.trim()] }));
                      setNewImageUrl('');
                    }}
                    className="px-3 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md"
                  >
                    Add URL
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F2EFE9] border border-[#E6E2DA] text-xs font-semibold rounded-md cursor-pointer hover:bg-[#E6E2DA]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileUpload} />
                  </label>
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    {form.images.map((img, i) => (
                      <div key={`${img}-${i}`} className="border border-[#E6E2DA] rounded-md p-1.5 bg-[#FAF9F7] space-y-1">
                        <div className="aspect-[4/3] rounded overflow-hidden bg-white">
                          <ResilientImage src={img} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex gap-1">
                            <button type="button" onClick={() => moveImage(i, -1)} className="p-1 hover:bg-white rounded">
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button type="button" onClick={() => moveImage(i, 1)} className="p-1 hover:bg-white rounded">
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))}
                            className="p-1 text-red-600 hover:bg-white rounded"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Variations & Tags */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Sizes / Options</label>
                  <input
                    type="text"
                    value={form.sizesText}
                    onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                    placeholder="S, M, L"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Colors / Shades</label>
                  <input
                    type="text"
                    value={form.colorsText}
                    onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                    placeholder="Red, Navy"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tags</label>
                  <input
                    type="text"
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    placeholder="cricket, gift"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-xs font-medium">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
                  <span>Published</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                  <span>Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} />
                  <span>New Arrival</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_bestseller} onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })} />
                  <span>Best Seller</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E6E2DA]">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-semibold border border-[#E6E2DA] rounded-md">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-[#D94B2B] text-white rounded-md hover:bg-[#B83B1F]"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
