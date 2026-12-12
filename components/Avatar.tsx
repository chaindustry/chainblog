import Image from "next/image";
import { initials } from "@/lib/format";
import { isOptimizable } from "@/lib/images";

export function Avatar({ name, src, size = 40, className = "" }: { name: string; src?: string; size?: number; className?: string }) {
  if (src) {
    return isOptimizable(src) ? (
      <Image src={src} alt="" width={size} height={size} className={`shrink-0 rounded-full object-cover ${className}`} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" width={size} height={size} loading="lazy" className={`shrink-0 rounded-full object-cover ${className}`} />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-tint font-semibold text-brand-strong dark:text-brand ${className}`}
    >
      {initials(name)}
    </span>
  );
}
