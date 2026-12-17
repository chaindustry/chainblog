import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { AuthorBox } from "@/components/AuthorBox";
import { Avatar } from "@/components/Avatar";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Comments } from "@/components/Comments";
import { CoverImage } from "@/components/CoverImage";
import { CtaBox } from "@/components/CtaBox";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { PostContent } from "@/components/PostContent";
import { PrevNext } from "@/components/PrevNext";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareRow } from "@/components/ShareRow";
import { TocDesktop, TocMobile } from "@/components/Toc";
import { ViewTracker } from "@/components/ViewTracker";
import { ClockIcon } from "@/components/icons";
import { getComments, getPost, getSettings, resolveLegacy } from "@/lib/api";
import { assetSymbolsIn, getAssets } from "@/lib/assets";
import { formatDate, plainText, truncate, wasUpdated } from "@/lib/format";
import { absoluteImage } from "@/lib/images";
import { blogPostingLd, breadcrumbLd, faqLd, type Crumb } from "@/lib/jsonld";
import { INDEXABLE, RSS_ALTERNATE } from "@/lib/metadata";
import { SITE_NAME, SITE_URL, TWITTER_HANDLE, absoluteUrl, authorPath, categoryPath, ogImageUrl, postPath, tagPath } from "@/lib/site";
import type { PostFull } from "@/lib/types";

export const revalidate = 300;

// Posts render on first request and are then cached (ISR); the build never needs the API.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const SLUG_RE = /^[a-z0-9-]{1,160}$/i;

async function loadPost(slug: string): Promise<PostFull> {
  if (!SLUG_RE.test(slug)) notFound();
  const post = await getPost(slug);
  if (post) return post;
  // Renamed or imported posts: the backend keeps old paths as redirects.
  const moved = await resolveLegacy(`/posts/${slug}`);
  if (moved && moved.to !== `/posts/${slug}`) permanentRedirect(moved.to);
  notFound();
}

function canonicalFor(post: PostFull): string {
  const own = post.seo.canonicalUrl?.trim();
  return own && /^https?:\/\//.test(own) ? own : absoluteUrl(postPath(post.slug));
}

function shareImage(post: PostFull): { url: string; width: number; height: number; alt: string } {
  if (post.seo.ogImage) return { url: absoluteImage(post.seo.ogImage, SITE_URL)!, width: 1200, height: 630, alt: post.title };
  if (post.coverImage?.url) {
    return {
      url: absoluteImage(post.coverImage.url, SITE_URL)!,
      width: post.coverImage.width || 1200,
      height: post.coverImage.height || 630,
      alt: post.coverImage.alt || post.title,
    };
  }
  return { url: ogImageUrl(post.title, post.category?.name), width: 1200, height: 630, alt: post.title };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadPost(slug);
  const canonical = canonicalFor(post);
  const description = truncate(plainText(post.seo.metaDescription || post.excerpt), 170);
  const image = shareImage(post);
  const ogTitle = post.seo.metaTitle || post.title;

  return {
    // A writer's meta title is used as-is (the SEO checklist sizes it at 30–60 characters).
    title: post.seo.metaTitle ? { absolute: post.seo.metaTitle } : post.title,
    description,
    keywords: [post.seo.focusKeyword, ...(post.seo.secondaryKeywords ?? [])].filter((k): k is string => !!k),
    authors: post.author ? [{ name: post.author.name, url: absoluteUrl(authorPath(post.author.slug)) }] : undefined,
    alternates: { canonical, types: RSS_ALTERNATE },
    robots: post.seo.noindex
      ? { index: false, follow: true }
      : INDEXABLE,
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_US",
      title: ogTitle,
      description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: post.author ? [absoluteUrl(authorPath(post.author.slug))] : undefined,
      section: post.category?.name,
      tags: post.tags.map((t) => t.name),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      title: ogTitle,
      description,
      images: [image.url],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, settings, comments] = await Promise.all([loadPost(slug), getSettings(), getComments(slug)]);
  const commentBodies = (list: typeof comments): string[] => list.flatMap((c) => [c.body, ...commentBodies(c.replies ?? [])]);
  const assets = await getAssets(assetSymbolsIn(post.contentHtml, ...commentBodies(comments)));

  const canonical = canonicalFor(post);
  const url = absoluteUrl(postPath(post.slug));
  const updated = wasUpdated(post.publishedAt, post.updatedAt);
  const ads = settings.adsense.enabled && settings.adsense.clientId ? settings.adsense : null;

  const crumbs: Crumb[] = [
    { name: "Home", path: "/" },
    ...(post.category ? [{ name: post.category.name, path: categoryPath(post.category.slug) }] : [{ name: "Articles", path: "/posts" }]),
    { name: post.title, path: postPath(post.slug) },
  ];

  const ld: Record<string, unknown>[] = [blogPostingLd(post, canonical, shareImage(post).url), breadcrumbLd(crumbs)];
  if (post.faq?.length) ld.push(faqLd(post.faq));

  return (
    <>
      <ReadingProgress />
      <article>
        <header className="container max-w-[860px] pt-8 md:pt-12">
          <Breadcrumbs items={crumbs} />
          {post.category ? (
            <Link href={categoryPath(post.category.slug)} className="chip mt-7">
              {post.category.name}
            </Link>
          ) : null}
          <h1 className="mt-4 text-balance text-[2rem] font-bold leading-[1.12] tracking-tight text-ink md:text-[2.9rem] md:leading-[1.08]">
            {post.title}
          </h1>
          {post.excerpt ? <p className="mt-5 text-pretty text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">{post.excerpt}</p> : null}

          <div className="mt-7 flex flex-col gap-5 border-y border-line py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {post.author ? <Avatar name={post.author.name} src={post.author.avatar} size={44} /> : null}
              <div className="text-sm leading-snug">
                {post.author ? (
                  <p>
                    <span className="text-soft">By </span>
                    <Link href={authorPath(post.author.slug)} rel="author" className="font-semibold text-ink hover:text-brand">
                      {post.author.name}
                    </Link>
                    {post.author.title ? <span className="text-soft">, {post.author.title}</span> : null}
                  </p>
                ) : null}
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-soft">
                  <span>
                    Published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  </span>
                  {updated ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                      </span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <ClockIcon size={14} /> {Math.max(1, post.readingMinutes)} min read
                  </span>
                </p>
              </div>
            </div>
            <ShareRow url={url} title={post.title} label="Share" />
          </div>
        </header>

        {post.coverImage?.url ? (
          <div className="container mt-8 max-w-[1120px] md:mt-10">
            <CoverImage
              image={post.coverImage}
              sizes="(min-width: 1120px) 1056px, 100vw"
              priority
              className="rounded-2xl ring-1 ring-line/60 md:rounded-3xl"
            />
            {post.coverImage.alt ? <p className="sr-only">{post.coverImage.alt}</p> : null}
          </div>
        ) : null}

        <div className="container mt-6 max-w-[1120px] md:mt-10 xl:grid xl:grid-cols-[minmax(0,1fr)_260px] xl:gap-16">
          <div className="mx-auto w-full max-w-prose xl:mx-0 xl:max-w-none xl:pl-10">
            <TocMobile headings={post.headings} />

            <div id="article-body" className="article">
              <PostContent
                html={post.contentHtml}
                embeds={post.embeds ?? []}
                linkEmbeds={post.linkEmbeds ?? []}
                ad={ads?.slots.inArticle ? { clientId: ads.clientId, slot: ads.slots.inArticle } : undefined}
                assets={assets}
              />
              <FaqList faq={post.faq ?? []} />
            </div>

            {post.tags.length ? (
              <div className="mt-12 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-sm font-medium text-soft">Tagged</span>
                {post.tags.map((t) => (
                  <Link
                    key={t.slug}
                    href={tagPath(t.slug)}
                    rel="tag"
                    className="rounded-full border border-line px-3 py-1 text-sm text-muted transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    #{t.name}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-8 border-t border-line pt-6">
              <ShareRow url={url} title={post.title} label="Found this useful? Share it" />
            </div>

            {post.author ? (
              <div className="mt-10">
                <AuthorBox author={post.author} />
              </div>
            ) : null}

            <div className="mt-10">
              <CtaBox cta={settings.cta} compact />
            </div>

            <div className="mt-10">
              <PrevNext prev={post.prev} next={post.next} />
            </div>

            <div className="mt-14">
              <Comments slug={post.slug} comments={comments} enabled={settings.comments.enabled} assets={assets} />
            </div>
          </div>

          <aside className="hidden xl:block" aria-label="Article tools">
            <div className="sticky top-[calc(var(--header-h)+2rem)] space-y-10">
              <TocDesktop headings={post.headings} />
              {ads?.slots.sidebar ? <AdSlot clientId={ads.clientId} slot={ads.slots.sidebar} variant="sidebar" /> : null}
            </div>
          </aside>
        </div>
      </article>

      {post.related?.length ? (
        <section aria-labelledby="related-heading" className="container mt-24 max-w-[1120px]">
          <h2 id="related-heading" className="border-b border-line pb-4 text-2xl font-bold tracking-tight text-ink">
            Keep reading
          </h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {post.related.slice(0, 4).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      ) : null}

      <ViewTracker slug={post.slug} />
      <JsonLd data={ld} />
    </>
  );
}
