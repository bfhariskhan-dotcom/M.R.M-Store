import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ResilientImage } from './ResilientImage';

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
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}&limit=5`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.products || []);
        }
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
    `relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
      location.pathname === path ? 'text-[#D94B2B]' : 'text-[#3A4047] hover:text-[#141619]'
    }`;

  const marqueeText =
    content.announcement?.text ||
    'Free delivery on orders over Rs. 3,000 · Cash on Delivery nationwide · Stationery, Sports, Toys & Cosmetics';

  return (
    <div className="no-print sticky top-0 z-40">
      {/* Slim Continuous Marquee Top Bar */}
      {content.announcement?.enabled && !announcementDismissed && (
        <div className="bg-[#141619] text-white text-xs h-8 flex items-center relative overflow-hidden mrm-marquee-wrap">
          <div className="mrm-marquee-track pr-10">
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
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1 bg-[#141619] text-white/75 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Three-Zone Top Bar with Larger Logo */}
      <header className="bg-[#FAF9F7]/95 backdrop-blur-md border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Logo ONLY (no text beside/above/below) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#141619] hover:bg-[#F2EFE9] rounded-md transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="block shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94B2B] rounded"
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
                className="inline-flex items-center gap-1 py-1 text-[13px] font-medium whitespace-nowrap shrink-0 text-[#3A4047] hover:text-[#141619] transition-colors"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {categoriesOpen && (
                <div className="absolute left-0 top-full pt-2 w-56 z-50">
                  <div className="bg-white border border-[#E6E2DA] rounded-lg shadow-lg py-1.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        className="flex items-center justify-between px-4 py-2 text-xs text-[#141619] hover:bg-[#FAF9F7] hover:text-[#D94B2B] transition-colors"
                      >
                        <span className="font-medium">{cat.name}</span>
                        {typeof cat.product_count === 'number' && (
                          <span className="text-[11px] text-[#7B828A] tabular-nums">{cat.product_count}</span>
                        )}
                      </Link>
                    ))}
                    <div className="mt-1 pt-1 border-t border-[#F0EDE6]">
                      <Link
                        to="/shop"
                        className="block px-4 py-2 text-xs font-semibold text-[#D94B2B] hover:bg-[#FAF9F7]"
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

          {/* Zone 3: Search & Cart Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              className="p-2 rounded-md text-[#141619] hover:bg-[#F2EFE9] transition-colors"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#141619] text-white hover:bg-[#D94B2B] transition-colors text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6E2DA] bg-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
                <Search className="w-4 h-4 text-[#7B828A] absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stationery, cricket gear, toys, cosmetics..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md focus:outline-none focus:border-[#141619]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B] transition-colors whitespace-nowrap shrink-0"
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
                <div className="mt-2 border border-[#E6E2DA] rounded-md divide-y divide-[#F0EDE6] bg-white">
                  {searchResults.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      className="flex items-center gap-3 p-2 hover:bg-[#FAF9F7] transition-colors"
                    >
                      <div className="w-11 h-9 rounded bg-[#F2EFE9] overflow-hidden shrink-0">
                        <ResilientImage src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#141619] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#7B828A]">{item.category_name}</p>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-[#141619]">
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
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="p-4 border-b border-[#E6E2DA] flex items-center justify-between">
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
                className="p-2 text-[#141619] hover:bg-[#F2EFE9] rounded-md"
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
                  className="flex-1 px-3 py-1.5 text-xs bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
                <button type="submit" className="px-3 py-1.5 bg-[#141619] text-white text-xs font-semibold rounded-md">
                  Go
                </button>
              </form>
            </div>

            <nav className="p-4 flex flex-col gap-1 text-sm font-medium text-[#141619]">
              <Link to="/" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">Home</Link>
              <Link to="/shop" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">Shop All</Link>
              <div className="pt-2 pb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#7B828A]">
                Departments
              </div>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="py-1.5 px-4 text-xs text-[#3A4047] rounded-md hover:bg-[#FAF9F7]"
                >
                  {cat.name}
                </Link>
              ))}
              <div className="my-2 border-t border-[#F0EDE6]" />
              <Link to="/track-order" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">Track Order</Link>
              <Link to="/about" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">About Us</Link>
              <Link to="/contact" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">Contact Us</Link>
              <Link to="/faq" className="py-2 px-2 rounded-md hover:bg-[#FAF9F7]">FAQs</Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
