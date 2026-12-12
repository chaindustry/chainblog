import type { Metadata } from "next";
import { TaxonomyListing, taxonomyMetadata } from "@/components/TaxonomyListing";
import { parsePageParam } from "@/lib/paging";
import { categoryPath } from "@/lib/site";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  return taxonomyMetadata("category", slug, parsePageParam(page, categoryPath(slug)));
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  return <TaxonomyListing kind="category" slug={slug} page={parsePageParam(page, categoryPath(slug))} />;
}
