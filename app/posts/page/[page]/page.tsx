import type { Metadata } from "next";
import { POSTS_DESCRIPTION, PostsListing } from "@/components/PostsListing";
import { pageMetadata } from "@/lib/metadata";
import { parsePageParam } from "@/lib/paging";
import { postsPath } from "@/lib/site";

export const revalidate = 300;

// Rendered on demand (ISR); nothing is fetched at build time.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePageParam((await params).page, "/posts");
  return pageMetadata({
    title: `Latest Crypto and Web3 Articles – Page ${page}`,
    description: POSTS_DESCRIPTION,
    path: postsPath(page),
  });
}

export default async function PostsPagedPage({ params }: Props) {
  const page = parsePageParam((await params).page, "/posts");
  return <PostsListing page={page} />;
}
