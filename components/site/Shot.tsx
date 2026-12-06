import Image from 'next/image';

/**
 * A picture slot: the owner's photo when there is one (fills the frame),
 * otherwise a cabinet render sitting on a soft background.
 */
export default function Shot({
  photo,
  render,
  alt,
  sizes,
  priority,
  pad = 'p-8',
  className = '',
  hover = false,
}: {
  photo?: { url: string; caption?: string | null } | null;
  render: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  pad?: string;
  className?: string;
  hover?: boolean;
}) {
  const zoom = hover ? 'transition-transform duration-700 group-hover:scale-[1.03]' : '';
  return (
    <div className={`relative overflow-hidden bg-bone ${className}`}>
      {photo ? (
        <Image src={photo.url} alt={photo.caption || alt} fill priority={priority} sizes={sizes} className={`object-cover ${zoom}`} />
      ) : (
        <Image src={render} alt={alt} fill priority={priority} sizes={sizes} className={`object-contain ${pad} ${zoom}`} />
      )}
    </div>
  );
}
