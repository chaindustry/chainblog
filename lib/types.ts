// Shapes of the public blog API (`/api/v2/blog`). Source of truth:
// docs/BLOG_PLATFORM_SPEC.md, section "Public API". Keep the two in step.

export type Paged<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
};

export type ImageRef = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

export type TaxonomyRef = { name: string; slug: string };

export type AuthorRef = { name: string; slug: string; avatar?: string };

export type PostCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: ImageRef;
  category?: TaxonomyRef;
  tags: TaxonomyRef[];
  author?: AuthorRef;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  featured: boolean;
};

export type SocialPlatform =
  | "youtube"
  | "twitter"
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "facebook"
  | "threads"
  | "reddit"
  | "pinterest";

export type EmbedMeta = {
  url: string;
  originalUrl: string;
  platform: SocialPlatform;
  embedId?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  authorName?: string;
  /** Optional hint some resolvers add (Facebook): "video" | "post". */
  kind?: string;
  /** Facebook videos: width / height read from Facebook's player when the article was saved. */
  aspect?: number;
};

export type Heading = { id: string; text: string; level: 2 | 3 };

export type FaqItem = { question: string; answer: string };

export type AuthorLinks = { x?: string; linkedin?: string; website?: string };

export type AuthorPublic = {
  name: string;
  slug: string;
  title?: string;
  bio: string;
  avatar?: string;
  links: AuthorLinks;
};

export type PostSeo = {
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords: string[];
  canonicalUrl?: string;
  noindex: boolean;
  ogImage?: string;
};

export type PostLink = { title: string; slug: string };

/**
 * A website embed (<figure data-embed="link">), read by the API when the
 * post was saved. "internal" is a Chaindustry item drawn as a native card.
 */
export type LinkEmbedMeta = {
  url: string;
  kind: "web" | "internal" | "social";
  finalUrl: string;
  title: string;
  description: string;
  image: string | null;
  siteName: string;
  favicon: string | null;
  frameable: boolean;
  platform?: string;
  internal?: { type: string; id?: string; href: string; site: string; kicker?: string; facts?: string[] };
  unreachable?: boolean;
};

export type PostFull = Omit<PostCard, "author"> & {
  contentHtml: string;
  headings: Heading[];
  embeds: EmbedMeta[];
  /** Absent on posts saved before website embeds existed. */
  linkEmbeds?: LinkEmbedMeta[];
  faq: FaqItem[];
  wordCount: number;
  seo: PostSeo;
  author?: AuthorPublic;
  related: PostCard[];
  prev?: PostLink;
  next?: PostLink;
};

export type Category = {
  name: string;
  slug: string;
  description: string;
  introHtml: string;
  seoTitle?: string;
  seoDescription?: string;
  order: number;
  updatedAt?: string;
};

export type CategoryWithCount = Category & { postCount: number };

export type Tag = { name: string; slug: string; description?: string; updatedAt?: string };

export type TagWithCount = Tag & { postCount: number };

export type CommentPublic = {
  id: string;
  name: string;
  body: string;
  createdAt: string;
  replies: CommentPublic[];
};

export type SitemapData = {
  posts: { slug: string; updatedAt: string; publishedAt: string; title: string; coverImage?: ImageRef }[];
  categories: { slug: string; updatedAt: string }[];
  tags: { slug: string; updatedAt: string }[];
  authors: { slug: string; updatedAt: string }[];
};

export type BlogSettings = {
  siteTitle: string;
  tagline: string;
  defaultOgImage?: string;
  adsense: { enabled: boolean; clientId: string; slots: { inArticle?: string; sidebar?: string } };
  analytics: { gtmId?: string; ga4Id?: string };
  verification: { google?: string; bing?: string };
  social: {
    x?: string;
    telegram?: string;
    discord?: string;
    linkedin?: string;
    facebook?: string;
    youtube?: string;
    instagram?: string;
    tiktok?: string;
  };
  comments: { enabled: boolean; requireApproval: boolean };
  cta: { title: string; body: string; buttonLabel: string; buttonUrl: string };
};

export type RedirectResolve = { to: string; permanent: true };
