/** Hosts next/image may optimise (must match images.remotePatterns in next.config.ts). */
const OPTIMIZABLE = [/^[a-z0-9.-]+\.amazonaws\.com$/i, /^res\.cloudinary\.com$/i];

export function isOptimizable(src: string | undefined): boolean {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && OPTIMIZABLE.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

/** Absolute URL for an image reference (for OG tags and JSON-LD). */
export function absoluteImage(src: string | undefined, origin: string): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  return `${origin}${src.startsWith("/") ? "" : "/"}${src}`;
}
