import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';

export const HomePage: React.FC = () => {
  const { content, categories, settings, showToast } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [visibleCount, setVisibleCount] = useState(8);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  // Contact form state
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        const params = new URLSearchParams({ limit: '24' });
        if (activeTab !== 'all') params.set('category', activeTab);
        const res = await fetch(`/api/products?${params.toString()}`);
        if (res.ok && active) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    };
    fetchProducts();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleNewsletter = async (e: React.FormEvent) => {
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
      if (!res.ok) showToast(data.error || 'Invalid email', 'error');
      else {
        setNewsletterEmail('');
        showToast('Subscribed to store updates');
      }
    } finally {
      setSubscribing(false);
    }
  };

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMsg(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cName,
          phone: cPhone,
          email: '',
          subject: 'Homepage Inquiry',
          message: cMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) showToast(data.error || 'Could not send message', 'error');
      else {
        setCName('');
        setCPhone('');
        setCMessage('');
        showToast('Inquiry received — we will contact you soon');
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const displayedProducts = products.slice(0, visibleCount);
  const hasMore = products.length > visibleCount;

  return (
    <div className="overflow-x-hidden">
      {/* 1. Hero Campaign Slider */}
      <section className="relative bg-[#141619]">
        {content.heroSlides.length > 0 ? (
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation={{
              prevEl: '.hero-prev-btn',
              nextEl: '.hero-next-btn',
            }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5500, disableOnInteraction: true }}
            loop={content.heroSlides.length > 1}
            className="mrm-hero-swiper w-full h-[400px] sm:h-[490px] lg:h-[550px]"
          >
            {content.heroSlides.map((slide, idx) => (
              <SwiperSlide key={slide.id} className="relative w-full h-full">
                <ResilientImage
                  src={slide.image}
                  alt={slide.title}
                  eager={idx === 0}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#141619]/88 via-[#141619]/55 to-[#141619]/15"
                  aria-hidden="true"
                />
                <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                  <div className="max-w-lg text-white space-y-3">
                    <p className="text-xs font-medium tracking-wide text-[#F3D5C8]">
                      {slide.kicker}
                    </p>
                    <h1
                      className="text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.1] tracking-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      {slide.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-md">
                      {slide.subtitle}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-2.5">
                      <Link
                        to={slide.ctaLink || '/shop'}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D94B2B] hover:bg-[#B83B1F] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>{slide.ctaLabel || 'Shop Collection'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/shop"
                        className="inline-flex items-center px-4 py-2 border border-white/35 hover:bg-white/10 text-white text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                      >
                        Browse All
                      </Link>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}

            <button
              type="button"
              aria-label="Previous slide"
              className="hero-prev-btn hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm text-white items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              className="hero-next-btn hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-sm text-white items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </Swiper>
        ) : (
          <div className="h-[400px] flex items-center justify-center text-white/70 text-sm">
            Loading collection...
          </div>
        )}
      </section>

      {/* 2. Shop by Category (2-col on mobile, 4-col on desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B] mb-1">
              Departments
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141619] hover:text-[#D94B2B] transition-colors whitespace-nowrap"
          >
            <span>All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat, idx) => {
            const fromX = idx % 2 === 0 ? -18 : 18;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, x: fromX, y: 12 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
              >
                <Link
                  to={`/category/${cat.slug}`}
                  className="group block bg-white border border-[#E6E2DA] rounded-lg overflow-hidden hover:border-[#141619]/40 transition-all"
                >
                  <div className="aspect-[4/3] bg-[#F2EFE9] overflow-hidden">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 sm:p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#141619] group-hover:text-[#D94B2B] transition-colors truncate">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-[#5A616A] truncate">
                        {typeof cat.product_count === 'number' ? `${cat.product_count} items` : 'Explore'}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#5A616A] group-hover:text-[#D94B2B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured & New Arrivals (2-col mobile, 4-col desktop) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B] mb-1">
              Curated Stock
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
              Featured Products
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setVisibleCount(8);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'all'
                  ? 'bg-white text-[#141619] shadow-sm'
                  : 'text-[#5A616A] hover:text-[#141619]'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveTab(cat.slug);
                  setVisibleCount(8);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === cat.slug
                    ? 'bg-white text-[#141619] shadow-sm'
                    : 'text-[#5A616A] hover:text-[#141619]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </motion.div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-[#E6E2DA] rounded-lg overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-[#F2EFE9]" />
                <div className="p-3 space-y-2">
                  <div className="h-3 w-16 bg-[#E6E2DA] rounded" />
                  <div className="h-4 w-3/4 bg-[#E6E2DA] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {displayedProducts.map((prod, idx) => (
                <motion.div
                  key={prod.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                >
                  <ProductCard product={prod} />
                </motion.div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-3">
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 8)}
                  className="px-4 py-2 border border-[#141619] text-[#141619] text-xs font-semibold rounded-md hover:bg-[#141619] hover:text-white transition-colors"
                >
                  Load More
                </button>
              )}
              <Link
                to="/shop"
                className="px-4 py-2 bg-[#141619] text-white text-xs font-semibold rounded-md hover:bg-[#D94B2B] transition-colors"
              >
                View Full Catalog
              </Link>
            </div>
          </>
        )}
      </section>

      {/* 4. Store Service Pillars (Directional Animated Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            {
              icon: <Truck className="w-5 h-5 text-[#D94B2B]" />,
              title: 'Cash on Delivery',
              detail: 'Pay safely at your doorstep anywhere in Pakistan.',
              dir: -20,
            },
            {
              icon: <PackageCheck className="w-5 h-5 text-[#D94B2B]" />,
              title: 'Verified Quality',
              detail: 'Inspected stationery, sports gear, toys, and cosmetics.',
              dir: -10,
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-[#D94B2B]" />,
              title: 'Malir Storefront',
              detail: 'Local pickup near Jamia Millia College, Karachi.',
              dir: 10,
            },
            {
              icon: <RotateCcw className="w-5 h-5 text-[#D94B2B]" />,
              title: '7-Day Exchange',
              detail: 'Easy exchange on unused items in original packaging.',
              dir: 20,
            },
          ].map((pillar, i) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, x: pillar.dir }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="bg-white border border-[#E6E2DA] rounded-lg p-4 sm:p-5 space-y-2"
            >
              {pillar.icon}
              <h3 className="text-xs sm:text-sm font-bold text-[#141619]">{pillar.title}</h3>
              <p className="text-[11px] sm:text-xs text-[#5A616A] leading-relaxed">{pillar.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. About Us Section (Left/Right Directional Reveal) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden grid lg:grid-cols-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B]">
              About Us
            </p>
            <h2
              className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#141619] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {content.about.heading || 'Your neighborhood store in Malir, Karachi.'}
            </h2>
            <p className="text-xs sm:text-sm text-[#3A4047] leading-relaxed">
              {content.about.lead}
            </p>
            <div className="pt-1 flex flex-wrap gap-2.5">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141619] hover:bg-[#D94B2B] text-white text-xs font-semibold rounded-md transition-colors"
              >
                <span>Our Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center px-4 py-2 border border-[#E6E2DA] hover:border-[#141619] text-[#141619] text-xs font-semibold rounded-md transition-colors"
              >
                Shop Departments
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 min-h-[240px] bg-[#F2EFE9]"
          >
            <ResilientImage
              src="/src/assets/images/hero_stationery_studio_1796108225377.jpg"
              alt="M.R.M Store shelves and supplies"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* 6. Customer Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B] mb-1">
            Customer Voices
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
            Trusted by Karachi Shoppers
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {content.testimonials.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-white border border-[#E6E2DA] rounded-lg p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex gap-0.5 text-[#D94B2B]">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#141619] leading-relaxed">"{t.quote}"</p>
              </div>
              <p className="text-xs text-[#5A616A] pt-2 border-t border-[#F0EDE6]">
                <span className="font-semibold text-[#141619]">{t.name}</span> · {t.location}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. Newsletter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="bg-[#F2EFE9] border border-[#E6E2DA] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5"
        >
          <div className="space-y-1 max-w-md">
            <h2 className="text-lg sm:text-xl font-bold text-[#141619]">Stay Updated on Fresh Stock</h2>
            <p className="text-xs sm:text-sm text-[#5A616A]">
              Receive seasonal restock updates across stationery, sports, toys, and cosmetics.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex gap-2 w-full md:w-auto md:min-w-[340px]">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white border border-[#E6E2DA] rounded-md focus:outline-none focus:border-[#141619]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-4 py-2 bg-[#D94B2B] hover:bg-[#B83B1F] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
            >
              {subscribing ? '...' : 'Subscribe'}
            </button>
          </form>
        </motion.div>
      </section>

      {/* 8. Contact Us Section on Homepage */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-xl p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D94B2B]">
                Contact Us
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#141619]">Visit or Message Us</h2>
              <div className="space-y-2.5 text-xs sm:text-sm text-[#3A4047] pt-1">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#D94B2B] shrink-0" />
                  <a href={`tel:${settings.phone}`} className="hover:text-[#D94B2B] tabular-nums">
                    {settings.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#D94B2B] shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#D94B2B]">
                    {settings.email}
                  </a>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#D94B2B] shrink-0 mt-0.5" />
                  <span>{settings.businessHours}</span>
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D94B2B] hover:underline pt-2"
            >
              <span>Open Map & Full Contact Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            onSubmit={handleContact}
            className="lg:col-span-7 bg-white border border-[#E6E2DA] rounded-xl p-6 space-y-3"
          >
            <h3 className="text-base font-bold text-[#141619]">Quick Inquiry</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Your Name *"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
              <input
                type="tel"
                required
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                placeholder="Phone Number *"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>
            <textarea
              required
              rows={3}
              value={cMessage}
              onChange={(e) => setCMessage(e.target.value)}
              placeholder="Ask about product stock, school kits, or bulk orders..."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
            />
            <button
              type="submit"
              disabled={sendingMsg}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141619] hover:bg-[#D94B2B] text-white text-xs font-semibold rounded-md transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sendingMsg ? 'Sending...' : 'Send Message'}</span>
            </button>
          </motion.form>
        </div>
      </section>
    </div>
  );
};
