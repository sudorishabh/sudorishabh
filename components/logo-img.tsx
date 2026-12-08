'use client';

import { useState, type ReactNode } from 'react';

/**
 * Remote logo with a monogram fallback when the image is missing or fails to
 * load. A plain <img>: the icons are tiny SVGs from a CDN, which next/image
 * would only proxy without making them any smaller.
 */
export function LogoImg({ src, size, className, fallback }: { src?: string; size: number; className?: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=''
      width={size}
      height={size}
      loading='lazy'
      decoding='async'
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
