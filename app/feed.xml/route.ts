import { getPosts, getSettings } from "@/lib/api";
import { escapeXml } from "@/lib/format";
import { absoluteImage } from "@/lib/images";
import { DEFAULT_DESCRIPTION, SITE_URL, absoluteUrl, postPath } from "@/lib/site";
import { xmlResponse } from "@/lib/xml";

export const revalidate = 300;

/** RSS 2.0, latest 30 posts. */
export async function GET() {
  const [settings, posts] = await Promise.all([getSettings(), getPosts({ limit: 30, soft: true })]);
  const title = settings.siteTitle;
  const items = posts.items
    .map((p) => {
      const url = absoluteUrl(postPath(p.slug));
      const img = absoluteImage(p.coverImage?.url, SITE_URL);
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(p.excerpt)}</description>${p.author ? `\n      <dc:creator>${escapeXml(p.author.name)}</dc:creator>` : ""}${
        p.category ? `\n      <category>${escapeXml(p.category.name)}</category>` : ""
      }${p.tags.map((t) => `\n      <category>${escapeXml(t.name)}</category>`).join("")}${
        img ? `\n      <media:content url="${escapeXml(img)}" medium="image" />` : ""
      }
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(settings.tagline || DEFAULT_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image><url>${SITE_URL}/icon.png</url><title>${escapeXml(title)}</title><link>${SITE_URL}</link></image>${
      posts.items[0] ? `\n    <lastBuildDate>${new Date(posts.items[0].updatedAt || posts.items[0].publishedAt).toUTCString()}</lastBuildDate>` : ""
    }
${items}
  </channel>
</rss>
`;
  return xmlResponse(body, "application/rss+xml; charset=utf-8");
}
