import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { settings, addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const [hovered, setHovered] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || primaryImage;
  const activeImage = hovered && secondaryImage ? secondaryImage : primaryImage;

  const isOnSale = product.sale_price !== null && product.sale_price < product.price;
  const displayPrice = isOnSale ? (product.sale_price as number) : product.price;

  let statusTag: string | null = null;
  if (product.stock <= 0) statusTag = 'Out of Stock';
  else if (isOnSale) statusTag = 'Sale';
  else if (product.is_new) statusTag = 'New';
  else if (product.is_bestseller) statusTag = 'Best Seller';

  return (
    <article
      className="group flex flex-col bg-white border border-[#E6E2DA] rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(20,22,25,0.12)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/3] w-full bg-[#F2EFE9] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <ResilientImage
            src={activeImage}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Action Overlay */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors border ${
              wishlisted
                ? 'bg-[#D94B2B] text-white border-[#D94B2B]'
                : 'bg-white/95 text-[#141619] border-[#E6E2DA] hover:bg-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-8 h-8 rounded-md bg-white/95 text-[#141619] border border-[#E6E2DA] hover:bg-white flex items-center justify-center transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Product Metadata */}
      <div className="flex flex-col flex-1 p-3 sm:p-4 gap-1.5">
        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-[#5A616A]">
          <span className="truncate">{product.category_name || 'Catalog'}</span>
          {statusTag && (
            <span
              className={`shrink-0 ${
                product.stock <= 0 ? 'text-red-600' : isOnSale ? 'text-[#D94B2B]' : 'text-[#141619]'
              }`}
            >
              {statusTag}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-xs sm:text-[14px] font-semibold leading-snug text-[#141619] hover:text-[#D94B2B] transition-colors line-clamp-2 min-h-[2.2rem] sm:min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-[#F0EDE6]">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 tabular-nums min-w-0">
            <span className="text-xs sm:text-[14px] font-semibold text-[#141619] truncate">
              {settings.currencySymbol} {displayPrice.toLocaleString()}
            </span>
            {isOnSale && (
              <span className="text-[10px] sm:text-xs text-[#7B828A] line-through truncate">
                {settings.currencySymbol} {product.price.toLocaleString()}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors bg-[#141619] text-white hover:bg-[#D94B2B] disabled:bg-[#E6E2DA] disabled:text-[#7B828A] disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{product.stock > 0 ? 'Add' : 'Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
