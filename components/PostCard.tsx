import Link from "next/link";
import { categoryPath, postPath } from "@/lib/site";
import type { PostCard as Post } from "@/lib/types";
import { CoverImage } from "./CoverImage";
import { PostMeta } from "./PostMeta";

type HeadingTag = "h2" | "h3";

/** Standard grid card. The title link stretches over the whole card. */
export function PostCard({ post, headingAs: H = "h3", priority = false }: { post: Post; headingAs?: HeadingTag; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col">
      <CoverImage
        image={post.coverImage}
        label={post.category?.name}
        sizes="(min-width: 1280px) 384px, (min-width: 768px) 45vw, 100vw"
        priority={priority}
        className="rounded-2xl ring-1 ring-line/60 transition-transform duration-300 group-hover:-translate-y-0.5"
      />
      <div className="flex flex-1 flex-col pt-4">
        {post.category ? (
          <Link href={categoryPath(post.category.slug)} className="chip relative z-10 self-start">
            {post.category.name}
          </Link>
        ) : null}
        <H className="mt-3 text-pretty text-lg font-bold leading-snug tracking-tight text-ink md:text-xl">
          <Link href={postPath(post.slug)} className="card-link decoration-brand/50 decoration-2 underline-offset-4 group-hover:underline">
            {post.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{post.excerpt}</p>
        <PostMeta author={post.author} publishedAt={post.publishedAt} readingMinutes={post.readingMinutes} className="mt-auto pt-4" />
      </div>
    </article>
  );
}

/** Compact row: small thumbnail, title, date. For sidebars and dense lists. */
export function PostRow({ post, headingAs: H = "h3" }: { post: Post; headingAs?: HeadingTag }) {
  return (
    <article className="group relative flex gap-4">
      <CoverImage image={post.coverImage} sizes="128px" className="!w-28 shrink-0 rounded-xl sm:!w-32" />
      <div className="min-w-0">
        {post.category ? <p className="text-xs font-semibold uppercase tracking-wide text-brand">{post.category.name}</p> : null}
        <H className="mt-1 line-clamp-3 text-[0.98rem] font-semibold leading-snug text-ink">
          <Link href={postPath(post.slug)} className="card-link group-hover:text-brand">
            {post.title}
          </Link>
        </H>
        <p className="mt-1 text-xs text-soft">{post.readingMinutes} min read</p>
      </div>
    </article>
  );
}

/** Large featured story for the top of the home page. */
export function FeaturedPost({ post }: { post: Post }) {
  return (
    <article className="group relative grid items-center gap-6 md:grid-cols-[1.25fr_1fr] md:gap-10">
      <CoverImage
        image={post.coverImage}
        label={post.category?.name}
        sizes="(min-width: 1280px) 700px, (min-width: 768px) 55vw, 100vw"
        priority
        className="rounded-3xl ring-1 ring-line/60"
      />
      <div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Featured</span>
          {post.category ? (
            <Link href={categoryPath(post.category.slug)} className="chip relative z-10">
              {post.category.name}
            </Link>
          ) : null}
        </div>
        <h2 className="mt-4 text-balance text-[1.75rem] font-bold leading-[1.15] tracking-tight text-ink md:text-[2.4rem]">
          <Link href={postPath(post.slug)} className="card-link decoration-brand/50 decoration-[3px] underline-offset-[6px] group-hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">{post.excerpt}</p>
        <PostMeta author={post.author} publishedAt={post.publishedAt} readingMinutes={post.readingMinutes} className="mt-6" />
      </div>
    </article>
  );
}

export function PostGrid({ posts, headingAs = "h3", priorityFirst = false }: { posts: Post[]; headingAs?: HeadingTag; priorityFirst?: boolean }) {
  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <PostCard key={p.id || p.slug} post={p} headingAs={headingAs} priority={priorityFirst && i < 2} />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-subtle/60 px-6 py-16 text-center">
      <p className="text-lg font-semibold text-ink">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-muted">{children}</div> : null}
    </div>
  );
}
