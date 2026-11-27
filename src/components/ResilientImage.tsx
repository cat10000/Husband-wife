import { useState } from 'react';
import { Film } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ResilientImage({ src, alt, title, className = '' }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] via-[#E5ECEB] to-[#DDE4EC] text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-7 h-7 mb-2 text-[#1D3557]/70" />
        <span className="text-xs font-medium text-slate-700">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
