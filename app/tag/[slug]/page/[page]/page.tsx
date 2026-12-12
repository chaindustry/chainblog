import type { Metadata } from "next";
import { TaxonomyListing, taxonomyMetadata } from "@/components/TaxonomyListing";
import { parsePageParam } from "@/lib/paging";
import { tagPath } from "@/lib/site";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  return taxonomyMetadata("tag", slug, parsePageParam(page, tagPath(slug)));
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  return <TaxonomyListing kind="tag" slug={slug} page={parsePageParam(page, tagPath(slug))} />;
}
