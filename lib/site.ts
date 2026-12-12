import type { BlogSettings } from "./types";

/** Canonical origin, no trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://blog.chaindustry.io").replace(/\/+$/, "");
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://app.chaindustry.io").replace(/\/+$/, "");
export const MAIN_SITE_URL = "https://chaindustry.io";

export const SITE_NAME = "Chaindustry Blog";
export const ORG_NAME = "Chaindustry";
export const TWITTER_HANDLE = "@chaindustry";
export const PAGE_SIZE = 12;

export const DEFAULT_DESCRIPTION =
  "Clear, practical guides on crypto, Web3, DeFi and earning online, from the team behind Chaindustry.";

/** Settings used when the API is unreachable or a field is empty. Ads and analytics stay off. */
export const DEFAULT_SETTINGS: BlogSettings = {
  siteTitle: SITE_NAME,
  tagline: "Crypto and Web3, explained without the noise.",
  adsense: { enabled: false, clientId: "", slots: {} },
  analytics: {},
  verification: {},
  social: {
    x: "https://x.com/ChainDustry",
    telegram: "https://t.me/chaindustry",
    discord: "https://discord.gg/Uh6pwQUTjH",
    youtube: "https://www.youtube.com/c/ChainDustry",
    linkedin: "https://www.linkedin.com/company/ChainDustry",
    facebook: "https://facebook.com/ChainDustry",
    instagram: "https://instagram.com/ChainDustry",
    tiktok: "https://www.tiktok.com/@chaindustry",
  },
  comments: { enabled: true, requireApproval: true },
  cta: {
    title: "Learn, build and earn with Chaindustry",
    body: "Join thousands of people earning from what they already do online: post, learn, refer and grow in Web3.",
    buttonLabel: "Open Chaindustry",
    buttonUrl: APP_URL,
  },
};

/** Absolute URL for a site path. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return p === "/" ? SITE_URL : `${SITE_URL}${p.replace(/\/+$/, "")}`;
}

export const postPath = (slug: string) => `/posts/${slug}`;
export const categoryPath = (slug: string, page = 1) => (page > 1 ? `/category/${slug}/page/${page}` : `/category/${slug}`);
export const tagPath = (slug: string, page = 1) => (page > 1 ? `/tag/${slug}/page/${page}` : `/tag/${slug}`);
export const authorPath = (slug: string) => `/author/${slug}`;
export const postsPath = (page = 1) => (page > 1 ? `/posts/page/${page}` : "/posts");

/** Dynamic OG image for pages without their own picture. */
export function ogImageUrl(title: string, kicker?: string): string {
  const q = new URLSearchParams({ title: title.slice(0, 140) });
  if (kicker) q.set("kicker", kicker.slice(0, 40));
  return `${SITE_URL}/og?${q.toString()}`;
}
