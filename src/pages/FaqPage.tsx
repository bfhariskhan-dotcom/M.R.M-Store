import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const FaqPage: React.FC = () => {
  const { content } = useStore();
  const [openId, setOpenId] = useState<string | null>(content.faqs[0]?.id || null);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#8B5CF6] mb-1.5">Help Center</p>
        <h1 className="text-3xl font-bold mrm-gradient-text">Frequently Asked Questions</h1>
      </div>

      <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1.5 mrm-rainbow-bar" />
        <div className="divide-y divide-[#F0EDE6]">
          {content.faqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className={isOpen ? 'bg-gradient-to-r from-[#FDF2F8]/50 via-[#F5F3FF]/40 to-transparent' : ''}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F7]/70 transition-colors"
                >
                  <span className={`text-sm sm:text-base font-semibold ${isOpen ? 'text-[#EC4899]' : 'text-[#141619]'}`}>
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#EC4899]' : 'text-[#5A616A]'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#3A4047] leading-relaxed">{item.answer}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
