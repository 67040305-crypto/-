import React, { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackGradient?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackGradient = 'from-[#14532D] via-[#0284C7] to-[#D97706]',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-white p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="w-10 h-10 opacity-90 mb-2" />
        {fallbackLabel && <span className="font-display text-sm font-semibold">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
};
