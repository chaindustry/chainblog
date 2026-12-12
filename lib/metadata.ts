import type { Metadata } from "next";
import { SITE_NAME, TWITTER_HANDLE, absoluteUrl, ogImageUrl } from "./site";

export const INDEXABLE = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 },
};

export const RSS_ALTERNATE = { "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }] };

type Opts = {
  title: string;
  description: string;
  path: string;
  /** Absolute image URL, 1200×630 preferred. Defaults to a generated card. */
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  /** Use the title as-is, without the "| Chaindustry Blog" template. */
  absoluteTitle?: boolean;
};

/** Canonical, Open Graph and Twitter tags for a listing or static page. */
export function pageMetadata(o: Opts): Metadata {
  const url = absoluteUrl(o.path);
  const image = o.image || ogImageUrl(o.title);
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: { canonical: url, types: RSS_ALTERNATE },
    robots: o.noindex ? { index: false, follow: true } : INDEXABLE,
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      title: o.title,
      description: o.description,
      images: [{ url: image, width: 1200, height: 630, alt: o.imageAlt || o.title }],
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      title: o.title,
      description: o.description,
      images: [image],
    },
  };
}
