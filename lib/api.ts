import "server-only";

import { DEFAULT_SETTINGS, PAGE_SIZE } from "./site";
import type {
  AuthorPublic,
  BlogSettings,
  Category,
  CategoryWithCount,
  CommentPublic,
  Paged,
  PostCard,
  PostFull,
  RedirectResolve,
  SitemapData,
  Tag,
  TagWithCount,
} from "./types";

/**
 * Server-only access to the public blog API (`/api/v2/blog`).
 *
 * - Every read is cached by Next for 5 minutes and tagged, so the backend can
 *   purge it through `/api/revalidate` the moment something changes.
 * - When the API is down during `next build`, reads fall back to empty data so
 *   the build never depends on the API.
 * - When the API is down at runtime, page reads throw: ISR then keeps serving
 *   the last good copy instead of caching an empty page (better for readers
 *   and for Google than a thin 200). Reads marked `soft` (settings, sitemaps,
 *   feeds, the chrome around pages) always fall back instead.
 * - `BLOG_FIXTURES=1` serves local sample data (lib/fixtures.ts) for design work.
 */

const API_BASE = (process.env.BLOG_API_URL || "").replace(/\/+$/, "");
const PREFIX = "/api/v2/blog";
const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 8000;

export const fixturesEnabled = process.env.BLOG_FIXTURES === "1";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

if (fixturesEnabled && process.env.NODE_ENV === "production") {
  console.warn("[blog] BLOG_FIXTURES=1: serving sample fixture data, not the real API.");
}

const emptyPage = <T>(page = 1, limit = PAGE_SIZE): Paged<T> => ({ items: [], page, limit, total: 0, pages: 0 });

class ApiUnavailableError extends Error {
  constructor(path: string, cause: unknown) {
    super(`Blog API unavailable for ${path}: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = "ApiUnavailableError";
  }
}

type FetchOpts<T> = {
  tags: string[];
  /** Returned when the API is unreachable and the read is soft (or during build). */
  fallback: T;
  /** Never throw: use the fallback whenever the API cannot answer. */
  soft?: boolean;
};

/** GET `path` (relative to /api/v2/blog). Returns `null` on 404. */
async function get<T>(path: string, opts: FetchOpts<T>): Promise<T | null> {
  if (fixturesEnabled) {
    const { fixtureResponse } = await import("./fixtures");
    return fixtureResponse<T>(path);
  }

  const giveUp = (cause: unknown): T => {
    if (opts.soft || isBuildPhase || !API_BASE) {
      if (API_BASE && !isBuildPhase) console.error(`[blog] ${String(cause)} (${path}); using fallback`);
      return opts.fallback;
    }
    throw new ApiUnavailableError(path, cause);
  };

  if (!API_BASE) return giveUp("BLOG_API_URL is not set");

  try {
    const res = await fetch(`${API_BASE}${PREFIX}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["blog", ...opts.tags] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) return null;
    if (!res.ok) return giveUp(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    return giveUp(err);
  }
}

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "" && v !== false) q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

// ---------------------------------------------------------------------------
// Posts

export type PostQuery = {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  author?: string;
  featured?: boolean;
  exclude?: string;
  soft?: boolean;
};

export async function getPosts(query: PostQuery = {}): Promise<Paged<PostCard>> {
  const { soft, ...params } = query;
  const page = params.page ?? 1;
  const limit = params.limit ?? PAGE_SIZE;
  const tags = ["posts"];
  if (params.category) tags.push(`category:${params.category}`);
  if (params.tag) tags.push(`tag:${params.tag}`);
  if (params.author) tags.push(`author:${params.author}`);
  const data = await get<Paged<PostCard>>(`/posts${qs({ ...params, page, limit })}`, {
    tags,
    fallback: emptyPage(page, limit),
    soft,
  });
  return data ?? emptyPage(page, limit);
}

export async function getPost(slug: string): Promise<PostFull | null> {
  return get<PostFull | null>(`/posts/${encodeURIComponent(slug)}`, { tags: [`post:${slug}`], fallback: null });
}

export async function getComments(slug: string): Promise<CommentPublic[]> {
  const data = await get<{ items: CommentPublic[] }>(`/posts/${encodeURIComponent(slug)}/comments`, {
    tags: [`post:${slug}`, `comments:${slug}`],
    fallback: { items: [] },
    soft: true,
  });
  return data?.items ?? [];
}

export async function searchPosts(q: string, page = 1): Promise<Paged<PostCard>> {
  const term = q.trim().slice(0, 100);
  if (term.length < 2) return emptyPage(page);
  const data = await get<Paged<PostCard>>(`/search${qs({ q: term, page, limit: PAGE_SIZE })}`, {
    tags: ["posts", "search"],
    fallback: emptyPage(page),
    soft: true,
  });
  return data ?? emptyPage(page);
}

// ---------------------------------------------------------------------------
// Taxonomy and authors

export async function getCategories(opts: { soft?: boolean } = { soft: true }): Promise<CategoryWithCount[]> {
  const data = await get<{ items: CategoryWithCount[] }>("/categories", {
    tags: ["categories"],
    fallback: { items: [] },
    soft: opts.soft,
  });
  return [...(data?.items ?? [])].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export async function getCategory(slug: string): Promise<Category | null> {
  return get<Category | null>(`/categories/${encodeURIComponent(slug)}`, { tags: [`category:${slug}`], fallback: null });
}

export async function getTags(): Promise<TagWithCount[]> {
  const data = await get<{ items: TagWithCount[] }>("/tags", { tags: ["tags"], fallback: { items: [] }, soft: true });
  return data?.items ?? [];
}

export async function getTag(slug: string): Promise<Tag | null> {
  return get<Tag | null>(`/tags/${encodeURIComponent(slug)}`, { tags: [`tag:${slug}`], fallback: null });
}

export async function getAuthors(): Promise<AuthorPublic[]> {
  const data = await get<{ items: AuthorPublic[] }>("/authors", { tags: ["authors"], fallback: { items: [] }, soft: true });
  return data?.items ?? [];
}

export async function getAuthor(slug: string): Promise<AuthorPublic | null> {
  return get<AuthorPublic | null>(`/authors/${encodeURIComponent(slug)}`, { tags: [`author:${slug}`], fallback: null });
}

// ---------------------------------------------------------------------------
// Site-wide

export async function getSitemapData(): Promise<SitemapData> {
  const empty: SitemapData = { posts: [], categories: [], tags: [], authors: [] };
  const data = await get<SitemapData>("/sitemap", { tags: ["posts", "sitemap"], fallback: empty, soft: true });
  return data ?? empty;
}

/** Public settings merged over safe defaults (ads and analytics off). */
export async function getSettings(): Promise<BlogSettings> {
  const data = await get<Partial<BlogSettings>>("/settings", { tags: ["settings"], fallback: {}, soft: true });
  const s = data ?? {};
  const pick = <T extends object>(a: T, b?: Partial<T>): T => ({ ...a, ...stripEmpty(b ?? {}) }) as T;
  return {
    ...DEFAULT_SETTINGS,
    siteTitle: s.siteTitle || DEFAULT_SETTINGS.siteTitle,
    tagline: s.tagline || DEFAULT_SETTINGS.tagline,
    defaultOgImage: s.defaultOgImage || undefined,
    adsense: {
      enabled: Boolean(s.adsense?.enabled && s.adsense?.clientId),
      clientId: s.adsense?.clientId?.trim() || "",
      slots: s.adsense?.slots ?? {},
    },
    analytics: stripEmpty(s.analytics ?? {}),
    verification: stripEmpty(s.verification ?? {}),
    social: pick(DEFAULT_SETTINGS.social, s.social),
    comments: { ...DEFAULT_SETTINGS.comments, ...(s.comments ?? {}) },
    cta: pick(DEFAULT_SETTINGS.cta, s.cta),
  };
}

function stripEmpty<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(typeof v === "string" && v.trim() === "")),
  ) as Partial<T>;
}

/** Legacy `?pid=` lookup. Not cached: it runs once per old link and must see new redirects. */
export async function resolveLegacy(path: string, pid?: string): Promise<RedirectResolve | null> {
  if (fixturesEnabled) {
    const { fixtureResponse } = await import("./fixtures");
    return fixtureResponse<RedirectResolve | null>(`/redirects/resolve${qs({ path, pid })}`);
  }
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}${PREFIX}/redirects/resolve${qs({ path, pid })}`, {
      // Cached like every other read: a "no-store" fetch inside an ISR page makes
      // Next.js throw (static-to-dynamic error) and the visitor gets a 500.
      next: { revalidate: 300, tags: ["blog", "redirects"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as RedirectResolve;
    return typeof data?.to === "string" && data.to.startsWith("/") ? data : null;
  } catch {
    return null;
  }
}

/** Base URL for the proxy routes (comments, views). Empty when not configured. */
export function apiBase(): string {
  return API_BASE ? `${API_BASE}${PREFIX}` : "";
}
