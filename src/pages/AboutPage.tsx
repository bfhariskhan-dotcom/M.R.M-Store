import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_IMAGES } from '../data/demoData';

export const AboutPage: React.FC = () => {
  const { content, settings } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <section className="grid lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D94B2B]">About M.R.M Store</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#141619] tracking-tight" style={{ textWrap: 'balance' }}>
            {content.about.heading || 'Your neighborhood multi-department store in Malir, Karachi.'}
          </h1>
          <p className="text-base text-[#3A4047] leading-relaxed">{content.about.lead}</p>
          <p className="text-sm text-[#5A616A] leading-relaxed">{content.about.story}</p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#141619] text-white text-sm font-semibold rounded-md hover:bg-[#D94B2B] transition-colors"
            >
              <span>Browse Store</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#E6E2DA] bg-white text-[#141619] text-sm font-semibold rounded-md hover:border-[#141619] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#D94B2B]" />
              <span>Visit Malir Shop</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden bg-[#F2EFE9] border border-[#E6E2DA] min-h-[320px]">
          <ResilientImage
            src={STORE_IMAGES.heroStationery}
            alt="M.R.M Store curated collection"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {content.about.highlights.map((h, i) => (
          <div key={i} className="bg-white border border-[#E6E2DA] rounded-lg p-6 space-y-2">
            <p className="text-xs font-mono-num font-semibold text-[#D94B2B]">0{i + 1}.</p>
            <h2 className="text-lg font-bold text-[#141619]">{h.title}</h2>
            <p className="text-sm text-[#5A616A] leading-relaxed">{h.detail}</p>
          </div>
        ))}
      </section>

      <section className="bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#141619]">Store Location & Hours</h2>
          <p className="text-sm text-[#5A616A] mt-1">{settings.address}</p>
          <p className="text-xs text-[#7B828A] mt-1">{settings.businessHours}</p>
        </div>
        <Link
          to="/contact"
          className="px-4 py-2 bg-[#D94B2B] text-white text-xs font-semibold rounded-md whitespace-nowrap self-start sm:self-center"
        >
          Contact Store
        </Link>
      </section>
    </div>
  );
};
