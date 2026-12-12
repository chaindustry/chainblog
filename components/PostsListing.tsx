import { notFound } from "next/navigation";
import { JsonLd } from "./JsonLd";
import { ListingHeader } from "./ListingHeader";
import { Pagination } from "./Pagination";
import { EmptyState, PostGrid } from "./PostCard";
import { getPosts } from "@/lib/api";
import { breadcrumbLd, collectionLd } from "@/lib/jsonld";
import { postsPath } from "@/lib/site";

export const POSTS_DESCRIPTION = "Every article on the Chaindustry Blog, newest first: crypto basics, DeFi, Bitcoin, security and earning online.";

export async function PostsListing({ page }: { page: number }) {
  const data = await getPosts({ page });
  if (page > 1 && !data.items.length) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Articles", path: "/posts" },
    ...(page > 1 ? [{ name: `Page ${page}`, path: postsPath(page) }] : []),
  ];
  return (
    <>
      <ListingHeader crumbs={crumbs} title={page > 1 ? `Latest articles, page ${page}` : "Latest articles"} description={POSTS_DESCRIPTION} />
      <div className="container pt-12">
        {data.items.length ? <PostGrid posts={data.items} headingAs="h2" priorityFirst /> : <EmptyState title="No articles yet" />}
        <Pagination page={page} pages={data.pages} href={postsPath} />
      </div>
      <JsonLd
        data={[
          collectionLd({ name: "Latest articles", description: POSTS_DESCRIPTION, path: postsPath(page), posts: data.items }),
          breadcrumbLd(crumbs),
        ]}
      />
    </>
  );
}
