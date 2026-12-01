import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, settings, addToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[0] || '');
      setSelectedColor(quickViewProduct.colors[0] || '');
      setQty(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isOnSale = quickViewProduct.sale_price !== null && quickViewProduct.sale_price < quickViewProduct.price;
  const displayPrice = isOnSale ? (quickViewProduct.sale_price as number) : quickViewProduct.price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={() => setQuickViewProduct(null)} />
      <div className="relative bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#E6E2DA] z-10 grid md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 text-[#141619] border border-[#E6E2DA] hover:bg-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[4/3] md:aspect-auto bg-[#F2EFE9] min-h-[260px]">
          <ResilientImage
            src={quickViewProduct.images[0]}
            alt={quickViewProduct.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#5A616A] mb-1">
              {quickViewProduct.category_name} · SKU {quickViewProduct.sku}
            </p>
            <h3 className="text-xl font-bold text-[#141619] mb-2">{quickViewProduct.name}</h3>
            <div className="flex items-baseline gap-2.5 tabular-nums mb-3">
              <span className="text-lg font-bold text-[#141619]">
                {settings.currencySymbol} {displayPrice.toLocaleString()}
              </span>
              {isOnSale && (
                <span className="text-sm text-[#7B828A] line-through">
                  {settings.currencySymbol} {quickViewProduct.price.toLocaleString()}
                </span>
              )}
            </div>
            <p className="text-sm text-[#3A4047] leading-relaxed line-clamp-3 mb-4">
              {quickViewProduct.description}
            </p>

            {quickViewProduct.sizes.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-[#141619] mb-1.5">Option / Size</p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selectedSize === s
                          ? 'bg-[#141619] text-white border-[#141619]'
                          : 'bg-white text-[#3A4047] border-[#E6E2DA] hover:border-[#141619]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {quickViewProduct.colors.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-[#141619] mb-1.5">Shade / Finish</p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selectedColor === c
                          ? 'bg-[#141619] text-white border-[#141619]'
                          : 'bg-white text-[#3A4047] border-[#E6E2DA] hover:border-[#141619]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-[#F0EDE6]">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E6E2DA] rounded-md">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#141619] hover:bg-[#FAF9F7]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(quickViewProduct.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#141619] hover:bg-[#FAF9F7]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={quickViewProduct.stock <= 0}
                onClick={() => {
                  addToCart(quickViewProduct, qty, selectedSize, selectedColor, true);
                  setQuickViewProduct(null);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#D94B2B] text-white text-sm font-semibold rounded-md hover:bg-[#B83B1F] disabled:bg-[#E6E2DA] disabled:text-[#7B828A] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{quickViewProduct.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
              </button>
            </div>

            <Link
              to={`/product/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs font-semibold text-[#141619] hover:text-[#D94B2B] underline underline-offset-4"
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
