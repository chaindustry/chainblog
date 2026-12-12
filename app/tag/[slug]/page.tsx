import type { Metadata } from "next";
import { TaxonomyListing, taxonomyMetadata } from "@/components/TaxonomyListing";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return taxonomyMetadata("tag", (await params).slug, 1);
}

export default async function Page({ params }: Props) {
  return <TaxonomyListing kind="tag" slug={(await params).slug} page={1} />;
}
