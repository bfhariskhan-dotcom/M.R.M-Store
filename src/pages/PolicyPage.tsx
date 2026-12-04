import React from 'react';
import { useStore } from '../context/StoreContext';

interface PolicyPageProps {
  type: 'privacy' | 'terms' | 'shipping' | 'returns';
}

const TITLES: Record<PolicyPageProps['type'], string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  shipping: 'Shipping Policy',
  returns: 'Return & Exchange Policy',
};

export const PolicyPage: React.FC<PolicyPageProps> = ({ type }) => {
  const { content, settings } = useStore();
  const body = content.policies[type] || '';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
        <div className="h-1.5 mrm-rainbow-bar" />
        <div className="p-6 sm:p-10 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0EA5E9] mb-1">M.R.M Store Policies</p>
            <h1 className="text-3xl font-bold mrm-gradient-text">{TITLES[type]}</h1>
          </div>
          <div className="text-sm sm:text-base text-[#3A4047] leading-relaxed whitespace-pre-line">{body}</div>
          <div className="pt-5 border-t border-[#F0EDE6] text-xs text-[#5A616A]">
            Questions? Contact us at {settings.email} or call {settings.phone} ({settings.address}).
          </div>
        </div>
      </div>
    </div>
  );
};
