import Image from "next/image";
import { isOptimizable } from "@/lib/images";
import type { ImageRef } from "@/lib/types";

/** 16:9 cover with reserved space. Falls back to a branded gradient when there is no picture. */
export function CoverImage({
  image,
  sizes,
  priority = false,
  className = "",
  label,
}: {
  image?: ImageRef;
  sizes: string;
  priority?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <div className={`relative aspect-[16/9] w-full overflow-hidden bg-subtle ${className}`}>
      {image?.url ? (
        isOptimizable(image.url) ? (
          <Image
            src={image.url}
            alt={image.alt || ""}
            fill
            sizes={sizes}
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            className="object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt || ""}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-end bg-gradient-to-br from-primary-80 via-primary-60 to-secondary-50 p-5"
        >
          {label ? <span className="text-sm font-semibold uppercase tracking-wider text-white/80">{label}</span> : null}
        </div>
      )}
    </div>
  );
}
