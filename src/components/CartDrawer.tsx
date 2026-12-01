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
        <div className="px-5 py-4 border-b border-[#E6E2DA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#141619]" />
            <h2 className="text-lg font-semibold text-[#141619]">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-2 text-[#5A616A] hover:text-[#141619] hover:bg-[#FAF9F7] rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#FAF9F7] border-b border-[#E6E2DA]">
            <p className="text-xs text-[#3A4047] mb-1.5">
              {remainingForFree === 0
                ? 'Your order qualifies for complimentary shipping.'
                : `Add ${settings.currencySymbol} ${remainingForFree.toLocaleString()} more for free shipping.`}
            </p>
            <div className="h-1.5 w-full bg-[#E6E2DA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#D94B2B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F2EFE9] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#5A616A]" />
              </div>
              <p className="text-base font-semibold text-[#141619] mb-1">Your bag is empty</p>
              <p className="text-sm text-[#5A616A] max-w-xs mb-6">
                Explore stationery, sports gear, toys, and cosmetics to fill your bag.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 bg-[#141619] text-white text-sm font-semibold rounded-md hover:bg-[#D94B2B] transition-colors"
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
                    className="w-20 h-16 rounded-md bg-[#F2EFE9] overflow-hidden shrink-0 border border-[#E6E2DA]"
                  >
                    <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-semibold text-[#141619] hover:text-[#D94B2B] line-clamp-2"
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
                      <span className="text-sm font-semibold tabular-nums text-[#141619]">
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
          <div className="p-5 border-t border-[#E6E2DA] bg-[#FAF9F7] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A616A]">Subtotal</span>
              <span className="text-base font-bold tabular-nums text-[#141619]">
                {settings.currencySymbol} {cartSubtotal.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-[#7B828A]">Shipping calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="py-2 px-3 text-center text-xs font-semibold border border-[#141619] text-[#141619] rounded-md hover:bg-[#141619] hover:text-white transition-colors"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="py-2 px-3 text-center text-xs font-semibold bg-[#D94B2B] text-white rounded-md hover:bg-[#B83B1F] transition-colors"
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
