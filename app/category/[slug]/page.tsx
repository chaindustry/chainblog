import type { Metadata } from "next";
import { TaxonomyListing, taxonomyMetadata } from "@/components/TaxonomyListing";

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return taxonomyMetadata("category", (await params).slug, 1);
}

export default async function Page({ params }: Props) {
  return <TaxonomyListing kind="category" slug={(await params).slug} page={1} />;
}
