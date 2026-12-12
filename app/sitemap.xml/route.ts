import { getSitemapData } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import { isoDate, xmlResponse } from "@/lib/xml";

export const revalidate = 300;

/** Sitemap index → posts + pages sitemaps. */
export async function GET() {
  const data = await getSitemapData();
  const latest = (list: { updatedAt: string }[]) =>
    list.reduce<string | undefined>((max, x) => (!max || x.updatedAt > max ? x.updatedAt : max), undefined);
  const postsMod = isoDate(latest(data.posts));
  const pagesMod = isoDate(latest([...data.categories, ...data.tags, ...data.authors, ...data.posts]));

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemaps/posts.xml</loc>${postsMod ? `<lastmod>${postsMod}</lastmod>` : ""}</sitemap>
  <sitemap><loc>${SITE_URL}/sitemaps/pages.xml</loc>${pagesMod ? `<lastmod>${pagesMod}</lastmod>` : ""}</sitemap>
</sitemapindex>
`;
  return xmlResponse(body);
}
