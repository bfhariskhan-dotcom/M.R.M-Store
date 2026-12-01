import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const FaqPage: React.FC = () => {
  const { content } = useStore();
  const [openId, setOpenId] = useState<string | null>(content.faqs[0]?.id || null);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D94B2B] mb-1.5">Help Center</p>
        <h1 className="text-3xl font-bold text-[#141619]">Frequently Asked Questions</h1>
      </div>

      <div className="bg-white border border-[#E6E2DA] rounded-xl divide-y divide-[#F0EDE6]">
        {content.faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F7] transition-colors"
              >
                <span className="text-sm sm:text-base font-semibold text-[#141619]">{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#5A616A] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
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
  );
};
