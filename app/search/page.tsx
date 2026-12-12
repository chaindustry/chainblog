import type { Metadata } from "next";
import { Pagination } from "@/components/Pagination";
import { EmptyState, PostGrid } from "@/components/PostCard";
import { SearchForm } from "@/components/SearchForm";
import { searchPosts } from "@/lib/api";

// Search results are never indexed, but their links are followed.
export const metadata: Metadata = {
  title: "Search",
  description: "Search every article on the Chaindustry Blog.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/search" },
};

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim().slice(0, 100) ?? "";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  const results = q.length >= 2 ? await searchPosts(q, page) : null;

  return (
    <div className="container max-w-[1120px] pt-10 md:pt-14">
      <h1 className="text-[2rem] font-bold tracking-tight text-ink md:text-[2.5rem]">{q ? `Results for “${q}”` : "Search the blog"}</h1>
      <div className="mt-6 max-w-2xl">
        <SearchForm defaultValue={q} autoFocus={!q} size="lg" />
      </div>

      <div className="mt-12">
        {results ? (
          results.items.length ? (
            <>
              <p className="mb-8 text-sm text-soft" role="status">
                {results.total} {results.total === 1 ? "article" : "articles"} found
              </p>
              <PostGrid posts={results.items} headingAs="h2" />
              <Pagination
                page={page}
                pages={results.pages}
                href={(n) => `/search?q=${encodeURIComponent(q)}${n > 1 ? `&page=${n}` : ""}`}
              />
            </>
          ) : (
            <EmptyState title="No articles matched">Try a shorter or different term, such as “wallet”, “staking” or “bitcoin”.</EmptyState>
          )
        ) : q ? (
          <EmptyState title="Type at least two characters" />
        ) : (
          <p className="text-muted">Search guides on wallets, DeFi, Bitcoin, security and earning online.</p>
        )}
      </div>
    </div>
  );
}
