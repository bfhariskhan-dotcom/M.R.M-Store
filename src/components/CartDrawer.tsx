import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

export const CartDrawer: React.FC = () => {
  const {
    settings,
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
  } = useStore();

  if (!isCartOpen) return null;

  const freeThreshold = settings.freeShippingThreshold || 3000;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/45 transition-opacity" onClick={() => setIsCartOpen(false)} />

      <aside
        aria-label="Shopping Bag"
        className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#FBCFE8] bg-gradient-to-r from-[#FFF1F2] via-[#F5F3FF] to-[#EFF6FF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#EC4899]" />
            <h2 className="text-lg font-bold mrm-gradient-text">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-2 text-[#5A616A] hover:text-[#141619] hover:bg-white rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#FFFDFB] border-b border-[#E6E2DA]">
            <p className="text-xs text-[#3A4047] mb-1.5 font-medium">
              {remainingForFree === 0
                ? 'Your order qualifies for complimentary shipping.'
                : `Add ${settings.currencySymbol} ${remainingForFree.toLocaleString()} more for free shipping.`}
            </p>
            <div className="h-2 w-full bg-[#F2EFE9] rounded-full overflow-hidden">
              <div
                className="h-full mrm-rainbow-bar transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FFF1F2] to-[#EEF2FF] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#EC4899]" />
              </div>
              <p className="text-base font-semibold text-[#141619] mb-1">Your bag is empty</p>
              <p className="text-sm text-[#5A616A] max-w-xs mb-6">
                Explore stationery, sports gear, toys, and cosmetics to fill your bag.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 mrm-btn-colorful text-sm font-semibold rounded-lg shadow-sm"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#F0EDE6]">
              {cart.map((item) => (
                <li key={item.key} className="py-4 flex gap-3.5">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-16 rounded-lg bg-[#F2EFE9] overflow-hidden shrink-0 border border-[#E6E2DA]"
                  >
                    <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-semibold text-[#141619] hover:text-[#EC4899] line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#7B828A] hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {(item.selectedSize || item.selectedColor) && (
                      <p className="text-xs text-[#5A616A] mt-0.5">
                        {[item.selectedSize, item.selectedColor].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E6E2DA] rounded-md">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#3A4047] hover:bg-[#FAF9F7]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#3A4047] hover:bg-[#FAF9F7]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[#141619]">
                        {settings.currencySymbol} {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E6E2DA] bg-gradient-to-br from-[#FFF5F7] via-white to-[#F0F9FF] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A616A]">Subtotal</span>
              <span className="text-base font-bold tabular-nums mrm-gradient-text">
                {settings.currencySymbol} {cartSubtotal.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-[#7B828A]">Shipping calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="py-2 px-3 text-center text-xs font-semibold border border-[#8B5CF6]/40 text-[#4C1D95] bg-white rounded-lg hover:border-[#EC4899] transition-colors"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="py-2 px-3 text-center text-xs font-semibold mrm-btn-colorful rounded-lg shadow-sm"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
