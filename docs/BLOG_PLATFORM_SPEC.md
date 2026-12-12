# Chaindustry Blog platform — shared spec (2026-12-12)

One contract for four work lanes. If you need to change a shape here, change this file too and say so in your report.

- **Backend** — `Chaindustry/src/v2/blog/*` (public API + admin API), RBAC entries, worker job.
- **Admin** — `chainadmin` Blog section (writers, editors, moderation, settings).
- **Front end** — `chainblog` rebuilt from scratch: Next.js 15 App Router + TypeScript + Tailwind, served at `https://blog.chaindustry.io` by pm2 on the Namecheap VPS.
- **Import** — recover the old posts from the Wayback Machine, load them through a backend script.

Branch everywhere: `system-upgrade`. **Nobody commits or pushes**; the lead does that after the owner says so. No `Co-Authored-By` trailers ever.

## Goals

1. Blog is SEO-first: server-rendered HTML, clean permanent URLs, full metadata + JSON-LD, sitemaps, fast Core Web Vitals, topic clusters (categories as pillar pages, tags, related posts, author pages), an SEO checklist for writers.
2. Social links embed inline like Post to Earn (YouTube, X, Instagram, TikTok, LinkedIn, Facebook, Threads, Reddit, Pinterest). Reader sees a server-rendered preview card (crawlable text), taps once, the post plays/shows inside the page. Never load third-party embed scripts before the tap.
3. Writers write in chainadmin with their existing admin login + 2FA; permissions via RBAC.
4. Old posts (about 500 on the Wayback Machine) come back with 301s from their old URLs.
5. AdSense / analytics IDs are settings, empty by default. The old hardcoded `ca-pub-7379638141020568` must not appear anywhere.

## URLs (front end)

| Path | What |
|---|---|
| `/` | home: featured post, latest, per-category rows |
| `/posts` , `/posts/page/N` | all posts, 12 per page |
| `/posts/[slug]` | a post (canonical) |
| `/category/[slug]` , `/category/[slug]/page/N` | category = pillar page (intro text + posts) |
| `/tag/[slug]` , `/tag/[slug]/page/N` | tag page |
| `/author/[slug]` | author profile + posts |
| `/search?q=` | search, `noindex,follow` |
| `/sitemap.xml` | sitemap index → `/sitemaps/posts.xml`, `/sitemaps/pages.xml` (categories, tags, authors, static) |
| `/news-sitemap.xml` | Google News sitemap, posts from last 48 h |
| `/feed.xml` | RSS 2.0, latest 30 |
| `/robots.txt` | allow all, disallow `/api/`, `/search`; sitemap lines |
| `/<INDEXNOW_KEY>.txt` | IndexNow key file |
| `/api/revalidate` | POST, header `x-revalidate-secret` |
| `/api/comments` | POST proxy to backend (browser never calls the API host) |

Canonical host is `https://blog.chaindustry.io` (no `www`, no trailing slash). Old URLs: `/posts/<old-slug>?pid=N` → 301 → `/posts/<new-slug>`. Resolve via `GET /api/v2/blog/redirects/resolve?path=<path>&pid=<N>`.

`chaindustry.io/blog` and `chaindustry.io/blog/*` → 301 → `https://blog.chaindustry.io/*` (done in chaindustry-site by the lead).

## Data model (backend, Mongoose, `src/v2/blog/models/*.ts`)

Model names for `getModel`: `BlogPost`, `BlogCategory`, `BlogTag`, `BlogAuthor`, `BlogComment`, `BlogSettings`, `BlogRedirect`, `BlogRevision`.

```ts
BlogPost {
  title: string (required, ≤ 200)
  slug: string (unique, lowercase, [a-z0-9-], ≤ 120)
  status: "draft" | "scheduled" | "published" | "archived"
  publishedAt?: Date          // first publish; kept on re-publish
  scheduledFor?: Date
  excerpt: string (≤ 400)     // shown on cards; fallback meta description
  contentHtml: string         // sanitized on every save (see Content format)
  contentJson?: object        // TipTap JSON, editor round-trip only, never public
  coverImage?: { url, alt, width?, height? }
  category?: ObjectId<BlogCategory>
  tags: ObjectId<BlogTag>[]
  author?: ObjectId<BlogAuthor>
  seo: {
    metaTitle?: string, metaDescription?: string, focusKeyword?: string,
    secondaryKeywords: string[], canonicalUrl?: string, noindex: boolean, ogImage?: string
  }
  faq: { question: string, answer: string }[]   // FAQPage JSON-LD
  embeds: EmbedMeta[]         // resolved on save, one per distinct URL in content
  headings: { id: string, text: string, level: 2|3 }[]  // computed on save, ids also written into contentHtml
  wordCount: number, readingMinutes: number      // computed on save (200 wpm, min 1)
  seoScore: number            // 0..100 from the analyzer, computed on save
  featured: boolean
  views: number
  createdBy?: ObjectId<User>, updatedBy?: ObjectId<User>
  legacy?: { pid?: number, oldSlug?: string, source?: "strapi-wayback" }
  timestamps
}
indexes: slug unique; {status, publishedAt:-1}; category; tags; author; legacy.pid sparse;
         text index on title (w10), excerpt (w4), seo.focusKeyword (w6), contentHtml (w1)

EmbedMeta { url, originalUrl, platform: "youtube"|"twitter"|"instagram"|"tiktok"|"linkedin"|"facebook"|"threads"|"reddit"|"pinterest",
            embedId?, title?, description?, thumbnail?, authorName? }
            // same shape as chainappclient SocialEmbedMeta; built with utils/socialLinks.js

BlogCategory { name, slug (unique), description (plain, ≤ 300), introHtml (sanitized, pillar intro), seoTitle?, seoDescription?, order: number }
BlogTag      { name, slug (unique), description? }
BlogAuthor   { name, slug (unique), title? ("Research Lead"), bio (≤ 600), avatar?, user?: ObjectId<User>,
               links: { x?, linkedin?, website? }, active: boolean }
BlogComment  { post: ObjectId, parent?: ObjectId, name (≤ 60), email? (never returned publicly), body (≤ 2000, plain text),
               status: "pending"|"approved"|"spam"|"deleted", ipHash?, userAgent?, legacy?: boolean, timestamps }
BlogSettings (single doc, key: "default") {
  siteTitle: "Chaindustry Blog", tagline, defaultOgImage?,
  adsense: { enabled: false, clientId: "", slots: { inArticle?: string, sidebar?: string } },
  analytics: { gtmId?: string, ga4Id?: string },
  verification: { google?: string, bing?: string },
  social: { x?, telegram?, discord?, linkedin?, youtube?, instagram?, tiktok? },
  comments: { enabled: true, requireApproval: true },
  cta: { title, body, buttonLabel, buttonUrl }   // "Join Chaindustry / Post to Earn" box
}
BlogRedirect { from: string (path, unique, e.g. "/posts/--old-slug"), to: string (path), permanent: true, hits: number, createdAt }
BlogRevision { post: ObjectId, title, contentHtml, contentJson?, seo, savedBy, createdAt }   // keep last 30 per post
```

Slug change on a published post auto-creates `BlogRedirect { from: "/posts/<old>", to: "/posts/<new>" }` and repoints any redirect whose `to` was the old path (no chains).

## Content format

`contentHtml` is sanitized server-side with an allowlist (use `sanitize-html` if present, else add it):
`p h2 h3 h4 strong em u s a(href,title,rel,target) ul ol li blockquote code pre(class) hr br img(src,alt,width,height,title,loading) figure figcaption table thead tbody tr th td`
plus the embed placeholder:

```html
<figure data-embed="social" data-url="https://x.com/chaindustry/status/123"></figure>
```

Rules on save: strip scripts/iframes/styles/on* attributes; `h1` becomes `h2` (the page owns the only H1); give every h2/h3 a slug `id` (deduped) and fill `headings`; external links get `rel="noopener noreferrer"` + `target="_blank"` (add `nofollow` only if the writer marks it — keep a `data-nofollow` → `rel` mapping); images get `loading="lazy"`; collect every `figure[data-embed=social]` URL, resolve with `parseSocialUrl` / `resolveSocialUrl` (cache by URL; on failure keep `{url, originalUrl, platform}` if parseable, otherwise drop the figure and turn it into a plain link).

## Public API — `/api/v2/blog` (no auth, published content only, `Cache-Control: public, max-age=60`)

```
GET  /posts?page=1&limit=12&category=&tag=&author=&featured=&exclude=   → Paged<PostCard>
GET  /posts/:slug                → PostFull | 404
GET  /posts/:slug/comments       → { items: CommentPublic[] }   (approved, threaded one level: replies inside parent)
POST /posts/:slug/comments       → 201 { status: "pending"|"approved" }   (proxy only, see below)
POST /posts/:slug/view           → 204 (proxy only; +1 views, throttled per ipHash per hour)
GET  /categories                 → { items: (Category & { postCount })[] }
GET  /categories/:slug           → Category | 404
GET  /tags                       → { items: (Tag & { postCount })[] }  (tags with ≥1 published post)
GET  /tags/:slug                 → Tag | 404
GET  /authors                    → { items: AuthorPublic[] }
GET  /authors/:slug              → AuthorPublic | 404
GET  /search?q=&page=&limit=     → Paged<PostCard>   (text index; q 2..100 chars)
GET  /sitemap                    → { posts: {slug, updatedAt, publishedAt, title, coverImage?}[], categories: {slug, updatedAt}[],
                                     tags: {slug, updatedAt}[], authors: {slug, updatedAt}[] }   (noindex posts excluded)
GET  /settings                   → public subset of BlogSettings (no internal fields)
GET  /redirects/resolve?path=&pid=  → { to: string, permanent: true } | 404   (pid matches legacy.pid of a published post)
```

```ts
Paged<T> = { items: T[], page: number, limit: number, total: number, pages: number }
PostCard = { id, title, slug, excerpt, coverImage?, category?: {name, slug}, tags: {name, slug}[],
             author?: {name, slug, avatar?}, publishedAt, updatedAt, readingMinutes, featured }
PostFull = PostCard & { contentHtml, headings, embeds: EmbedMeta[], faq, wordCount,
             seo: { metaTitle?, metaDescription?, focusKeyword?, secondaryKeywords, canonicalUrl?, noindex, ogImage? },
             author?: AuthorPublic, related: PostCard[] /* 4: same category/tags, newest */,
             prev?: {title, slug}, next?: {title, slug} }
AuthorPublic = { name, slug, title?, bio, avatar?, links }
CommentPublic = { id, name, body, createdAt, replies: CommentPublic[] }
```

Comment + view proxy: the blog's own route handler calls the backend with headers
`X-Blog-Proxy-Key: <BLOG_PROXY_KEY>` and `X-Blog-Client-IP: <visitor ip>`. Backend rejects POSTs without the right key (403). Comment rules: honeypot field `website` must be empty, body 3..2000 chars, name 2..60, max 3 comments per ipHash per 10 min and 20 per day, links in body > 2 → `spam`. Status `approved` immediately only when `settings.comments.requireApproval` is false. `ipHash` = sha256(ip + BLOG_IP_SALT).

## Admin API — `/api/v2/admin/blog` (protect + verified + RBAC; `X-App: chainadmin` cookies)

Permissions (add to `scripts/rbac/permissions.catalog.js` + role templates; super-admin and admin get all, staff gets `blog.view` + `blog.write`). The RBAC seed has no Admin or Staff templates (and seeding a template overwrites a same-named role's permissions), so the backend ships Super Admin (all, via `*`) plus two new built-in roles: **Blog Editor** (all five) and **Blog Writer** (`blog.view` + `blog.write`):

| perm | allows | impact |
|---|---|---|
| `blog.view` | read everything in the admin blog | low |
| `blog.write` | create drafts, edit own drafts, upload images, resolve embeds, analyze SEO | medium |
| `blog.publish` | publish / schedule / unpublish / archive / edit anyone's posts | high → csrfProtect |
| `blog.manage` | categories, tags, authors, redirects, settings | high → csrfProtect |
| `blog.comments` | moderate comments | medium |

All mutations send CSRF (admin client already does); apply `csrfProtect` to every mutation in this router, not only high ones.

```
GET    /overview                         → { counts: {draft, scheduled, published, archived, pendingComments}, recent: PostRow[], top: PostRow[] (by views) }
GET    /posts?status=&q=&category=&author=&page=&limit=  → Paged<PostRow>
GET    /posts/:id                        → PostAdmin (everything incl. contentJson, legacy, revisions count)
POST   /posts                            → PostAdmin   (body: any editable fields; status forced "draft")
PUT    /posts/:id                        → PostAdmin   (body includes `expectedUpdatedAt`; 409 { code:"STALE" } if newer exists)
POST   /posts/:id/publish   { scheduledFor? } → PostAdmin   (validates: title, slug, contentHtml non-empty, excerpt or metaDescription, cover alt if cover)
POST   /posts/:id/unpublish              → PostAdmin (back to draft)
DELETE /posts/:id                        → { ok } (status "archived"; ?hard=true only for drafts never published)
GET    /posts/:id/revisions              → { items: {id, title, savedBy:{name}, createdAt}[] }
POST   /posts/:id/revisions/:revId/restore → PostAdmin
GET    /slug-check?slug=&excludeId=      → { available: boolean, suggestion: string }
POST   /embeds/resolve { url }           → EmbedMeta | 422 { message }
POST   /uploads/image  (multipart "file", ≤ 8 MB, jpg/png/webp/gif) → { url, width, height }   (S3 key blog/<yyyy>/<mm>/<uuid>.<ext>, existing utils/s3.upload.js)
POST   /seo/analyze { title, slug, excerpt, contentHtml, coverImage, seo, faq } → SeoReport
GET|POST|PUT|DELETE /categories[/:id]   GET|POST|PUT|DELETE /tags[/:id]   GET|POST|PUT|DELETE /authors[/:id]
GET    /comments?status=&post=&page=&limit=  → Paged<CommentAdmin>
PUT    /comments/:id { status }          DELETE /comments/:id
GET    /redirects?page=   POST /redirects { from, to }   DELETE /redirects/:id
GET    /settings  PUT /settings
```

`PostRow = { id, title, slug, status, publishedAt, scheduledFor, updatedAt, category?, author?, seoScore, views, focusKeyword }`

Details agreed between backend and admin (2026-12-12):

- Responses are the bare shapes above (no `{ success, data }` envelope). Lists use `Paged<T> = { items, page, limit, total, pages }`; taxonomy lists are `{ items }` with a `postCount` per term.
- Errors: `{ success: false, message, code, error: code }` plus extras. Codes: `STALE` (409, with `updatedAt`), `SLUG_TAKEN` (409, with `suggestion`), `PUBLISH_INVALID` (422, with `problems: string[]`), `UNSUPPORTED_EMBED` / `INVALID_IMAGE` (422), `FILE_TOO_LARGE` (413), `FORBIDDEN` (403), `NOT_FOUND` (404), `VALIDATION_ERROR` (400).
- `PostRow.category` / `PostRow.author` and `PostAdmin.category` / `.tags[]` / `.author` are populated `{ id, name, slug }`. On `POST`/`PUT /posts` the body may send either ids or those objects.
- `CommentAdmin = { id, post: { id, title, slug }, name, email, body, status, parent: id | null, createdAt }` (also `ipHash`, `userAgent`, `legacy`).
- `POST /posts/:id/unpublish` moves a published, scheduled **or archived** post back to `"draft"` ("Move back to drafts"). `publishedAt` is kept.
- `blog.write` alone may edit and hard-delete only drafts the user created; anything else needs `blog.publish`. Archiving needs `blog.publish`.
- Any `blog.*` permission can read (GET) the admin blog.
- No per-route rate limit on this router (only the global per-user limit, 1500 / 5 min), and CSRF is a stateless double-submit, so bulk moderation (one `PUT /comments/:id` each) is fine.
- Uploaded image keys come out as `blog/<yyyy>/<mm>/<12-char prefix>_<uuid>.<ext>` because `utils/s3.upload.js` prefixes every key; the legacy import uses `blog/legacy/<yyyy>/<mm>/`.
- Slug change on a post that has ever been published creates the redirect; changing back to an old slug removes that slug's redirect and repoints the others.

### SEO analyzer (`src/v2/blog/services/seoAnalyzer.ts`, pure function, unit tested)

`SeoReport = { score: 0..100, checks: { id, label, status: "pass"|"warn"|"fail", hint }[] }`. Checks (weights add to 100):
focus keyword set (10) · keyword in title, early preferred (10) · keyword in meta description (8) · keyword in slug (6) · keyword in first paragraph (8) · keyword in at least one H2/H3 (6) · keyword density 0.5–2.5 % (6) · meta title 30–60 chars (8) · meta description 120–160 chars (8) · content ≥ 600 words (warn 300–599, fail < 300) (10) · ≥ 2 internal links to blog.chaindustry.io or relative (6) · ≥ 1 external link (3) · every image has alt (5) · cover image with alt (3) · slug ≤ 75 chars, no stop-word stuffing (3).
Readability hints (no weight): average sentence length > 25 words, paragraphs > 150 words, no subheading for > 300 words.

## Revalidation, scheduling, IndexNow

- After publish, update of a published post, unpublish, archive, slug change, taxonomy/author/settings change: backend POSTs (fire and forget, 3 s timeout) to `BLOG_REVALIDATE_URL` (e.g. `http://127.0.0.1:3100/api/revalidate`) with header `x-revalidate-secret: BLOG_REVALIDATE_SECRET`, body `{ tags: string[], paths: string[] }`. Tags used by the front end fetch layer: `blog`, `post:<slug>`, `posts`, `category:<slug>`, `tag:<slug>`, `author:<slug>`, `settings`.
- Worker job `[BlogScheduler]` every minute: publish `scheduled` posts whose `scheduledFor <= now`, then revalidate.
- On first publish and on update of a published post: ping IndexNow `https://api.indexnow.org/indexnow` with `{ host: "blog.chaindustry.io", key: INDEXNOW_KEY, keyLocation: "https://blog.chaindustry.io/<key>.txt", urlList: [...] }` when `INDEXNOW_KEY` is set.
- Backend env (config.env): `BLOG_REVALIDATE_URL`, `BLOG_REVALIDATE_SECRET`, `BLOG_PROXY_KEY`, `BLOG_IP_SALT`, `INDEXNOW_KEY`, `BLOG_PUBLIC_URL=https://blog.chaindustry.io`. All optional in dev; features no-op when missing.

## Front-end requirements (chainblog)

- Next.js 15 App Router, React 19, TypeScript strict, Tailwind (v3 or v4), `@tailwindcss/typography`, `next/font` (self-hosted fonts), `next/image`. No client-side data fetching for page content. `output` normal, run with `next start -p 3100` under pm2.
- Env: `BLOG_API_URL` (server only, e.g. `http://127.0.0.1:5000`), `NEXT_PUBLIC_SITE_URL=https://blog.chaindustry.io`, `REVALIDATE_SECRET`, `BLOG_PROXY_KEY`, `INDEXNOW_KEY`, `NEXT_PUBLIC_APP_URL=https://app.chaindustry.io`. `.env.example` committed, real `.env*` gitignored. This repo is PUBLIC: no secrets in code.
- Fetch layer: `lib/api.ts`, `server-only`, `fetch(url, { next: { revalidate: 300, tags } })`; graceful empty states if the API is down (build must succeed with the API offline — no hard failures in `generateStaticParams`).
- Metadata: `generateMetadata` everywhere; title template `%s | Chaindustry Blog`; `alternates.canonical`; OG (`type: article`, publishedTime, modifiedTime, authors, section, tags, image 1200×630) + Twitter `summary_large_image` (`@chaindustry`); robots from `seo.noindex`; verification codes from settings. Paginated pages: self canonical, `noindex` not used.
- JSON-LD: Organization + WebSite (SearchAction → `/search?q={search_term_string}`) on every page via layout; BlogPosting + BreadcrumbList on posts; FAQPage when `faq` present; CollectionPage + BreadcrumbList on category/tag; ProfilePage + Person on author.
- Dynamic OG image (`opengraph-image.tsx` via `next/og`) for posts without a cover / ogImage.
- Post page: visible breadcrumbs, H1 title, category chip, author + dates ("Updated" when modified > 1 day after publish), reading time, cover (priority image), sticky table of contents (desktop) / collapsible (mobile), reading progress bar, prose content with the embed placeholders replaced by the `SocialEmbed` component, FAQ accordion, share row (X, Telegram, WhatsApp, LinkedIn, Facebook, copy link), author box, CTA box (from settings), related posts, prev/next, comments.
- `SocialEmbed`: port of `chainappclient-v2.0/src/components/feed/SocialEmbed.tsx`, restyled for the blog theme. Server-rendered preview card (thumbnail, platform badge, title/description/author text, "Open on X" link with `rel="noopener noreferrer nofollow"`); click → loads iframe/script in place. YouTube uses `youtube-nocookie.com`. Reserve height to avoid layout shift.
- Ads: only when `settings.adsense.enabled && clientId`; load `adsbygoogle.js` with `strategy="lazyOnload"`; in-article slot after the 3rd paragraph and sidebar slot; reserve space. GTM/GA4 only when set, `afterInteractive`.
- Design: Chaindustry brand (take colors/logo from `chaindustry-site/public` and `chainappclient-v2.0` tailwind config), editorial and calm, excellent reading typography (≈ 68ch measure, 18–20 px body), light + dark (system, toggle), mobile-first, WCAG AA contrast, visible focus states. Header: logo → `/`, category nav, search, "Open app" button. Footer: social links from settings, links to chaindustry.io, terms, privacy.
- Performance budget: LCP < 2.5 s on 4G mobile, CLS < 0.05, no third-party JS before interaction except GTM when configured. Lighthouse SEO 100, Accessibility ≥ 95.
- `middleware.ts`: `www.` host → 301 apex; `/posts/*?pid=N` → resolve (backend) → 301 to the clean path; strip trailing slashes.
- Old components/pages from the 2022 app are deleted, not kept beside the new ones.

## Deployment (lead does this)

- VPS `server1.chaindustry.io`, user `harnie`, path `/home/harnie/apps/chainblog`, pm2 name `chaindustry-blog`, port 3100, `BLOG_API_URL=http://127.0.0.1:5000`. nginx site `chaindustry-blog` for `blog.chaindustry.io` + `www.blog.chaindustry.io` → 127.0.0.1:3100, certbot TLS, gzip, long cache for `/_next/static`.
- GitHub Actions `deploy.yml` in chainblog mirroring the backend's (push to `main` → ssh as harnie → fetch/reset → `npm ci` → `npm run build` → `pm2 restart chaindustry-blog`), health check `curl -fsS http://127.0.0.1:3100/robots.txt`.
- **Live today: pull-based auto-deploy on the VPS** (no GitHub secrets needed). harnie's cron runs `/home/harnie/scripts/blog-autodeploy.sh` every 2 minutes: if `origin/main` moved it runs `npm ci`, `npm run build` and `pm2 restart chaindustry-blog`; if the build fails it rolls back to the previous commit and rebuilds that. Log: `/home/harnie/scripts/blog-autodeploy.log` (failed build output: `blog-autodeploy-failed.log`). So: merge to `main` and the blog is live within a few minutes. The Actions workflow stays as an optional push-based path and skips while its secrets are unset.
