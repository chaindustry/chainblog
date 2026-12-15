"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LinkEmbedMeta } from "@/lib/types";
import { APP_URL, SITE_URL } from "@/lib/site";
import { ExternalIcon, GlobeIcon, SpinnerIcon } from "./icons";
import { LogoMark } from "./Logo";

/**
 * A web page embedded in an article (2026-12-15), the counterpart of the
 * user app's links/LinkEmbed.tsx.
 *
 * - The server render is a card with real text (title, description, site),
 *   so crawlers and readers without JavaScript get a normal link.
 * - When the site lets other sites show it (read when the post was saved),
 *   the live page loads in place once it scrolls near. It does not catch
 *   the page's scrolling until the reader taps it.
 * - Chaindustry's own links are native cards (a task, quest, article...).
 * Leaving the blog is always the explicit "Open" button.
 */

const hostOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

function useNear<T extends Element>(margin = "500px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") { setNear(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}

function Favicon({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <GlobeIcon size={16} className="shrink-0 text-soft" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={16} height={16} referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-4 w-4 shrink-0 rounded" />;
}

function Card({ meta, url }: { meta: LinkEmbedMeta | undefined; url: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const href = meta?.finalUrl || url;
  const host = hostOf(href);
  const image = meta?.image && !imgFailed ? meta.image : null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="not-prose group block overflow-hidden rounded-2xl border border-line bg-surface no-underline shadow-sm transition-shadow hover:shadow-md">
      {image && (
        <div className="relative aspect-[1.91/1] w-full overflow-hidden bg-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="h-full w-full object-cover" />
        </div>
      )}
      <div className="flex gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[0.8rem] text-soft"><Favicon src={meta?.favicon ?? null} /> <span className="truncate">{meta?.siteName && meta.siteName !== host ? `${meta.siteName} · ${host}` : host}</span></p>
          <p className="mt-1 line-clamp-2 font-semibold leading-snug text-ink">{meta?.title || href}</p>
          {meta?.description && <p className="mt-1 line-clamp-2 text-[0.9rem] text-muted">{meta.description}</p>}
        </div>
        <ExternalIcon size={16} className="mt-1 shrink-0 text-soft transition-colors group-hover:text-ink" />
      </div>
    </a>
  );
}

/** "/earn/feeds" → "Earn › Feeds"; ids are skipped. For links with no saved title. */
function pageName(href: string): string {
  let path = href;
  try { path = new URL(href, "https://x.invalid").pathname; } catch { /* keep as is */ }
  const words = path.split("/").filter((s) => s && !/^[0-9a-f]{12,}$/i.test(s) && !/^\d+$/.test(s))
    .map((s) => decodeURIComponent(s).replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()));
  return words.length ? words.join(" › ") : "Chaindustry";
}

function InternalCard({ meta }: { meta: LinkEmbedMeta }) {
  const internal = meta.internal!;
  const onBlog = internal.site === "blog" && internal.href.startsWith(SITE_URL);
  const href = internal.site === "app" ? `${APP_URL}${internal.href}` : internal.href;
  const body = (
    <span className="not-prose flex gap-3 rounded-2xl border border-line bg-surface p-4 no-underline shadow-sm transition-shadow hover:shadow-md">
      {meta.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={meta.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-subtle"><LogoMark className="h-7 w-auto" /></span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-soft">{internal.kicker || "Chaindustry"}</span>
        <span className="mt-0.5 block line-clamp-2 font-semibold leading-snug text-ink">{meta.title || pageName(internal.href)}</span>
        {!meta.title && !meta.description && <span className="mt-0.5 block truncate text-[0.85rem] text-soft">{hostOf(href)}</span>}
        {meta.description && <span className="mt-0.5 block line-clamp-2 text-[0.9rem] text-muted">{meta.description}</span>}
        {internal.facts?.length ? (
          <span className="mt-1.5 flex flex-wrap gap-1">
            {internal.facts.map((f) => <span key={f} className="rounded-full bg-subtle px-2 py-0.5 text-[0.75rem] font-medium text-muted">{f}</span>)}
          </span>
        ) : null}
      </span>
    </span>
  );
  if (onBlog) return <Link href={internal.href.slice(SITE_URL.length) || "/"} className="block no-underline">{body}</Link>;
  return <a href={href} target="_blank" rel="noopener noreferrer" className="block no-underline">{body}</a>;
}

function LivePage({ meta }: { meta: LinkEmbedMeta }) {
  const src = meta.finalUrl || meta.url;
  const host = hostOf(src);
  const [ref, near] = useNear<HTMLDivElement>();
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(false);
  const [tall, setTall] = useState(false);
  return (
    <div ref={ref} className="not-prose overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex items-center gap-2 px-3 py-2">
        <Favicon src={meta.favicon} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9rem] font-semibold text-ink">{meta.title || host}</span>
          <span className="block truncate text-[0.75rem] text-soft">{host}</span>
        </span>
        <button type="button" onClick={() => setTall((v) => !v)} className="rounded-full px-2.5 py-1 text-[0.75rem] font-medium text-muted hover:bg-subtle">
          {tall ? "Smaller" : "Taller"}
        </button>
        <a href={src} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.75rem] font-medium text-muted no-underline hover:bg-subtle">
          <ExternalIcon size={13} /> Open
        </a>
      </div>
      <div className="relative w-full bg-white" style={{ height: tall ? "min(80vh, 900px)" : 480 }}>
        {near && (
          <iframe
            src={src}
            title={meta.title || `Page on ${host}`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-subtle text-[0.85rem] text-muted">
            <SpinnerIcon size={16} className="animate-spin" /> Loading {host}…
          </div>
        )}
        {!active && (
          <button type="button" onClick={() => setActive(true)} aria-label={`Use the ${host} page here`}
            className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/30 via-transparent to-transparent pb-3">
            <span className="rounded-full bg-black/70 px-3 py-1.5 text-[0.8rem] font-semibold text-white shadow-lg">Tap to use the page here</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function WebsiteEmbed({ url, meta }: { url: string; meta?: LinkEmbedMeta }) {
  if (meta?.kind === "internal" && meta.internal) return <InternalCard meta={meta} />;
  if (meta?.frameable && !meta.unreachable) return <LivePage meta={meta} />;
  return <Card meta={meta} url={url} />;
}
