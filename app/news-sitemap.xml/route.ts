import { getSitemapData } from "@/lib/api";
import { escapeXml } from "@/lib/format";
import { absoluteUrl, postPath } from "@/lib/site";
import { isoDate, xmlResponse } from "@/lib/xml";

export const revalidate = 300;

const WINDOW_MS = 48 * 3600_000;

/** Google News sitemap: posts published in the last 48 hours (max 1000). */
export async function GET() {
  const { posts } = await getSitemapData();
  const now = Date.now();
  const fresh = posts
    .filter((p) => {
      const t = new Date(p.publishedAt).getTime();
      return !Number.isNaN(t) && now - t <= WINDOW_MS && t <= now + 60_000;
    })
    .slice(0, 1000);

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${fresh
  .map(
    (p) => `  <url>
    <loc>${escapeXml(absoluteUrl(postPath(p.slug)))}</loc>
    <news:news>
      <news:publication><news:name>Chaindustry Blog</news:name><news:language>en</news:language></news:publication>
      <news:publication_date>${isoDate(p.publishedAt)}</news:publication_date>
      <news:title>${escapeXml(p.title)}</news:title>
    </news:news>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
  return xmlResponse(body);
}
