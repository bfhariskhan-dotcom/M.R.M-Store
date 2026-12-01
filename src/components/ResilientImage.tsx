import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { resolveStoreAssetUrl } from '../data/demoData';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
}) => {
  const resolvedSrc = resolveStoreAssetUrl(src);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2EFE9] text-[#5A616A] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 opacity-40 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-tight opacity-75 line-clamp-2 max-w-[160px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
