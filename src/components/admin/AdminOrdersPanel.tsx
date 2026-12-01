import React, { useState } from 'react';
import { Download, Eye, Printer, Search, X } from 'lucide-react';
import { Order, OrderStatus, PaymentStatus } from '../../types';

interface AdminOrdersPanelProps {
  token: string;
  orders: Order[];
  currencySymbol: string;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Paid', 'Failed', 'Refunded'];

export const AdminOrdersPanel: React.FC<AdminOrdersPanelProps> = ({
  token,
  orders,
  currencySymbol,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('Order Received');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('Pending');
  const [editTracking, setEditTracking] = useState('');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.order_status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.toLowerCase().includes(q)
    );
  });

  const openOrder = (o: Order) => {
    setActiveOrder(o);
    setEditStatus(o.order_status);
    setEditPaymentStatus(o.payment_status);
    setEditTracking(o.shipping_tracking || '');
    setEditInternalNotes(o.internal_notes || '');
  };

  const saveOrderUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${activeOrder.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_status: editStatus,
          payment_status: editPaymentStatus,
          shipping_tracking: editTracking,
          internal_notes: editInternalNotes,
        }),
      });
      if (res.ok) {
        onToast(`Order ${activeOrder.order_number} updated`);
        setActiveOrder(null);
        await onRefresh();
      } else {
        onToast('Unable to update order', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    const res = await fetch('/api/admin/orders/export/csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      onToast('Export failed', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mrm-store-orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-[#7B828A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, name, phone..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E2DA] rounded-md"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-white border border-[#E6E2DA] rounded-md"
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B] transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E2DA] rounded-lg p-12 text-center text-sm text-[#5A616A]">
          No customer orders match your current filter. Real orders placed at checkout will appear here.
        </div>
      ) : (
        <div className="bg-white border border-[#E6E2DA] rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF9F7] border-b border-[#E6E2DA] text-xs uppercase tracking-wider text-[#5A616A]">
              <tr>
                <th className="p-3">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Total</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6]">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-[#FAF9F7]/60">
                  <td className="p-3 font-mono-num text-xs font-bold text-[#141619]">{o.order_number}</td>
                  <td className="p-3">
                    <p className="font-semibold text-[#141619]">{o.customer_name}</p>
                    <p className="text-xs text-[#5A616A] tabular-nums">{o.customer_phone}</p>
                  </td>
                  <td className="p-3 text-xs text-[#5A616A] tabular-nums">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-xs font-bold tabular-nums text-[#141619]">
                    {currencySymbol} {o.total.toLocaleString()}
                  </td>
                  <td className="p-3 text-xs">
                    <span className="font-medium text-[#141619]">{o.payment_status}</span>
                    <span className="block text-[11px] text-[#7B828A] uppercase">{o.payment_method}</span>
                  </td>
                  <td className="p-3 text-xs font-semibold text-[#D94B2B]">{o.order_status}</td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => openOrder(o)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FAF9F7] border border-[#E6E2DA] rounded text-xs font-semibold hover:bg-[#141619] hover:text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Management & Printable Invoice Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[#E6E2DA] pb-3">
              <div>
                <h3 className="text-lg font-bold font-mono-num text-[#141619]">{activeOrder.order_number}</h3>
                <p className="text-xs text-[#5A616A]">Placed {new Date(activeOrder.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E6E2DA] rounded text-xs font-semibold hover:bg-[#FAF9F7]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice</span>
                </button>
                <button type="button" onClick={() => setActiveOrder(null)} className="p-1.5 hover:bg-[#FAF9F7] rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs bg-[#FAF9F7] p-4 rounded-lg border border-[#E6E2DA]">
              <div className="space-y-1">
                <p className="font-bold text-[#141619] uppercase tracking-wider">Customer</p>
                <p className="text-sm font-semibold">{activeOrder.customer_name}</p>
                <p>{activeOrder.customer_phone}</p>
                {activeOrder.customer_email && <p>{activeOrder.customer_email}</p>}
              </div>
              <div className="space-y-1">
                <p className="font-bold text-[#141619] uppercase tracking-wider">Delivery Address</p>
                <p>{activeOrder.address}</p>
                <p>
                  {activeOrder.city} {activeOrder.state} {activeOrder.postal_code}
                </p>
                {activeOrder.notes && <p className="italic text-[#5A616A]">Note: {activeOrder.notes}</p>}
              </div>
            </div>

            <div className="border border-[#E6E2DA] rounded-lg divide-y divide-[#F0EDE6]">
              {activeOrder.items.map((it, idx) => (
                <div key={idx} className="p-3 flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#141619]">{it.name}</p>
                    <p className="text-[#5A616A]">
                      SKU {it.sku} · Qty {it.quantity}
                      {it.selectedSize ? ` · ${it.selectedSize}` : ''}
                      {it.selectedColor ? ` · ${it.selectedColor}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {currencySymbol} {(it.price * it.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="p-3 bg-[#FAF9F7] flex justify-between text-sm font-bold text-[#141619]">
                <span>Total ({activeOrder.payment_method.toUpperCase()})</span>
                <span className="tabular-nums">{currencySymbol} {activeOrder.total.toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={saveOrderUpdate} className="space-y-4 border-t border-[#E6E2DA] pt-4 no-print">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Order Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Status</label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Courier / Shipping Tracking Reference</label>
                <input
                  type="text"
                  value={editTracking}
                  onChange={(e) => setEditTracking(e.target.value)}
                  placeholder="e.g. TCS-8941220"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Internal Staff Notes</label>
                <textarea
                  rows={2}
                  value={editInternalNotes}
                  onChange={(e) => setEditInternalNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setActiveOrder(null)} className="px-4 py-2 text-xs font-semibold border border-[#E6E2DA] rounded-md">
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-[#D94B2B] text-white rounded-md hover:bg-[#B83B1F]"
                >
                  {saving ? 'Updating...' : 'Save Order Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
