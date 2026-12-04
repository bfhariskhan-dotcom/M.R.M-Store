import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Printer, Truck } from 'lucide-react';
import { Order } from '../types';
import { useStore } from '../context/StoreContext';
import { fetchOrderConfirmationByNumber } from '../services/storeApi';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { settings } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderConfirmationByNumber(orderNumber || '')
      .then((found) => {
        if (found) setOrder(found);
      })
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#5A616A]">Loading receipt...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#141619] mb-2">Order record not found</h1>
        <Link to="/shop" className="text-sm font-semibold text-[#D94B2B] hover:underline">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1.5 mrm-rainbow-bar" />
        <div className="p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E2DA] pb-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Order Confirmed</p>
              <h1 className="text-2xl font-bold text-[#141619] mt-0.5">Thank you, {order.customer_name}</h1>
              <p className="text-sm text-[#5A616A] mt-1">
                Your order <span className="font-mono-num font-bold text-[#141619]">{order.order_number}</span> has been recorded.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 px-4 py-2 border border-[#E6E2DA] rounded-md text-xs font-semibold text-[#141619] hover:bg-[#FAF9F7]"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5A616A]">Delivery Details</p>
            <p className="font-semibold text-[#141619]">{order.customer_name}</p>
            <p className="text-[#3A4047]">{order.customer_phone}</p>
            {order.customer_email && <p className="text-[#3A4047]">{order.customer_email}</p>}
            <p className="text-[#3A4047]">
              {order.address}, {order.city} {order.state} {order.postal_code}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5A616A]">Order Info</p>
            <p className="text-[#3A4047]">
              Status: <span className="font-semibold text-[#141619]">{order.order_status}</span>
            </p>
            <p className="text-[#3A4047]">
              Payment Method: <span className="font-semibold text-[#141619]">Cash on Delivery</span>
            </p>
            <p className="text-[#3A4047]">
              Date: <span className="tabular-nums">{new Date(order.created_at).toLocaleString()}</span>
            </p>
          </div>
        </div>

        <div className="border-t border-[#E6E2DA] pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5A616A] mb-3">Ordered Items</p>
          <div className="divide-y divide-[#F0EDE6]">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#141619]">{item.name}</p>
                  <p className="text-xs text-[#5A616A]">
                    Qty {item.quantity} · SKU {item.sku}
                    {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                  </p>
                </div>
                <span className="font-semibold tabular-nums">
                  {settings.currencySymbol} {(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#E6E2DA] pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-[#5A616A]">
            <span>Subtotal</span>
            <span className="tabular-nums">{settings.currencySymbol} {order.subtotal.toLocaleString()}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="tabular-nums">-{settings.currencySymbol} {order.discount_amount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-[#5A616A]">
            <span>Shipping</span>
            <span className="tabular-nums">
              {order.shipping_fee === 0 ? 'Free' : `${settings.currencySymbol} ${order.shipping_fee.toLocaleString()}`}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold text-[#141619] pt-2 border-t border-[#F0EDE6]">
            <span>Total</span>
            <span className="tabular-nums">{settings.currencySymbol} {order.total.toLocaleString()}</span>
          </div>
        </div>

        <div className="no-print pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E2DA]">
          <Link
            to="/track-order"
            state={{ orderNumber: order.order_number, verification: order.customer_phone }}
            className="inline-flex items-center gap-2 px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-xl"
          >
            <Truck className="w-4 h-4" />
            <span>Track This Order</span>
          </Link>
          <Link to="/shop" className="text-sm font-semibold text-[#EC4899] hover:text-[#8B5CF6]">
            Continue Shopping
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
};
