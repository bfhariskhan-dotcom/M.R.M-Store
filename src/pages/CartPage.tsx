import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';

export const CartPage: React.FC = () => {
  const { settings, cart, updateQuantity, removeFromCart, cartSubtotal } = useStore();
  const navigate = useNavigate();

  const freeThreshold = settings.freeShippingThreshold || 3000;
  const shipping = cartSubtotal >= freeThreshold || cartSubtotal === 0 ? 0 : settings.shippingFee;
  const total = Math.max(0, cartSubtotal + shipping);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF512F] via-[#EC4899] to-[#8B5CF6] text-white flex items-center justify-center mx-auto mb-4 shadow-md">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold mrm-gradient-text mb-2">Your shopping bag is empty</h1>
        <p className="text-xs sm:text-sm text-[#5A616A] mb-5">
          Explore Stationery, Sports, Toys, and Cosmetics to add items.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-xl"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="border-b border-[#E6E2DA] pb-4 mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold mrm-gradient-text">Shopping Bag</h1>
        <Link to="/shop" className="text-xs font-semibold text-[#EC4899] hover:text-[#8B5CF6] transition-colors">
          Continue Shopping
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
          <div className="h-1 mrm-rainbow-bar" />
          <div className="divide-y divide-[#F0EDE6]">
            {cart.map((item) => (
              <div key={item.key} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <Link
                  to={`/product/${item.slug}`}
                  className="w-20 h-16 rounded-lg bg-gradient-to-br from-[#FFF5F2] via-[#FDF2F8] to-[#EFF6FF] overflow-hidden shrink-0 border border-[#E6E2DA]"
                >
                  <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="text-sm font-semibold text-[#141619] hover:text-[#EC4899] transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#5A616A] mt-0.5">
                    SKU {item.sku}
                    {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                  </p>
                  <p className="text-xs font-semibold text-[#4F46E5] tabular-nums mt-1">
                    {settings.currencySymbol} {item.price.toLocaleString()} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center border border-[#E6E2DA] rounded-lg overflow-hidden bg-[#FAF9F7]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 text-[#141619] hover:bg-white transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1.5 text-[#141619] hover:bg-white transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-bold mrm-gradient-text tabular-nums min-w-[80px] text-right">
                    {settings.currencySymbol} {(item.price * item.quantity).toLocaleString()}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-[#7B828A] hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
          <div className="h-1 mrm-rainbow-bar" />
          <div className="p-5 space-y-4">
            <h2 className="text-base font-bold text-[#141619]">Order Summary</h2>

            <div className="space-y-2 text-xs sm:text-sm border-t border-[#F0EDE6] pt-3">
              <div className="flex justify-between text-[#3A4047]">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums">
                  {settings.currencySymbol} {cartSubtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#3A4047]">
                <span>Shipping</span>
                <span className="font-semibold tabular-nums text-[#10B981]">
                  {shipping === 0 ? 'Free' : `${settings.currencySymbol} ${shipping.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#141619] pt-2.5 border-t border-[#E6E2DA]">
                <span>Total (Cash on Delivery)</span>
                <span className="tabular-nums mrm-gradient-text">
                  {settings.currencySymbol} {total.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-2.5 px-4 mrm-btn-colorful text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
