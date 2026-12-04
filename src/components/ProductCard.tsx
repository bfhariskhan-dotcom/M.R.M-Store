import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';
import { getDepartmentPalette } from '../utils/departmentColors';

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
  const palette = getDepartmentPalette(product.category_slug || product.category_name);

  let statusTag: string | null = null;
  if (product.stock <= 0) statusTag = 'Out of Stock';
  else if (isOnSale) statusTag = 'Sale';
  else if (product.is_new) statusTag = 'New';
  else if (product.is_bestseller) statusTag = 'Best Seller';

  return (
    <article
      className={`group relative flex flex-col bg-white border ${palette.border} ${palette.hoverBorder} rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${palette.shadow}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Department Gradient Accent Line */}
      <div aria-hidden="true" className={`h-1 w-full bg-gradient-to-r ${palette.gradient}`} />

      {/* Image Stage */}
      <div className={`relative aspect-[4/3] w-full bg-gradient-to-br ${palette.softBg} overflow-hidden`}>
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <ResilientImage
            src={activeImage}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Action Overlay */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 border shadow-sm hover:scale-105 ${
              wishlisted
                ? 'bg-gradient-to-br from-[#FF512F] to-[#EC4899] text-white border-transparent'
                : 'bg-white/95 text-[#141619] border-[#E6E2DA] hover:text-[#EC4899]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-8 h-8 rounded-lg bg-white/95 text-[#141619] border border-[#E6E2DA] hover:text-[#4F46E5] hover:scale-105 shadow-sm flex items-center justify-center transition-all duration-200"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Product Metadata */}
      <div className="flex flex-col flex-1 p-3 sm:p-4 gap-1.5">
        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
          <span className={`truncate ${palette.text}`}>{product.category_name || 'Catalog'}</span>
          {statusTag && (
            <span
              className={`shrink-0 ${
                product.stock <= 0
                  ? 'text-red-600'
                  : isOnSale
                  ? 'text-[#E11D48]'
                  : 'text-[#8B5CF6]'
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
            <span className="text-xs sm:text-[14px] font-bold text-[#141619] truncate">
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
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 active:scale-95 ${
              product.stock > 0
                ? `bg-gradient-to-r ${palette.gradient} text-white shadow-sm hover:shadow-md hover:brightness-110`
                : 'bg-[#E6E2DA] text-[#7B828A] cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{product.stock > 0 ? 'Add' : 'Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
