import type { Metadata } from "next";
import { POSTS_DESCRIPTION, PostsListing } from "@/components/PostsListing";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Latest Crypto and Web3 Articles",
  description: POSTS_DESCRIPTION,
  path: "/posts",
});

export default function PostsPage() {
  return <PostsListing page={1} />;
}
