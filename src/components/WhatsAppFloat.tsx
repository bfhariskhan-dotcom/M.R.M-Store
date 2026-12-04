import React from 'react';
import { useStore } from '../context/StoreContext';

export const WhatsAppFloat: React.FC = () => {
  const { settings } = useStore();
  const cleanNumber = (settings.whatsappNumber || '923073503198').replace(/\D/g, '');
  const href = `https://wa.me/${cleanNumber}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="no-print fixed bottom-5 left-5 z-40 group flex items-center justify-center focus-visible:outline-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full opacity-60 blur-[2px] animate-ping"
        style={{ background: 'linear-gradient(135deg, #10B981, #06B6D4)' }}
      />
      <span className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#25D366] via-[#10B981] to-[#059669] text-white shadow-lg shadow-emerald-500/35 ring-2 ring-white group-hover:scale-110 active:scale-95 transition-transform duration-200 flex items-center justify-center">
        <svg viewBox="0 0 32 32" className="w-6 h-6 fill-current" aria-hidden="true">
          <path d="M16 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.51L3.02 29l6.65-1.74A12.93 12.93 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.06 0-4.08-.56-5.84-1.61l-.42-.25-3.95 1.03 1.05-3.85-.27-.44A10.56 10.56 0 015.38 16C5.38 10.14 10.14 5.38 16 5.38S26.62 10.14 26.62 16 21.86 26.62 16 26.62zm5.79-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.58-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
        </svg>
      </span>
    </a>
  );
};
