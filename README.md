# Chaindustry Blog

The public blog at **https://blog.chaindustry.io**: crypto and Web3 guides from the Chaindustry team.

- Next.js 15 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS 3 with `@tailwindcss/typography`.
- Content comes from the Chaindustry backend's public blog API (`/api/v2/blog`). Writers work in **chainadmin**; this app only reads and renders.
- Pages are server-rendered and cached with ISR (5 minutes, plus on-demand revalidation from the backend). The build never needs the API.
- The shared contract between backend, admin and this app is [`docs/BLOG_PLATFORM_SPEC.md`](docs/BLOG_PLATFORM_SPEC.md).

## Routes

| Path | What |
|---|---|
| `/` | Featured post, latest articles, a row per category, call to action |
| `/posts`, `/posts/page/N` | All posts, 12 per page |
| `/posts/[slug]` | A post (canonical URL) |
| `/category/[slug]`, `/category/[slug]/page/N` | Category pillar page: intro, then posts |
| `/tag/[slug]`, `/tag/[slug]/page/N` | Tag page |
| `/author/[slug]` | Author profile and posts |
| `/search?q=` | Search (`noindex, follow`) |
| `/sitemap.xml` | Sitemap index → `/sitemaps/posts.xml`, `/sitemaps/pages.xml` |
| `/news-sitemap.xml` | Google News sitemap (last 48 h) |
| `/feed.xml` | RSS 2.0, latest 30 |
| `/robots.txt`, `/ads.txt`, `/manifest.webmanifest` | Generated |
| `/<INDEXNOW_KEY>.txt` | IndexNow key file (404 for any other key) |
| `/og?title=&kicker=` | Generated 1200×630 share image for pages without a picture |
| `POST /api/revalidate` | Backend → purge cache tags / paths (`x-revalidate-secret`) |
| `POST /api/comments`, `POST /api/views` | Proxies to the backend (the browser never calls the API host) |

`middleware.ts` sends 301s for `www.` → apex, trailing slashes, and legacy `/posts/<old-slug>?pid=N` links (resolved by the backend).

## Environment

Copy `.env.example` to `.env.local` (development) or `.env.production.local` (server). Never commit real values: **this repository is public**.

| Variable | Where | Purpose |
|---|---|---|
| `BLOG_API_URL` | server | Backend origin, e.g. `http://127.0.0.1:5000` |
| `NEXT_PUBLIC_SITE_URL` | both | Canonical origin, `https://blog.chaindustry.io` |
| `NEXT_PUBLIC_APP_URL` | both | Chaindustry app, `https://app.chaindustry.io` |
| `REVALIDATE_SECRET` | server | Must equal the backend's `BLOG_REVALIDATE_SECRET` |
| `BLOG_PROXY_KEY` | server | Must equal the backend's `BLOG_PROXY_KEY` (comments and views) |
| `INDEXNOW_KEY` | server | Same value as the backend's `INDEXNOW_KEY` |
| `BLOG_FIXTURES` | dev | `1` serves sample data from `lib/fixtures.ts` |

AdSense, Google Tag Manager, GA4, search-console verification codes, social links and the call-to-action box all come from the blog **settings** in chainadmin. They are empty by default, and nothing third-party loads until they are set.

## Local development

```bash
npm install
cp .env.example .env.local

# With sample content (no backend needed):
BLOG_FIXTURES=1 npm run dev        # http://localhost:3100

# Against a local backend:
npm run dev                         # reads BLOG_API_URL from .env.local
```

Fixtures include a long post with headings, a table, an image, an FAQ and YouTube / X / TikTok / Instagram embeds (`/posts/what-is-defi-staking`). They are only used when `BLOG_FIXTURES=1` is set.

Checks before pushing:

```bash
npm run typecheck
npm run lint
npm run build      # succeeds with the API offline
```

## How the pieces fit

- `lib/api.ts`: the only place that talks to the API (server-only). Every read is tagged (`blog`, `posts`, `post:<slug>`, `category:<slug>`, `tag:<slug>`, `author:<slug>`, `settings`, …) for `/api/revalidate`. If the API is down during a build, reads return empty data; at runtime, page reads throw so ISR keeps serving the last good page instead of caching an empty one.
- `components/PostContent.tsx`: renders the sanitized `contentHtml` on the server. Social embed placeholders become `<SocialEmbed>`, images become `next/image` when their size is known, tables scroll sideways on phones, and an optional in-article ad goes after the third paragraph.
- `components/SocialEmbed.tsx`: a preview card with real text (crawlable), and the platform's player only after a tap. YouTube uses `youtube-nocookie.com`.
- `lib/jsonld.ts`: Organization, WebSite + SearchAction, BlogPosting, BreadcrumbList, FAQPage, CollectionPage, ProfilePage + Person.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: SSH as `harnie` to the VPS → `/home/harnie/apps/chainblog` → `git fetch` + `git reset --hard origin/main` → `npm ci` → `npm run build` → `pm2 restart chaindustry-blog` (or `pm2 start ecosystem.config.js` the first time) → `pm2 save` → health check on `http://127.0.0.1:3100/robots.txt`.

GitHub secrets: `VPS_HOST`, `VPS_USER` (`harnie`), `VPS_SSH_KEY`. Runtime configuration lives in `/home/harnie/apps/chainblog/.env.production.local` on the server (untracked, survives the reset).

nginx serves `blog.chaindustry.io` (and redirects `www.blog.chaindustry.io`) to `127.0.0.1:3100`. Pass the visitor IP with `proxy_set_header X-Real-IP $remote_addr;` and `X-Forwarded-For`, and keep `Host`.
