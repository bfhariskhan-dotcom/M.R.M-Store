import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Lock, Mail, MapPin, Phone, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { settings, categories, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const year = new Date().getFullYear();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Please enter a valid email', 'error');
      } else {
        setNewsletterEmail('');
        showToast('Subscribed to M.R.M Store updates');
      }
    } finally {
      setSubscribing(false);
    }
  };

  const whatsappHref = `https://wa.me/${(settings.whatsappNumber || '923073503198').replace(/\D/g, '')}`;

  const socialItems = [
    {
      name: 'Facebook',
      url: settings.socialLinks?.facebook,
      className: 'bg-[#1877F2] text-white hover:opacity-90',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13v-1.5c0-.28.22-.5.5-.5z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      url: settings.socialLinks?.instagram,
      className: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white hover:opacity-90',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      url: settings.socialLinks?.tiktok,
      className: 'bg-[#111111] text-white ring-1 ring-[#25F4EE]/50 hover:opacity-90',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0115.54 3h-3.09v12.4a2.59 2.59 0 01-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 004.3 1.38V7.3s-1.88.09-3.24-1.48z" />
        </svg>
      ),
    },
    {
      name: 'WhatsApp',
      url: whatsappHref,
      className: 'bg-[#25D366] text-white hover:opacity-90',
      icon: (
        <svg viewBox="0 0 32 32" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M16 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.51L3.02 29l6.65-1.74A12.93 12.93 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.06 0-4.08-.56-5.84-1.61l-.42-.25-3.95 1.03 1.05-3.85-.27-.44A10.56 10.56 0 015.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62zm5.79-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.58-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="no-print bg-[#F2EFE9] text-[#141619] border-t border-[#E6E2DA] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Logo ONLY + Contact Info + Colorful Social Icons */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                referrerPolicy="no-referrer"
                className="h-16 sm:h-20 w-auto object-contain"
              />
            </Link>

            <div className="space-y-2 text-xs text-[#3A4047]">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D94B2B] shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-[#D94B2B] tabular-nums">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D94B2B] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-[#D94B2B]">
                  {settings.email}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                <span>{settings.businessHours}</span>
              </p>
            </div>

            {/* Colorful Social Media Icons (Icon-only) */}
            <div className="flex items-center gap-2.5 pt-1">
              {socialItems.map((item) =>
                item.url ? (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-sm transition-transform hover:scale-105 ${item.className}`}
                  >
                    {item.icon}
                  </a>
                ) : (
                  <Link
                    key={item.name}
                    to="/contact"
                    aria-label={item.name}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-sm transition-transform hover:scale-105 ${item.className}`}
                  >
                    {item.icon}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Shop & Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141619] mb-3.5">Departments</h3>
            <ul className="space-y-2 text-xs text-[#3A4047]">
              <li>
                <Link to="/shop" className="hover:text-[#D94B2B] transition-colors">
                  All Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-[#D94B2B] transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/cart" className="hover:text-[#D94B2B] transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Help */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141619] mb-3.5">Customer Care</h3>
            <ul className="space-y-2 text-xs text-[#3A4047]">
              <li>
                <Link to="/track-order" className="hover:text-[#D94B2B] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#D94B2B] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D94B2B] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#D94B2B] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#D94B2B] transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-[#D94B2B] transition-colors">
                  Return & Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#D94B2B] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#D94B2B] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & COD Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#141619]">Store Updates</h3>
            <p className="text-xs text-[#5A616A]">New stock arrivals in Stationery, Sports, Toys & Cosmetics.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#E6E2DA] rounded-md focus:outline-none focus:border-[#141619]"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-3.5 py-2 bg-[#141619] hover:bg-[#D94B2B] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {subscribing ? '...' : 'Join'}
              </button>
            </form>

            <div className="pt-2 flex items-center gap-2 text-xs font-medium text-[#3A4047]">
              <Truck className="w-4 h-4 text-[#D94B2B]" />
              <span>Cash on Delivery Nationwide</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Well-Placed Admin Button */}
        <div className="mt-10 pt-5 border-t border-[#E6E2DA] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A616A]">
          <p>© {year} M.R.M Store · Malir, Karachi. All rights reserved.</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E6E2DA] hover:border-[#141619] text-[#141619] text-xs font-semibold rounded-md transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-[#D94B2B]" />
            <span>Admin Panel</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
