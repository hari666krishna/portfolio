import React, { useState } from 'react';

interface EditorialImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClass?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#191919] border border-[#343434] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="px-6 text-center">
          <p className="font-serif text-lg italic text-[#A3A3A3]">
            {fallbackTitle || alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block w-full h-full object-cover ${className}`}
    />
  );
};
