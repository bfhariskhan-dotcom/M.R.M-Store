import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Product, ProductReview } from '../types';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    settings,
    content,
    addToCart,
    toggleWishlist,
    isWishlisted,
    recentlyViewed,
    recordViewedProduct,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [infoTab, setInfoTab] = useState<'shipping' | 'returns' | 'pickup'>('shipping');

  // Review form state
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setNotFound(false);
      setActiveImgIndex(0);
      setQty(1);
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(slug || '')}`);
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (active && data.product) {
          setProduct(data.product);
          setReviews(data.reviews || []);
          setRelated(data.related || []);
          setSelectedSize(data.product.sizes?.[0] || '');
          setSelectedColor(data.product.colors?.[0] || '');
          recordViewedProduct(data.product);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [slug, recordViewedProduct]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share && product) {
        await navigator.share({ title: product.name, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Product link copied');
      }
    } catch {
      showToast('Share link ready', 'info');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.slug)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewer_name: reviewerName, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review', 'error');
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setReviewerName('');
        setComment('');
        setRating(5);
        showToast('Review added');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#F2EFE9] rounded-xl" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-[#E6E2DA] rounded" />
            <div className="h-7 w-3/4 bg-[#E6E2DA] rounded" />
            <div className="h-5 w-1/3 bg-[#E6E2DA] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#141619] mb-2">Product not found</h1>
        <p className="text-xs text-[#5A616A] mb-5">This item may no longer be available.</p>
        <Link to="/shop" className="inline-block px-4 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md">
          Return to Shop
        </Link>
      </div>
    );
  }

  const isOnSale = product.sale_price !== null && product.sale_price < product.price;
  const displayPrice = isOnSale ? (product.sale_price as number) : product.price;
  const wishlisted = isWishlisted(product.id);
  const avgRating =
    reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;

  const recentFiltered = recentlyViewed.filter((r) => r.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-20">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#5A616A] mb-5 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-[#141619]">Home</Link>
        <span>/</span>
        <Link to={`/category/${product.category_slug}`} className="hover:text-[#141619]">
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-[#141619] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Interactive Gallery */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-3"
        >
          <div
            className="relative aspect-[4/3] bg-[#F2EFE9] border border-[#E6E2DA] rounded-xl overflow-hidden cursor-zoom-in"
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin(`${x}% ${y}%`);
            }}
          >
            <div
              className="w-full h-full transition-transform duration-200"
              style={{
                transform: zoomed ? 'scale(1.5)' : 'scale(1)',
                transformOrigin: zoomOrigin,
              }}
            >
              <ResilientImage
                src={product.images[activeImgIndex] || product.images[0]}
                alt={product.name}
                eager
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImgIndex(i)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden bg-[#F2EFE9] border-2 transition-colors ${
                    activeImgIndex === i ? 'border-[#D94B2B]' : 'border-transparent hover:border-[#141619]/30'
                  }`}
                >
                  <ResilientImage src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Right: Contiguous Purchase Panel */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-2.5 border-b border-[#F0EDE6] pb-4">
            <div className="flex items-center justify-between text-[11px] text-[#5A616A]">
              <span className="uppercase tracking-wider font-semibold">
                {product.category_name} · {product.sku}
              </span>
              {avgRating && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#141619] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#D94B2B] text-[#D94B2B]" />
                  {avgRating} ({reviews.length})
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[#141619] tracking-tight" style={{ textWrap: 'balance' }}>
              {product.name}
            </h1>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-bold text-[#141619]">
                {settings.currencySymbol} {displayPrice.toLocaleString()}
              </span>
              {isOnSale && (
                <span className="text-sm text-[#7B828A] line-through">
                  {settings.currencySymbol} {product.price.toLocaleString()}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#3A4047] leading-relaxed">{product.description}</p>

            <p className={`text-xs font-semibold ${product.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} ready to ship)` : 'Out of Stock'}
            </p>
          </div>

          {/* Variations */}
          <div className="space-y-3.5">
            {product.sizes.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#141619] mb-1.5">Option / Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                        selectedSize === s
                          ? 'bg-[#141619] text-white border-[#141619]'
                          : 'bg-[#FAF9F7] text-[#3A4047] border-[#E6E2DA] hover:border-[#141619]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#141619] mb-1.5">Color / Shade</p>
                <div className="flex flex-wrap gap-1.5">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                        selectedColor === c
                          ? 'bg-[#141619] text-white border-[#141619]'
                          : 'bg-[#FAF9F7] text-[#3A4047] border-[#E6E2DA] hover:border-[#141619]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Compact Purchase Buttons */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center border border-[#E6E2DA] bg-[#FAF9F7] rounded-md">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2 text-[#141619] hover:bg-white rounded-l-md"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="p-2 text-[#141619] hover:bg-white rounded-r-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, qty, selectedSize, selectedColor, true)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-4 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B] disabled:bg-[#E6E2DA] disabled:text-[#7B828A] transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addToCart(product, qty, selectedSize, selectedColor, false);
                    navigate('/checkout');
                  }}
                  className="flex-1 py-2 px-4 bg-[#D94B2B] text-white text-xs font-semibold rounded-md hover:bg-[#B83B1F] disabled:bg-[#E6E2DA] disabled:text-[#7B828A] transition-colors"
                >
                  Order with Cash on Delivery
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`p-2 border rounded-md transition-colors ${
                    wishlisted
                      ? 'bg-[#D94B2B]/10 border-[#D94B2B] text-[#D94B2B]'
                      : 'bg-[#FAF9F7] border-[#E6E2DA] text-[#141619] hover:border-[#141619]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="p-2 bg-[#FAF9F7] border border-[#E6E2DA] text-[#141619] hover:border-[#141619] rounded-md transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Segmented Info Tabs */}
          <div className="border-t border-[#F0EDE6] pt-4 space-y-3">
            <div className="flex gap-1 p-1 bg-[#F2EFE9] rounded-md text-xs">
              <button
                type="button"
                onClick={() => setInfoTab('shipping')}
                className={`flex-1 py-1.5 rounded font-semibold transition-colors ${
                  infoTab === 'shipping' ? 'bg-white text-[#141619] shadow-sm' : 'text-[#5A616A]'
                }`}
              >
                Delivery
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('returns')}
                className={`flex-1 py-1.5 rounded font-semibold transition-colors ${
                  infoTab === 'returns' ? 'bg-white text-[#141619] shadow-sm' : 'text-[#5A616A]'
                }`}
              >
                Returns
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('pickup')}
                className={`flex-1 py-1.5 rounded font-semibold transition-colors ${
                  infoTab === 'pickup' ? 'bg-white text-[#141619] shadow-sm' : 'text-[#5A616A]'
                }`}
              >
                Shop Pickup
              </button>
            </div>

            <div className="text-xs text-[#3A4047] leading-relaxed bg-[#FAF9F7] p-3 rounded-md border border-[#E6E2DA]">
              {infoTab === 'shipping' && (
                <p className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                  <span>
                    Cash on Delivery across Pakistan. Flat {settings.currencySymbol} {settings.shippingFee} fee, or free
                    over {settings.currencySymbol} {settings.freeShippingThreshold.toLocaleString()}.
                  </span>
                </p>
              )}
              {infoTab === 'returns' && (
                <p className="flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                  <span>7-day exchange on unused items in original packaging.</span>
                </p>
              )}
              {infoTab === 'pickup' && (
                <p className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Product Testimonials & Customer Reviews */}
      <section className="mt-14 pt-10 border-t border-[#E6E2DA] space-y-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B] mb-1">
                Reviews & Testimonials
              </p>
              <h2 className="text-xl font-bold text-[#141619]">Buyer Feedback</h2>
            </div>

            <form onSubmit={handleSubmitReview} className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3">
              <h3 className="text-xs font-bold text-[#141619]">Add Your Review</h3>
              <input
                type="text"
                required
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setRating(star)} className="p-0.5">
                    <Star
                      className={`w-4 h-4 ${
                        star <= rating ? 'fill-[#D94B2B] text-[#D94B2B]' : 'text-[#D1CBC0]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share quality and delivery feedback..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 bg-[#141619] hover:bg-[#D94B2B] text-white text-xs font-semibold rounded-md transition-colors"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length > 0 && (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="bg-white border border-[#E6E2DA] rounded-lg p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#141619]">{rev.reviewer_name}</span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= rev.rating ? 'fill-[#D94B2B] text-[#D94B2B]' : 'text-[#D1CBC0]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#3A4047]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Verified Store Testimonials */}
            <div className="bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141619]">
                <ShieldCheck className="w-4 h-4 text-[#D94B2B]" />
                <span>Customer Testimonials</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {content.testimonials.slice(0, 2).map((t) => (
                  <div key={t.id} className="bg-white border border-[#E6E2DA] rounded-md p-3.5 space-y-1.5">
                    <p className="text-xs text-[#3A4047] leading-relaxed">"{t.quote}"</p>
                    <p className="text-[11px] font-semibold text-[#141619]">
                      {t.name} · <span className="font-normal text-[#5A616A]">{t.location}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products (2-col mobile, 4-col desktop) */}
      {related.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E6E2DA]">
          <h2 className="text-xl font-bold text-[#141619] mb-5">Related Products</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed (2-col mobile, 4-col desktop) */}
      {recentFiltered.length > 0 && (
        <section className="mt-12 pt-8 border-t border-[#E6E2DA]">
          <h2 className="text-lg font-bold text-[#141619] mb-5">Recently Viewed</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {recentFiltered.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
