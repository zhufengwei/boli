/* eslint-disable @next/next/no-img-element */
import type { CmsImage as CmsImageData } from "@/lib/site-content";

interface CmsImageProps {
  image: CmsImageData;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function CmsImage({ image, alt, className, priority = false }: CmsImageProps) {
  return (
    <img
      className={className}
      src={image.url}
      alt={alt || image.alt || ""}
      width={image.width}
      height={image.height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
