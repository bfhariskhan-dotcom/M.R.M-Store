import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_IMAGES } from '../data/demoData';

const HIGHLIGHT_GRADIENTS = [
  'from-[#FF512F] to-[#EC4899]',
  'from-[#0EA5E9] to-[#4F46E5]',
  'from-[#10B981] to-[#F59E0B]',
];

export const AboutPage: React.FC = () => {
  const { content, settings } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <section className="grid lg:grid-cols-12 gap-10 items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 flex flex-col justify-center space-y-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider mrm-gradient-text">About M.R.M Store</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#141619] tracking-tight" style={{ textWrap: 'balance' }}>
            {content.about.heading || 'Your neighborhood multi-department store in Malir, Karachi.'}
          </h1>
          <p className="text-base text-[#3A4047] leading-relaxed">{content.about.lead}</p>
          <p className="text-sm text-[#5A616A] leading-relaxed">{content.about.story}</p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 mrm-btn-colorful text-sm font-semibold rounded-lg shadow-sm"
            >
              <span>Browse Store</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#8B5CF6]/40 bg-white text-[#4C1D95] text-sm font-semibold rounded-lg hover:border-[#EC4899] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#EC4899]" />
              <span>Visit Malir Shop</span>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 rounded-2xl overflow-hidden bg-[#F2EFE9] border border-[#E9D5FF] shadow-md min-h-[320px]"
        >
          <ResilientImage
            src={STORE_IMAGES.heroStationery}
            alt="M.R.M Store curated collection"
            className="w-full h-full object-cover"
          />
        </motion.div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {content.about.highlights.map((h, i) => {
          const grad = HIGHLIGHT_GRADIENTS[i % HIGHLIGHT_GRADIENTS.length];
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden shadow-sm"
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${grad}`} />
              <div className="p-6 space-y-2">
                <p className="text-xs font-mono-num font-bold mrm-gradient-text">0{i + 1}.</p>
                <h2 className="text-lg font-bold text-[#141619]">{h.title}</h2>
                <p className="text-sm text-[#5A616A] leading-relaxed">{h.detail}</p>
              </div>
            </motion.div>
          );
        })}
      </section>

      <section
        className="rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white shadow-lg"
        style={{
          background: 'linear-gradient(120deg, #4F46E5 0%, #9333EA 45%, #EC4899 100%)',
        }}
      >
        <div>
          <h2 className="text-lg font-bold text-white">Store Location & Hours</h2>
          <p className="text-sm text-white/90 mt-1">{settings.address}</p>
          <p className="text-xs text-white/80 mt-1">{settings.businessHours}</p>
        </div>
        <Link
          to="/contact"
          className="px-5 py-2.5 bg-white text-[#141619] hover:bg-[#FDE047] text-xs font-bold rounded-lg whitespace-nowrap self-start sm:self-center transition-colors shadow-sm"
        >
          Contact Store
        </Link>
      </section>
    </div>
  );
};
