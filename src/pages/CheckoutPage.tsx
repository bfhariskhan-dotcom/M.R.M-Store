import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Banknote, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';
import { placeStoreOrder } from '../services/storeApi';

export const CheckoutPage: React.FC = () => {
  const { settings, cart, cartSubtotal, clearCart } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Karachi');
  const [province, setProvince] = useState('Sindh');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#141619] mb-2">Nothing to check out</h1>
        <p className="text-xs sm:text-sm text-[#5A616A] mb-5">Add items to your bag before checking out.</p>
        <Link to="/shop" className="inline-block px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-xl">
          Shop Products
        </Link>
      </div>
    );
  }

  const freeThreshold = settings.freeShippingThreshold || 3000;
  const shippingFee = cartSubtotal >= freeThreshold ? 0 : settings.shippingFee;
  const total = Math.max(0, cartSubtotal + shippingFee);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const order = await placeStoreOrder({
        customer_name: fullName,
        customer_phone: phone,
        customer_email: email,
        address,
        city,
        state: province,
        postal_code: postalCode,
        country,
        notes,
        cartItems: cart.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          sku: item.sku,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
        shippingFee,
        subtotal: cartSubtotal,
      });
      clearCart();
      navigate(`/order-confirmation/${order.order_number}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order. Please review your details.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="border-b border-[#E6E2DA] pb-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mrm-gradient-text">Checkout</h1>
        <p className="text-xs sm:text-sm text-[#5A616A] mt-1">
          Enter your delivery address. Payment is collected via Cash on Delivery.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2.5 text-xs sm:text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#141619]">Delivery Information</h2>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Muhammad Ali"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Email (Optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Street Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Flat #, Street, Block, Landmark"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Province</label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="75080"
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Country *</label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Delivery Notes (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery window or directions..."
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#141619] mb-3">Payment Method</h2>
            <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#10B981] to-[#0EA5E9] text-white flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#141619]">Cash on Delivery (COD)</p>
                <p className="text-xs text-[#5A616A] mt-0.5">
                  Pay in cash directly when your parcel arrives at your doorstep.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm lg:sticky lg:top-24">
          <div className="h-1.5 mrm-rainbow-bar" />
          <div className="p-5 space-y-4">
            <h2 className="text-base font-bold text-[#141619]">Order Summary</h2>

            <ul className="divide-y divide-[#F0EDE6] max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.key} className="py-2.5 flex items-center gap-3">
                  <div className="w-12 h-10 rounded-lg bg-[#F2EFE9] overflow-hidden shrink-0">
                    <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#141619] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#5A616A]">
                      Qty {item.quantity}
                      {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                      {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold tabular-nums text-[#141619]">
                    {settings.currencySymbol} {(item.price * item.quantity).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-xs sm:text-sm border-t border-[#F0EDE6] pt-3">
              <div className="flex justify-between text-[#3A4047]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">
                  {settings.currencySymbol} {cartSubtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#3A4047]">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-[#10B981]">
                  {shippingFee === 0 ? 'Free' : `${settings.currencySymbol} ${shippingFee.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#141619] pt-2.5 border-t border-[#E6E2DA]">
                <span>Total Payable (COD)</span>
                <span className="tabular-nums mrm-gradient-text">
                  {settings.currencySymbol} {total.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 mrm-btn-colorful text-xs sm:text-sm font-semibold rounded-xl disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{submitting ? 'Placing Order...' : 'Confirm Cash on Delivery Order'}</span>
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};
