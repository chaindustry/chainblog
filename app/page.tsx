import type { Metadata } from "next";
import Link from "next/link";
import { CtaBox } from "@/components/CtaBox";
import { JsonLd } from "@/components/JsonLd";
import { Pagination } from "@/components/Pagination";
import { EmptyState, FeaturedPost, PostCard, PostGrid } from "@/components/PostCard";
import { ArrowRightIcon } from "@/components/icons";
import { getCategories, getPosts, getSettings } from "@/lib/api";
import { collectionLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { DEFAULT_DESCRIPTION, PAGE_SIZE, SITE_NAME, categoryPath, postsPath } from "@/lib/site";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return pageMetadata({
    title: `${settings.siteTitle || SITE_NAME}: ${settings.tagline}`,
    absoluteTitle: true,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    image: settings.defaultOgImage,
  });
}

export default async function HomePage() {
  const [settings, featuredRes, latestRes, categories] = await Promise.all([
    getSettings(),
    getPosts({ featured: true, limit: 1 }),
    getPosts({ limit: PAGE_SIZE }),
    getCategories(),
  ]);

  const featured = featuredRes.items[0] ?? latestRes.items[0];
  // The home page doubles as page 1 of /posts (same 12 newest posts), so the
  // pager below leads straight on to /posts/page/2 without skipping any.
  const latest = latestRes.items.filter((p) => p.slug !== featured?.slug);
  const shownSlugs = new Set([featured?.slug, ...latest.map((p) => p.slug)]);

  const rowCategories = categories.filter((c) => c.postCount > 0).slice(0, 4);
  const rows = await Promise.all(
    rowCategories.map(async (c) => ({
      category: c,
      posts: (await getPosts({ category: c.slug, limit: 4 })).items.filter((p) => !shownSlugs.has(p.slug)).slice(0, 3),
    })),
  );

  return (
    <>
      <section className="border-b border-line/70 bg-gradient-to-b from-brand-tint/70 to-bg dark:to-transparent">
        <div className="container pb-12 pt-10 md:pb-16 md:pt-14">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand">{settings.siteTitle || SITE_NAME}</p>
            <h1 className="mt-3 text-balance text-[2.1rem] font-bold leading-[1.1] tracking-tight text-ink md:text-[3.1rem]">
              Crypto and Web3 guides, explained clearly.
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
              {settings.tagline} Practical, fact-checked articles on wallets, DeFi, Bitcoin and earning online, written by the Chaindustry team.
            </p>
          </div>
          {categories.length ? (
            <nav aria-label="Browse topics" className="mt-7">
              <ul className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={categoryPath(c.slug)}
                      className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-brand/40 hover:text-brand"
                    >
                      {c.name}
                      <span className="text-xs text-soft">{c.postCount}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </section>

      <div className="container">
        {featured ? (
          <section aria-label="Featured article" className="pt-10 md:pt-14">
            <FeaturedPost post={featured} />
          </section>
        ) : (
          <div className="pt-14">
            <EmptyState title="New articles are on the way">
              Our writers are preparing fresh guides. In the meantime, explore{" "}
              <a className="font-semibold text-brand" href="https://chaindustry.io">
                chaindustry.io
              </a>
              .
            </EmptyState>
          </div>
        )}

        {latest.length ? (
          <section aria-labelledby="latest-heading" className="mt-20">
            <div className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-4">
              <h2 id="latest-heading" className="text-2xl font-bold tracking-tight text-ink md:text-[1.75rem]">
                Latest articles
              </h2>
              <Link href="/posts" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
                View all <ArrowRightIcon size={15} />
              </Link>
            </div>
            <PostGrid posts={latest} />
            {latestRes.pages > 1 ? (
              <div className="mt-14 border-t border-line pt-8 text-center">
                <p className="text-sm text-muted">
                  Showing the newest {latestRes.items.length} of {latestRes.total} articles. Browse older ones:
                </p>
                <Pagination page={1} pages={latestRes.pages} href={(n) => (n === 1 ? "/" : postsPath(n))} className="mt-5" />
              </div>
            ) : null}
          </section>
        ) : null}

        {rows
          .filter((r) => r.posts.length)
          .map(({ category, posts }) => (
            <section key={category.slug} aria-labelledby={`cat-${category.slug}`} className="mt-20">
              <div className="mb-8 flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 id={`cat-${category.slug}`} className="text-2xl font-bold tracking-tight text-ink md:text-[1.75rem]">
                    <Link href={categoryPath(category.slug)} className="hover:text-brand">
                      {category.name}
                    </Link>
                  </h2>
                  {category.description ? <p className="mt-1 max-w-2xl text-muted">{category.description}</p> : null}
                </div>
                <Link
                  href={categoryPath(category.slug)}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                >
                  All {category.name} guides <ArrowRightIcon size={15} />
                </Link>
              </div>
              <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </section>
          ))}

        <div className="mt-24">
          <CtaBox cta={settings.cta} />
        </div>
      </div>

      <JsonLd
        data={collectionLd({
          name: settings.siteTitle || SITE_NAME,
          description: DEFAULT_DESCRIPTION,
          path: "/",
          posts: [featured, ...latest].filter((p): p is NonNullable<typeof p> => !!p),
        })}
      />
    </>
  );
}
