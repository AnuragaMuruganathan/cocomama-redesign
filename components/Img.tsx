/* eslint-disable @next/next/no-img-element */
import images from "@/lib/images.json";

type Name = keyof typeof images;
type Entry = { w: number; h: number; lg: string; set: [string, number][] };

type Props = {
  name: Name;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  position?: string;
  fit?: "cover" | "contain";
};

/**
 * Responsive image from the pre-built WebP variants in public/img (480px, mid, large).
 * The project runs with images.unoptimized, so the srcset is built here instead of by
 * the Vercel optimisation service. `priority` only makes the image eager: no
 * fetchPriority, because React would hoist a preload for it into every page that
 * prefetches this route.
 */
export default function Img({ name, alt, sizes = "100vw", priority, className, position, fit = "cover" }: Props) {
  const e = images[name] as unknown as Entry;
  const srcSet = e.set.length > 1 ? e.set.map(([src, w]) => `${src} ${w}w`).join(", ") : undefined;
  return (
    <img
      src={e.lg}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={e.w}
      height={e.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={className}
      style={{ objectFit: fit, objectPosition: position }}
    />
  );
}
