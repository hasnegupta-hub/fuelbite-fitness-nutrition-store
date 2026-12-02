import React, { useState } from 'react';
import { Zap } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-surface-container text-on-surface-variant p-4 text-center ${className}`}
      >
        <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary/15 text-primary border border-primary/30">
          <Zap className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
