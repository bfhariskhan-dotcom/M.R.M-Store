import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, Package, Search, XCircle } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { useStore } from '../context/StoreContext';
import { trackStoreOrder } from '../services/storeApi';

const TRACKING_STEPS: OrderStatus[] = [
  'Order Received',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const TrackOrderPage: React.FC = () => {
  const { settings } = useStore();
  const location = useLocation();
  const prefill = location.state as { orderNumber?: string; verification?: string } | null;

  const [orderNumber, setOrderNumber] = useState(prefill?.orderNumber || '');
  const [verification, setVerification] = useState(prefill?.verification || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLookup = async (ordNo: string, verif: string) => {
    setError('');
    setLoading(true);
    try {
      const found = await trackStoreOrder(ordNo, verif);
      if (!found) {
        setOrder(null);
        setError('Unable to locate order. Please verify your order number and phone/email.');
      } else {
        setOrder(found);
      }
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (prefill?.orderNumber && prefill?.verification) {
      performLookup(prefill.orderNumber, prefill.verification);
    }
  }, [prefill?.orderNumber, prefill?.verification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, verification);
  };

  const activeIdx = order ? TRACKING_STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-xl mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#0EA5E9] mb-1.5">Live Order Lookup</p>
        <h1 className="text-3xl font-bold mrm-gradient-text">Track Your Order</h1>
        <p className="text-sm text-[#5A616A] mt-1.5">
          Enter your M.R.M order number along with the phone number or email used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm mb-8"
      >
        <div className="h-1.5 mrm-rainbow-bar" />
        <div className="p-6 grid sm:grid-cols-12 gap-4 items-end">
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold text-[#3A4047] mb-1.5">Order Number *</label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. MRM-123456"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num uppercase bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
          />
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold text-[#3A4047] mb-1.5">Phone or Email *</label>
          <input
            type="text"
            required
            value={verification}
            onChange={(e) => setVerification(e.target.value)}
            placeholder="03XX-XXXXXXX or email"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 mrm-btn-colorful text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-1.5"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </div>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 mb-6">{error}</div>
      )}

      {order && (
        <div className="bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-5">
            <div>
              <p className="text-xs text-[#5A616A]">Order Number</p>
              <h2 className="text-xl font-bold font-mono-num text-[#141619]">{order.order_number}</h2>
              {order.shipping_tracking && (
                <p className="text-xs text-[#3A4047] mt-1">
                  Courier Tracking: <span className="font-mono-num font-semibold">{order.shipping_tracking}</span>
                </p>
              )}
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs uppercase tracking-wider font-semibold text-[#5A616A] block">
                Current Status
              </span>
              <span
                className={`text-base font-bold ${
                  order.order_status === 'Cancelled' ? 'text-red-600' : 'text-[#D94B2B]'
                }`}
              >
                {order.order_status}
              </span>
            </div>
          </div>

          {order.order_status === 'Cancelled' ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-sm text-red-800">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>This order has been cancelled. Contact {settings.phone} for assistance.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {TRACKING_STEPS.map((step, idx) => {
                const completed = idx <= activeIdx;
                return (
                  <div key={step} className="flex flex-col items-start sm:items-center text-left sm:text-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs font-bold ${
                        completed
                          ? 'bg-gradient-to-br from-[#FF512F] via-[#EC4899] to-[#8B5CF6] text-white border-transparent shadow-sm'
                          : 'bg-[#FAF9F7] text-[#7B828A] border-[#E6E2DA]'
                      }`}
                    >
                      {completed ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-xs leading-tight ${
                        completed ? 'font-semibold text-[#141619]' : 'text-[#7B828A]'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="border-t border-[#E6E2DA] pt-5 grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5A616A] mb-2">Shipping To</p>
              <p className="font-semibold text-[#141619]">{order.customer_name}</p>
              <p className="text-[#3A4047]">{order.address}, {order.city}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5A616A] mb-2">Order Summary</p>
              <div className="space-y-1">
                {order.items.map((it, i) => (
                  <p key={i} className="text-[#3A4047] flex justify-between">
                    <span className="truncate pr-2">
                      {it.quantity}× {it.name}
                    </span>
                    <span className="tabular-nums font-medium shrink-0">
                      {settings.currencySymbol} {(it.price * it.quantity).toLocaleString()}
                    </span>
                  </p>
                ))}
                <p className="pt-2 border-t border-[#F0EDE6] font-bold text-[#141619] flex justify-between">
                  <span>Total ({order.payment_status})</span>
                  <span className="tabular-nums">{settings.currencySymbol} {order.total.toLocaleString()}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!order && !error && (
        <div className="bg-[#FAF9F7] border border-[#E6E2DA] rounded-xl p-8 flex items-center gap-4 text-sm text-[#5A616A]">
          <Package className="w-6 h-6 text-[#D94B2B] shrink-0" />
          <p>
            Need quick updates? Reach our Malir shop desk directly on WhatsApp at{' '}
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#141619] underline"
            >
              {settings.phone}
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
};
