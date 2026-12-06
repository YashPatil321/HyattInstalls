import Image from 'next/image';
import type { ReactNode } from 'react';

/**
 * A picture slot: the owner's photo when there is one (fills the frame),
 * otherwise the illustration passed as the fallback.
 */
export default function Shot({
  photo,
  fallback,
  alt,
  sizes,
  priority,
  className = '',
  hover = false,
}: {
  photo?: { url: string; caption?: string | null } | null;
  fallback: ReactNode;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  hover?: boolean;
}) {
  const zoom = hover ? 'transition-transform duration-700 ease-out group-hover:scale-[1.035]' : '';
  return (
    <div className={`relative overflow-hidden bg-bone ${className}`}>
      {photo ? (
        <Image src={photo.url} alt={photo.caption || alt} fill priority={priority} sizes={sizes} className={`object-cover ${zoom}`} />
      ) : (
        <div className={`absolute inset-0 ${zoom}`}>{fallback}</div>
      )}
    </div>
  );
}
