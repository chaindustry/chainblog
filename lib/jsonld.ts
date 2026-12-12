import { absoluteImage } from "./images";
import { plainText } from "./format";
import { ORG_NAME, SITE_NAME, SITE_URL, absoluteUrl, authorPath, categoryPath, postPath } from "./site";
import type { AuthorPublic, BlogSettings, FaqItem, PostCard, PostFull } from "./types";

/** Structured data builders (schema.org). Rendered by components/JsonLd.tsx. */

type Thing = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationLd(settings: BlogSettings): Thing {
  const sameAs = Object.values(settings.social).filter((v): v is string => typeof v === "string" && /^https?:\/\//.test(v));
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: ORG_NAME,
    url: "https://chaindustry.io",
    logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/icon-512.png`, width: 512, height: 512 },
    sameAs: ["https://chaindustry.io", ...sameAs],
  };
}

export function websiteLd(settings: BlogSettings): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: settings.siteTitle || SITE_NAME,
    description: settings.tagline,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbLd(crumbs: Crumb[]): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

function personLd(author: AuthorPublic): Thing {
  const sameAs = Object.values(author.links ?? {}).filter((v): v is string => typeof v === "string" && /^https?:\/\//.test(v));
  return {
    "@type": "Person",
    "@id": `${absoluteUrl(authorPath(author.slug))}#person`,
    name: author.name,
    url: absoluteUrl(authorPath(author.slug)),
    ...(author.title ? { jobTitle: author.title } : {}),
    ...(author.bio ? { description: author.bio } : {}),
    ...(author.avatar ? { image: absoluteImage(author.avatar, SITE_URL) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    worksFor: { "@id": ORG_ID },
  };
}

export function blogPostingLd(post: PostFull, canonical: string, image: string): Thing {
  const description = post.seo.metaDescription || post.excerpt;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    url: canonical,
    headline: post.title.slice(0, 110),
    ...(post.seo.metaTitle && post.seo.metaTitle !== post.title ? { alternativeHeadline: post.seo.metaTitle } : {}),
    description: plainText(description),
    image: [image],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: post.author ? personLd(post.author) : { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en",
    wordCount: post.wordCount,
    timeRequired: `PT${Math.max(1, post.readingMinutes)}M`,
    ...(post.category ? { articleSection: post.category.name } : {}),
    keywords: [post.seo.focusKeyword, ...(post.seo.secondaryKeywords ?? []), ...post.tags.map((t) => t.name)]
      .filter(Boolean)
      .join(", "),
  };
}

export function faqLd(faq: FaqItem[]): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function collectionLd(opts: { name: string; description: string; path: string; posts: PostCard[] }): Thing {
  const url = absoluteUrl(opts.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: opts.posts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(postPath(p.slug)),
        name: p.title,
      })),
    },
  };
}

export function profileLd(author: AuthorPublic): Thing {
  const url = absoluteUrl(authorPath(author.slug));
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    name: `${author.name}${author.title ? `, ${author.title}` : ""}`,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: personLd(author),
  };
}

export const categoryCrumbs = (name: string, slug: string): Crumb[] => [
  { name: "Home", path: "/" },
  { name, path: categoryPath(slug) },
];
