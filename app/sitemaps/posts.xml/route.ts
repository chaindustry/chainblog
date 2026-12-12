import { getSitemapData } from "@/lib/api";
import { escapeXml } from "@/lib/format";
import { absoluteImage } from "@/lib/images";
import { SITE_URL, absoluteUrl, postPath } from "@/lib/site";
import { isoDate, xmlResponse } from "@/lib/xml";

export const revalidate = 300;

/** Every indexable post, with its cover in the image extension. */
export async function GET() {
  const { posts } = await getSitemapData();
  const urls = posts
    .map((p) => {
      const lastmod = isoDate(p.updatedAt || p.publishedAt);
      const img = absoluteImage(p.coverImage?.url, SITE_URL);
      return `  <url>
    <loc>${escapeXml(absoluteUrl(postPath(p.slug)))}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}${
      img
        ? `\n    <image:image><image:loc>${escapeXml(img)}</image:loc>${p.coverImage?.alt ? `<image:title>${escapeXml(p.coverImage.alt)}</image:title>` : ""}</image:image>`
        : ""
    }
  </url>`;
    })
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
  return xmlResponse(body);
}
