import { notFound, permanentRedirect } from "next/navigation";

/**
 * Validates a `/page/N` segment. Page 1 permanently redirects to the base
 * path (one canonical URL per listing); anything that is not a whole number
 * ≥ 2 is a 404.
 */
export function parsePageParam(raw: string, basePath: string): number {
  if (!/^\d{1,4}$/.test(raw)) notFound();
  const n = Number(raw);
  if (n === 1) permanentRedirect(basePath);
  if (n < 1) notFound();
  return n;
}

export const pageSuffix = (page: number) => (page > 1 ? ` – Page ${page}` : "");
