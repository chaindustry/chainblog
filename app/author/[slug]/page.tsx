import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorLinks } from "@/components/AuthorBox";
import { Avatar } from "@/components/Avatar";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { EmptyState, PostGrid } from "@/components/PostCard";
import { getAuthor, getPosts } from "@/lib/api";
import { truncate } from "@/lib/format";
import { breadcrumbLd, profileLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { authorPath, ogImageUrl } from "@/lib/site";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (!/^[a-z0-9-]{1,120}$/i.test(slug)) notFound();
  const author = await getAuthor(slug);
  if (!author) notFound();
  return author;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await load((await params).slug);
  const title = `${author.name}${author.title ? `, ${author.title}` : ""}`;
  return pageMetadata({
    title,
    description: truncate(author.bio || `Articles by ${author.name} on the Chaindustry Blog.`, 170),
    path: authorPath(author.slug),
    image: ogImageUrl(title, "Author"),
  });
}

export default async function AuthorPage({ params }: Props) {
  const author = await load((await params).slug);
  const posts = await getPosts({ author: author.slug, limit: 24 });
  const crumbs = [
    { name: "Home", path: "/" },
    { name: author.name, path: authorPath(author.slug) },
  ];

  return (
    <>
      <section className="border-b border-line/70 bg-gradient-to-b from-brand-tint/60 to-bg dark:to-transparent">
        <div className="container pb-12 pt-8 md:pt-10">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
            <Avatar name={author.name} src={author.avatar} size={112} className="ring-4 ring-bg" />
            <div className="max-w-2xl">
              {author.title ? <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand">{author.title}</p> : null}
              <h1 className="mt-1 text-[2rem] font-bold leading-tight tracking-tight text-ink md:text-[2.6rem]">{author.name}</h1>
              {author.bio ? <p className="mt-3 text-pretty text-lg leading-relaxed text-muted">{author.bio}</p> : null}
              <div className="mt-4 flex items-center gap-4">
                <AuthorLinks author={author} />
                <span className="text-sm text-soft">
                  {posts.total} {posts.total === 1 ? "article" : "articles"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="author-posts" className="container pt-12">
        <h2 id="author-posts" className="mb-8 border-b border-line pb-4 text-2xl font-bold tracking-tight text-ink">
          Articles by {author.name}
        </h2>
        {posts.items.length ? <PostGrid posts={posts.items} /> : <EmptyState title="No published articles yet" />}
      </section>

      <JsonLd data={[profileLd(author), breadcrumbLd(crumbs)]} />
    </>
  );
}
