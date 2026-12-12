import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "./JsonLd";
import { ListingHeader } from "./ListingHeader";
import { Pagination } from "./Pagination";
import { EmptyState, PostGrid } from "./PostCard";
import { PostContent } from "./PostContent";
import { getCategory, getPosts, getTag } from "@/lib/api";
import { plainText, truncate } from "@/lib/format";
import { breadcrumbLd, collectionLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { pageSuffix } from "@/lib/paging";
import { categoryPath, tagPath } from "@/lib/site";

type Kind = "category" | "tag";
const SLUG_RE = /^[a-z0-9-]{1,120}$/i;

async function load(kind: Kind, slug: string) {
  if (!SLUG_RE.test(slug)) notFound();
  if (kind === "category") {
    const c = await getCategory(slug);
    if (!c) notFound();
    return {
      name: c.name,
      title: c.seoTitle || `${c.name}: Guides and Articles`,
      description: c.seoDescription || c.description || `Everything we have written about ${c.name}.`,
      lead: c.description,
      introHtml: c.introHtml,
      path: (p: number) => categoryPath(slug, p),
      kicker: "Topic",
    };
  }
  const t = await getTag(slug);
  if (!t) notFound();
  return {
    name: t.name,
    title: `${t.name}: Articles and Guides`,
    description: t.description || `Articles about ${t.name} on the Chaindustry Blog.`,
    lead: t.description,
    introHtml: "",
    path: (p: number) => tagPath(slug, p),
    kicker: "Tag",
  };
}

export async function taxonomyMetadata(kind: Kind, slug: string, page: number): Promise<Metadata> {
  const t = await load(kind, slug);
  return pageMetadata({
    title: `${t.title}${pageSuffix(page)}`,
    description: truncate(plainText(t.description), 170),
    path: t.path(page),
  });
}

/** Category (pillar page: intro first, then posts) and tag listings. */
export async function TaxonomyListing({ kind, slug, page }: { kind: Kind; slug: string; page: number }) {
  const t = await load(kind, slug);
  const data = await getPosts({ [kind]: slug, page });
  if (page > 1 && !data.items.length) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    ...(kind === "tag" ? [{ name: "Tags", path: "/posts" }] : []),
    { name: kind === "tag" ? `#${t.name}` : t.name, path: t.path(1) },
    ...(page > 1 ? [{ name: `Page ${page}`, path: t.path(page) }] : []),
  ];
  // "Tags" has no page of its own; keep it out of the visible trail and the JSON-LD.
  const trail = crumbs.filter((c) => c.name !== "Tags");

  return (
    <>
      <ListingHeader
        crumbs={trail}
        kicker={t.kicker}
        title={page > 1 ? `${t.name}, page ${page}` : kind === "tag" ? `#${t.name}` : t.name}
        description={t.lead}
      >
        <p className="mt-4 text-sm text-soft">
          {data.total} {data.total === 1 ? "article" : "articles"}
        </p>
      </ListingHeader>

      <div className="container">
        {page === 1 && t.introHtml ? (
          <section aria-label={`About ${t.name}`} className="mx-auto max-w-prose pt-10 md:pt-12">
            <div className="article">
              <PostContent html={t.introHtml} embeds={[]} />
            </div>
          </section>
        ) : null}

        <section aria-label={`${t.name} articles`} className="pt-12">
          {page === 1 && t.introHtml ? (
            <h2 className="mb-8 border-b border-line pb-4 text-2xl font-bold tracking-tight text-ink">All {t.name} articles</h2>
          ) : null}
          {data.items.length ? (
            <PostGrid posts={data.items} headingAs={page === 1 && t.introHtml ? "h3" : "h2"} priorityFirst={!t.introHtml} />
          ) : (
            <EmptyState title="No articles here yet">New guides on {t.name} are coming soon.</EmptyState>
          )}
          <Pagination page={page} pages={data.pages} href={t.path} />
        </section>
      </div>

      <JsonLd
        data={[collectionLd({ name: t.title, description: t.description, path: t.path(page), posts: data.items }), breadcrumbLd(trail)]}
      />
    </>
  );
}
