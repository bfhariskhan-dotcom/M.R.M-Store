import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ResilientImage } from './ResilientImage';
import { fetchCatalogProducts } from '../services/storeApi';
import { getDepartmentPalette } from '../utils/departmentColors';

export const Navbar: React.FC = () => {
  const { settings, content, categories, cartCount, setIsCartOpen } = useStore();
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed || trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await fetchCatalogProducts({ q: trimmed, limit: 5 }, controller.signal);
        setSearchResults(data.products || []);
      } catch {
        // Ignore aborted fetch
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinkClass = (path: string) =>
    `relative py-1 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
      location.pathname === path
        ? 'mrm-gradient-text'
        : 'text-[#3A4047] hover:text-[#D94B2B]'
    }`;

  const marqueeText =
    content.announcement?.text ||
    'Free delivery on orders over Rs. 3,000 · Cash on Delivery nationwide · Stationery, Sports, Toys & Cosmetics';

  return (
    <div className="no-print sticky top-0 z-40">
      {/* Slim Colorful Gradient Marquee Top Bar */}
      {content.announcement?.enabled && !announcementDismissed && (
        <div className="mrm-rainbow-bar text-white text-xs font-medium h-8 flex items-center relative overflow-hidden mrm-marquee-wrap shadow-sm">
          <div className="mrm-marquee-track pr-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]">
            <span className="px-8 whitespace-nowrap">{marqueeText}</span>
            <span className="px-8 whitespace-nowrap" aria-hidden="true">
              {marqueeText}
            </span>
            <span className="px-8 whitespace-nowrap" aria-hidden="true">
              {marqueeText}
            </span>
            <span className="px-8 whitespace-nowrap" aria-hidden="true">
              {marqueeText}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1 rounded bg-black/25 hover:bg-black/45 text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Three-Zone Top Bar with Larger Logo Only */}
      <header className="bg-white/88 backdrop-blur-lg relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Logo ONLY (no text beside/above/below) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#141619] hover:bg-gradient-to-r hover:from-[#FFF1F2] hover:to-[#EEF2FF] rounded-md transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="block shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] rounded transition-transform duration-200 hover:scale-[1.03]"
            >
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                referrerPolicy="no-referrer"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/shop" className={navLinkClass('/shop')}>
              Shop
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 py-1 text-[13px] font-semibold whitespace-nowrap shrink-0 text-[#3A4047] hover:text-[#D94B2B] transition-colors"
              >
                <span>Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              {categoriesOpen && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white border border-[#E6E2DA] rounded-xl shadow-xl overflow-hidden py-1.5">
                    {categories.map((cat) => {
                      const pal = getDepartmentPalette(cat.slug);
                      return (
                        <Link
                          key={cat.id}
                          to={`/category/${cat.slug}`}
                          className="flex items-center justify-between px-4 py-2.5 text-xs text-[#141619] hover:bg-gradient-to-r hover:from-[#FFF5F7] hover:to-[#F0F9FF] transition-colors"
                        >
                          <span className={`font-semibold ${pal.text}`}>{cat.name}</span>
                          {typeof cat.product_count === 'number' && (
                            <span className="text-[11px] text-[#7B828A] tabular-nums">{cat.product_count}</span>
                          )}
                        </Link>
                      );
                    })}
                    <div className="mt-1 pt-1 border-t border-[#F0EDE6]">
                      <Link
                        to="/shop"
                        className="block px-4 py-2 text-xs font-bold mrm-gradient-text hover:bg-[#FAF9F7]"
                      >
                        All Products
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Link to="/about" className={navLinkClass('/about')}>
              About Us
            </Link>
            <Link to="/contact" className={navLinkClass('/contact')}>
              Contact Us
            </Link>
            <Link to="/track-order" className={navLinkClass('/track-order')}>
              Track Order
            </Link>
          </nav>

          {/* Zone 3: Search & Colorful Cart Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              className="p-2 rounded-lg text-[#141619] hover:bg-gradient-to-br hover:from-[#FFF1F2] hover:to-[#E0F2FE] hover:text-[#EC4899] transition-colors"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg mrm-btn-colorful text-xs font-semibold whitespace-nowrap shrink-0 shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Vibrant Prismatic Bottom Hairline */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#FF512F] via-[#EC4899] via-[#8B5CF6] via-[#0EA5E9] to-[#10B981] opacity-75"
        />

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6E2DA] bg-white/95 backdrop-blur-md">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <Search className="w-4 h-4 text-[#EC4899] absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stationery, cricket gear, toys, cosmetics..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#FFFDFB] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 mrm-btn-colorful text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-[#5A616A] hover:text-[#141619]"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              {searchResults.length > 0 && (
                <div className="mt-2 border border-[#E6E2DA] rounded-lg divide-y divide-[#F0EDE6] bg-white shadow-lg">
                  {searchResults.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      className="flex items-center gap-3 p-2.5 hover:bg-gradient-to-r hover:from-[#FFF5F7] hover:to-[#F0F9FF] transition-colors"
                    >
                      <div className="w-11 h-9 rounded bg-[#F2EFE9] overflow-hidden shrink-0">
                        <ResilientImage src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#141619] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#7B828A]">{item.category_name}</p>
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[#D94B2B]">
                        {settings.currencySymbol} {(item.sale_price ?? item.price).toLocaleString()}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-gradient-to-b from-white via-[#FFF9FC] to-[#F0F9FF] h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="p-4 border-b border-[#F0EDE6] flex items-center justify-between">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  referrerPolicy="no-referrer"
                  className="h-12 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[#141619] hover:bg-white rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#F0EDE6]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchQuery.trim();
                  setMobileMenuOpen(false);
                  navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
                }}
                className="flex gap-2"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#E6E2DA] rounded-md"
                />
                <button type="submit" className="px-3 py-1.5 mrm-btn-colorful text-xs font-semibold rounded-md">
                  Go
                </button>
              </form>
            </div>

            <nav className="p-4 flex flex-col gap-1 text-sm font-medium text-[#141619]">
              <Link to="/" className="py-2 px-2.5 rounded-md hover:bg-white">Home</Link>
              <Link to="/shop" className="py-2 px-2.5 rounded-md hover:bg-white">Shop All</Link>
              <div className="pt-2 pb-1 px-2.5 text-[11px] font-bold uppercase tracking-wider mrm-gradient-text">
                Departments
              </div>
              {categories.map((cat) => {
                const pal = getDepartmentPalette(cat.slug);
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className={`py-1.5 px-4 text-xs font-semibold rounded-md hover:bg-white ${pal.text}`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
              <div className="my-2 border-t border-[#F0EDE6]" />
              <Link to="/track-order" className="py-2 px-2.5 rounded-md hover:bg-white">Track Order</Link>
              <Link to="/about" className="py-2 px-2.5 rounded-md hover:bg-white">About Us</Link>
              <Link to="/contact" className="py-2 px-2.5 rounded-md hover:bg-white">Contact Us</Link>
              <Link to="/faq" className="py-2 px-2.5 rounded-md hover:bg-white">FAQs</Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
