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
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css/effect-fade';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { DEMO_PRODUCTS, STORE_IMAGES } from '../data/demoData';
import { fetchCatalogProducts, submitContactInquiry, submitNewsletterEmail } from '../services/storeApi';
import { getDepartmentPalette } from '../utils/departmentColors';

const HERO_OVERLAYS = [
  'from-[#1E1B4B]/90 via-[#4C1D95]/55 to-[#EC4899]/20',
  'from-[#064E3B]/90 via-[#047857]/55 to-[#0EA5E9]/20',
  'from-[#831843]/90 via-[#BE185D]/55 to-[#F59E0B]/20',
];

const HERO_BTN_GRADIENTS = [
  'from-[#FF512F] via-[#EC4899] to-[#8B5CF6]',
  'from-[#10B981] via-[#06B6D4] to-[#2563EB]',
  'from-[#F59E0B] via-[#EC4899] to-[#8B5CF6]',
];

const TESTIMONIAL_THEMES = [
  {
    stripe: 'from-[#4F46E5] to-[#06B6D4]',
    bg: 'from-[#EEF2FF]/70 via-white to-[#F0F9FF]/60',
    border: 'border-[#C7D2FE]',
    star: 'text-[#4F46E5]',
  },
  {
    stripe: 'from-[#EC4899] to-[#8B5CF6]',
    bg: 'from-[#FDF2F8]/70 via-white to-[#F5F3FF]/60',
    border: 'border-[#FBCFE8]',
    star: 'text-[#EC4899]',
  },
  {
    stripe: 'from-[#10B981] to-[#F59E0B]',
    bg: 'from-[#ECFDF5]/70 via-white to-[#FFFBEB]/60',
    border: 'border-[#A7F3D0]',
    star: 'text-[#10B981]',
  },
];

export const HomePage: React.FC = () => {
  const { content, categories, settings, showToast } = useStore();
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS.slice(0, 8));
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loadingProducts, setLoadingProducts] = useState(false);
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
    const loadProducts = async () => {
      try {
        const data = await fetchCatalogProducts({
          category: activeTab !== 'all' ? activeTab : undefined,
          limit: 24,
        });
        if (active) {
          setProducts(data.products || []);
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await submitNewsletterEmail(newsletterEmail.trim());
      setNewsletterEmail('');
      showToast('Subscribed to store updates');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid email', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMsg(true);
    try {
      await submitContactInquiry({
        name: cName,
        phone: cPhone,
        email: '',
        subject: 'Homepage Inquiry',
        message: cMessage,
      });
      setCName('');
      setCPhone('');
      setCMessage('');
      showToast('Inquiry received — we will contact you soon');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send message', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const displayedProducts = products.slice(0, visibleCount);
  const hasMore = products.length > visibleCount;

  return (
    <div className="overflow-x-hidden">
      {/* 1. Colorful Hero Campaign Slider */}
      <section className="relative bg-[#1E1B4B]">
        {content.heroSlides.length > 0 ? (
          <Swiper
            modules={[Navigation, Pagination, Autoplay, EffectFade]}
            effect="fade"
            navigation={{
              prevEl: '.hero-prev-btn',
              nextEl: '.hero-next-btn',
            }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5000, disableOnInteraction: true }}
            loop={content.heroSlides.length > 1}
            className="mrm-hero-swiper w-full h-[400px] sm:h-[490px] lg:h-[550px]"
          >
            {content.heroSlides.map((slide, idx) => {
              const overlay = HERO_OVERLAYS[idx % HERO_OVERLAYS.length];
              const btnGrad = HERO_BTN_GRADIENTS[idx % HERO_BTN_GRADIENTS.length];
              return (
                <SwiperSlide key={slide.id} className="relative w-full h-full">
                  <ResilientImage
                    src={slide.image}
                    alt={slide.title}
                    eager={idx === 0}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${overlay}`}
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55 }}
                      className="max-w-lg text-white space-y-3"
                    >
                      <p className="text-xs font-semibold tracking-wide text-[#FDE047] drop-shadow-sm">
                        {slide.kicker}
                      </p>
                      <h1
                        className="text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.1] tracking-tight drop-shadow-md"
                        style={{ textWrap: 'balance' }}
                      >
                        {slide.title}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-md">
                        {slide.subtitle}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-2.5">
                        <Link
                          to={slide.ctaLink || '/shop'}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r ${btnGrad} text-white text-xs sm:text-sm font-semibold rounded-lg shadow-lg hover:scale-[1.03] active:scale-95 transition-all whitespace-nowrap`}
                        >
                          <span>{slide.ctaLabel || 'Shop Collection'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to="/shop"
                          className="inline-flex items-center px-4 py-2.5 border border-white/45 bg-white/15 backdrop-blur-sm hover:bg-white/25 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                        >
                          Browse All
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </SwiperSlide>
              );
            })}

            <button
              type="button"
              aria-label="Previous slide"
              className="hero-prev-btn hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 hover:bg-gradient-to-r hover:from-[#FF512F] hover:to-[#EC4899] backdrop-blur-md text-white items-center justify-center transition-all shadow-md"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              className="hero-next-btn hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 hover:bg-gradient-to-r hover:from-[#8B5CF6] hover:to-[#0EA5E9] backdrop-blur-md text-white items-center justify-center transition-all shadow-md"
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

      {/* 2. Shop by Category (2-col on mobile, 4-col on desktop with distinct gradients) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mrm-gradient-text mb-1">
              Departments
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-bold mrm-gradient-text hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            <span>All Products</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#EC4899]" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat, idx) => {
            const fromX = idx % 2 === 0 ? -20 : 20;
            const pal = getDepartmentPalette(cat.slug);
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, x: fromX, y: 12 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to={`/category/${cat.slug}`}
                  className={`group block bg-gradient-to-br ${pal.softBg} border ${pal.border} ${pal.hoverBorder} rounded-xl overflow-hidden transition-all duration-300 ${pal.shadow}`}
                >
                  <div className={`h-1.5 w-full bg-gradient-to-r ${pal.gradient}`} />
                  <div className="aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 sm:p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className={`text-sm sm:text-base font-bold transition-colors truncate ${pal.text}`}>
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-[#5A616A] truncate">
                        {typeof cat.product_count === 'number' ? `${cat.product_count} items` : 'Explore'}
                      </p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${pal.gradient} text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products (2-col mobile, 4-col desktop with colorful filter tabs) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mrm-gradient-text mb-1">
              Curated Stock
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
              Featured Products
            </h2>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-gradient-to-r from-[#FFF1F2] via-[#F5F3FF] to-[#ECFDF5] border border-[#E6E2DA] rounded-xl overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setVisibleCount(8);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'all'
                  ? 'mrm-btn-colorful shadow-sm'
                  : 'text-[#3A4047] hover:bg-white/80'
              }`}
            >
              All
            </button>
            {categories.map((cat) => {
              const pal = getDepartmentPalette(cat.slug);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(cat.slug);
                    setVisibleCount(8);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                    activeTab === cat.slug
                      ? `bg-gradient-to-r ${pal.gradient} text-white shadow-sm`
                      : 'text-[#3A4047] hover:bg-white/80'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden animate-pulse">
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
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.38, delay: (idx % 4) * 0.06 }}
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
                  className="px-5 py-2.5 border border-[#8B5CF6] text-[#6D28D9] bg-white text-xs font-semibold rounded-lg hover:bg-gradient-to-r hover:from-[#8B5CF6] hover:to-[#EC4899] hover:text-white hover:border-transparent transition-all"
                >
                  Load More
                </button>
              )}
              <Link
                to="/shop"
                className="px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-lg shadow-sm"
              >
                View Full Catalog
              </Link>
            </div>
          </>
        )}
      </section>

      {/* 4. Store Service Pillars (Colorful Gradient Cards + Directional Animations) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            {
              icon: <Truck className="w-5 h-5 text-white" />,
              title: 'Cash on Delivery',
              detail: 'Pay safely at your doorstep anywhere in Pakistan.',
              iconBg: 'from-[#0EA5E9] to-[#2563EB]',
              cardBg: 'from-[#EFF6FF] to-white border-[#BFDBFE]',
              dir: -22,
            },
            {
              icon: <PackageCheck className="w-5 h-5 text-white" />,
              title: 'Verified Quality',
              detail: 'Inspected stationery, sports gear, toys, and cosmetics.',
              iconBg: 'from-[#10B981] to-[#059669]',
              cardBg: 'from-[#ECFDF5] to-white border-[#A7F3D0]',
              dir: -12,
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-white" />,
              title: 'Malir Storefront',
              detail: 'Local pickup near Jamia Millia College, Karachi.',
              iconBg: 'from-[#F59E0B] to-[#EA580C]',
              cardBg: 'from-[#FFFBEB] to-white border-[#FDE68A]',
              dir: 12,
            },
            {
              icon: <RotateCcw className="w-5 h-5 text-white" />,
              title: '7-Day Exchange',
              detail: 'Easy exchange on unused items in original packaging.',
              iconBg: 'from-[#EC4899] to-[#8B5CF6]',
              cardBg: 'from-[#FDF2F8] to-white border-[#FBCFE8]',
              dir: 22,
            },
          ].map((pillar, i) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, x: pillar.dir }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className={`bg-gradient-to-br ${pillar.cardBg} border rounded-xl p-4 sm:p-5 space-y-2.5 shadow-sm transition-shadow hover:shadow-md`}
            >
              <div
                className={`w-10 h-10 rounded-lg bg-gradient-to-br ${pillar.iconBg} flex items-center justify-center shadow-sm`}
              >
                {pillar.icon}
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#141619]">{pillar.title}</h3>
              <p className="text-[11px] sm:text-xs text-[#5A616A] leading-relaxed">{pillar.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. About Us Section (Colorful Gradient Framing & Directional Reveal) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-gradient-to-br from-[#FFF1F2] via-white to-[#EEF2FF] border border-[#E9D5FF] rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch shadow-sm">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider mrm-gradient-text">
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
                className="inline-flex items-center gap-1.5 px-4 py-2 mrm-btn-colorful text-xs font-semibold rounded-lg shadow-sm"
              >
                <span>Our Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/shop"
                className="inline-flex items-center px-4 py-2 border border-[#8B5CF6]/40 bg-white hover:border-[#EC4899] text-[#4C1D95] text-xs font-semibold rounded-lg transition-colors"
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
            className="lg:col-span-6 min-h-[240px] bg-[#F2EFE9] relative overflow-hidden"
          >
            <ResilientImage
              src={STORE_IMAGES.heroStationery}
              alt="M.R.M Store shelves and supplies"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* 6. Customer Testimonials Section (Color-Accented Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider mrm-gradient-text mb-1">
            Customer Voices
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141619]">
            Trusted by Karachi Shoppers
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {content.testimonials.map((t, i) => {
            const theme = TESTIMONIAL_THEMES[i % TESTIMONIAL_THEMES.length];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className={`bg-gradient-to-br ${theme.bg} border ${theme.border} rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow`}
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${theme.stripe}`} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className={`flex gap-0.5 ${theme.star}`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-[#141619] leading-relaxed">"{t.quote}"</p>
                  </div>
                  <p className="text-xs text-[#5A616A] pt-2 border-t border-black/5">
                    <span className="font-bold text-[#141619]">{t.name}</span> · {t.location}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 7. Vibrant Gradient Newsletter Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5 text-white shadow-lg"
          style={{
            background: 'linear-gradient(120deg, #4F46E5 0%, #9333EA 35%, #EC4899 70%, #F59E0B 100%)',
          }}
        >
          <div className="space-y-1 max-w-md">
            <h2 className="text-lg sm:text-2xl font-bold text-white">Stay Updated on Fresh Stock</h2>
            <p className="text-xs sm:text-sm text-white/90">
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
              className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-white text-[#141619] placeholder-[#7B828A] rounded-lg focus:outline-none shadow-sm"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-4 py-2.5 bg-[#141619] hover:bg-[#0EA5E9] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-sm"
            >
              {subscribing ? '...' : 'Subscribe'}
            </button>
          </form>
        </motion.div>
      </section>

      {/* 8. Colorful Contact Us Section on Homepage */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 bg-gradient-to-br from-[#F0F9FF] via-white to-[#FDF2F8] border border-[#BAE6FD] rounded-2xl p-6 space-y-4 flex flex-col justify-between shadow-sm"
          >
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider mrm-gradient-text">
                Contact Us
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#141619]">Visit or Message Us</h2>
              <div className="space-y-2.5 text-xs sm:text-sm text-[#3A4047] pt-1">
                <p className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-md bg-gradient-to-br from-[#FF512F] to-[#EC4899] text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <span className="pt-0.5">{settings.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-md bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <a href={`tel:${settings.phone}`} className="hover:text-[#EC4899] tabular-nums font-medium">
                    {settings.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-md bg-gradient-to-br from-[#8B5CF6] to-[#D946EF] text-white flex items-center justify-center shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </span>
                  <a href={`mailto:${settings.email}`} className="hover:text-[#EC4899] font-medium">
                    {settings.email}
                  </a>
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-md bg-gradient-to-br from-[#10B981] to-[#F59E0B] text-white flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </span>
                  <span className="pt-0.5">{settings.businessHours}</span>
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-bold mrm-gradient-text hover:opacity-80 pt-2"
            >
              <span>Open Map & Full Contact Page</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#EC4899]" />
            </Link>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            onSubmit={handleContact}
            className="lg:col-span-7 bg-gradient-to-br from-white via-[#FFF9FB] to-[#F5F3FF] border border-[#FBCFE8] rounded-2xl p-6 space-y-3 shadow-sm"
          >
            <h3 className="text-base font-bold text-[#141619]">Quick Inquiry</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Your Name *"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#EC4899]"
              />
              <input
                type="tel"
                required
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                placeholder="Phone Number *"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#0EA5E9]"
              />
            </div>
            <textarea
              required
              rows={3}
              value={cMessage}
              onChange={(e) => setCMessage(e.target.value)}
              placeholder="Ask about product stock, school kits, or bulk orders..."
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={sendingMsg}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 mrm-btn-colorful text-xs font-semibold rounded-lg shadow-sm"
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
