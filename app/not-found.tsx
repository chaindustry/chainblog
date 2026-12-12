import type { Metadata } from "next";
import Link from "next/link";
import { PostRow } from "@/components/PostCard";
import { SearchForm } from "@/components/SearchForm";
import { getPosts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const latest = await getPosts({ limit: 6, soft: true });
  return (
    <div className="container max-w-[1000px] pb-8 pt-14 md:pt-20">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">404</p>
      <h1 className="mt-2 text-[2rem] font-bold tracking-tight text-ink md:text-[2.75rem]">We could not find that page</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">
        The link may be old or mistyped. Try a search, or pick up one of our latest articles below.
      </p>
      <div className="mt-8 max-w-xl">
        <SearchForm size="lg" id="q-404" />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Go to the homepage
        </Link>
        <Link href="/posts" className="btn-ghost">
          Browse all articles
        </Link>
      </div>
      {latest.items.length ? (
        <section aria-labelledby="latest-404" className="mt-16">
          <h2 id="latest-404" className="border-b border-line pb-3 text-xl font-bold text-ink">
            Latest articles
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {latest.items.map((p) => (
              <PostRow key={p.slug} post={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
