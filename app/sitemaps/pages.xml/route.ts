import { getSitemapData } from "@/lib/api";
import { escapeXml } from "@/lib/format";
import { absoluteUrl, authorPath, categoryPath, tagPath } from "@/lib/site";
import { isoDate, xmlResponse } from "@/lib/xml";

export const revalidate = 300;

/** Home, the article index, categories (pillar pages), tags and authors. */
export async function GET() {
  const data = await getSitemapData();
  const newest = data.posts.reduce<string | undefined>((m, p) => (!m || p.updatedAt > m ? p.updatedAt : m), undefined);
  const entries: { loc: string; lastmod?: string }[] = [
    { loc: absoluteUrl("/"), lastmod: newest },
    { loc: absoluteUrl("/posts"), lastmod: newest },
    ...data.categories.map((c) => ({ loc: absoluteUrl(categoryPath(c.slug)), lastmod: c.updatedAt })),
    ...data.tags.map((t) => ({ loc: absoluteUrl(tagPath(t.slug)), lastmod: t.updatedAt })),
    ...data.authors.map((a) => ({ loc: absoluteUrl(authorPath(a.slug)), lastmod: a.updatedAt })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map((e) => {
    const lm = isoDate(e.lastmod);
    return `  <url><loc>${escapeXml(e.loc)}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}</url>`;
  })
  .join("\n")}
</urlset>
`;
  return xmlResponse(body);
}
