"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { EmbedMeta, SocialPlatform } from "@/lib/types";
import {
  ExternalIcon,
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
  PlayIcon,
  RedditIcon,
  SpinnerIcon,
  ThreadsIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from "./icons";

/**
 * A post from another platform, ported from chainappclient-v2.0
 * (src/components/feed/SocialEmbed.tsx) and restyled for the blog.
 *
 * - The first render (server-side too) is a preview card with real text:
 *   platform, title, description and author, so crawlers read it.
 * - Each embed opens by itself when it scrolls within ~600px of the screen
 *   (no tap needed), so nothing third-party loads with the first screen and
 *   the page stays fast. YouTube shows the youtube-nocookie.com player then,
 *   without autoplay; a tap on the thumbnail before that plays at once.
 * - Frames that never answer fall back to a card after 15 s; the original
 *   link is always there.
 */

type Look = {
  name: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
  chip: string;
  action: string;
};

const PLATFORMS: Record<SocialPlatform, Look> = {
  youtube: { name: "YouTube", Icon: YouTubeIcon, chip: "bg-[#ff0033] text-white", action: "Play video" },
  twitter: { name: "X", Icon: XIcon, chip: "bg-black text-white dark:ring-1 dark:ring-white/25", action: "Show post" },
  instagram: {
    name: "Instagram",
    Icon: InstagramIcon,
    chip: "bg-gradient-to-tr from-amber-400 via-pink-500 to-violet-600 text-white",
    action: "Show post",
  },
  tiktok: { name: "TikTok", Icon: TikTokIcon, chip: "bg-black text-white dark:ring-1 dark:ring-cyan-300/40", action: "Play video" },
  linkedin: { name: "LinkedIn", Icon: LinkedInIcon, chip: "bg-[#0a66c2] text-white", action: "Show post" },
  facebook: { name: "Facebook", Icon: FacebookIcon, chip: "bg-[#1877f2] text-white", action: "Show post" },
  threads: { name: "Threads", Icon: ThreadsIcon, chip: "bg-black text-white dark:ring-1 dark:ring-white/25", action: "Show post" },
  reddit: { name: "Reddit", Icon: RedditIcon, chip: "bg-[#ff4500] text-white", action: "Show post" },
  pinterest: { name: "Pinterest", Icon: PinterestIcon, chip: "bg-[#bd081c] text-white", action: "Show pin" },
};

const FALLBACK_LOOK: Look = { name: "the web", Icon: GlobeIcon, chip: "bg-subtle text-ink", action: "Open" };

/** A frame that has said nothing after this long is treated as refused. */
const EMBED_TIMEOUT_MS = 15000;

function shortUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname}`.replace(/\/$/, "");
  } catch {
    return raw;
  }
}

function pathOf(raw: string): string {
  try {
    return new URL(raw).pathname;
  } catch {
    return "";
  }
}

function isDark(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}

function loadScript(src: string, id: string): Promise<void> {
  return new Promise((resolve) => {
    if (document.getElementById(id)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.id = id;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => resolve();
    document.body.appendChild(s);
  });
}

const isVideoLink = (e: EmbedMeta) =>
  e.kind ? e.kind === "video" : /\/videos\/|\/reel\/|\/watch|fb\.watch|\/share\/[vr]\//.test(e.originalUrl);

/** Each platform's official embed player, or null when the link cannot be played here. */
function frameFor(e: EmbedMeta): { src: string; height: number; maxWidth?: number } | null {
  const raw = e.embedId ?? "";
  const id = encodeURIComponent(raw);
  const numeric = /^\d+$/.test(raw);
  switch (e.platform) {
    case "instagram":
      return raw ? { src: `https://www.instagram.com/p/${id}/embed/captioned/`, height: 620, maxWidth: 480 } : null;
    case "tiktok":
      return numeric ? { src: `https://www.tiktok.com/embed/v2/${id}`, height: 740, maxWidth: 340 } : null;
    case "linkedin": {
      const urn = /^(share|ugcPost):\d+$/.test(raw) ? raw : numeric ? `activity:${raw}` : null;
      return urn ? { src: `https://www.linkedin.com/embed/feed/update/urn:li:${urn}`, height: 560, maxWidth: 520 } : null;
    }
    case "facebook": {
      const video = isVideoLink(e);
      return {
        src: `https://www.facebook.com/plugins/${video ? "video" : "post"}.php?href=${encodeURIComponent(e.originalUrl)}&width=500&show_text=true`,
        height: video ? 480 : 600,
        maxWidth: 500,
      };
    }
    case "threads": {
      const path = pathOf(e.originalUrl).match(/^\/@[\w.]+\/post\/[\w-]+/)?.[0];
      if (path) return { src: `https://www.threads.net${path}/embed`, height: 560, maxWidth: 500 };
      return raw ? { src: `https://www.threads.net/t/${id}/embed`, height: 560, maxWidth: 500 } : null;
    }
    case "reddit": {
      const path = pathOf(e.originalUrl).match(/^\/(?:r|user|u)\/[\w-]+\/comments\/\w+(?:\/[^/?#]*)?/)?.[0];
      return path
        ? { src: `https://embed.reddit.com${path}/?embed=true&theme=${isDark() ? "dark" : "light"}&showmedia=true`, height: 520, maxWidth: 560 }
        : null;
    }
    case "pinterest":
      return numeric ? { src: `https://assets.pinterest.com/ext/embed.html?id=${id}`, height: 560, maxWidth: 345 } : null;
    default:
      return null;
  }
}


/**
 * True once the element is within `margin` of the screen, then stays true.
 * Embeds load by themselves as the reader scrolls toward them (no tap needed),
 * but never all at once on page load, which would make the page slow.
 */
function useNearViewport<T extends Element>(margin = "600px") {
  const ref = useRef<T | null>(null);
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

function OpenOriginal({ embed, look, prominent = false }: { embed: EmbedMeta; look: Look; prominent?: boolean }) {
  return (
    <a
      href={embed.originalUrl}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={
        prominent
          ? "btn-ghost h-9 px-4"
          : "inline-flex items-center gap-1.5 rounded text-[0.8rem] font-medium text-soft transition-colors hover:text-brand"
      }
    >
      <ExternalIcon size={prominent ? 15 : 13} />
      Open on {look.name}
    </a>
  );
}

function Badge({ look, size = 32 }: { look: Look; size?: number }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-lg ${look.chip}`} style={{ width: size, height: size }}>
      <look.Icon size={Math.round(size * 0.5)} />
    </span>
  );
}

/** The crawlable card shown before the reader asks for the embed. */
function PreviewCard({ embed, look, onOpen, note }: { embed: EmbedMeta; look: Look; onOpen?: () => void; note?: string }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const showThumb = !!embed.thumbnail && !thumbFailed;
  const title = embed.title || `Post on ${look.name}`;

  return (
    <div className="not-prose overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      {showThumb ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={embed.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setThumbFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              aria-label={`${look.action}: ${title}`}
              className="group/play absolute inset-0 flex items-center justify-center bg-black/15 transition-colors hover:bg-black/25"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/30 backdrop-blur-md transition-transform duration-200 group-hover/play:scale-110">
                <PlayIcon size={22} className="ml-0.5" />
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex gap-3 p-4">
        <Badge look={look} size={36} />
        <div className="min-w-0 flex-1">
          <p className="text-[0.8rem] font-medium text-soft">
            {embed.authorName ? (
              <>
                <span className="font-semibold text-muted">{embed.authorName}</span> on {look.name}
              </>
            ) : (
              <>Post on {look.name}</>
            )}
          </p>
          <p className="mt-0.5 line-clamp-2 font-semibold leading-snug text-ink">{title}</p>
          {embed.description ? (
            <p className="mt-1 line-clamp-3 text-[0.92rem] leading-relaxed text-muted">{embed.description}</p>
          ) : (
            <p className="mt-1 truncate text-[0.85rem] text-soft">{shortUrl(embed.originalUrl)}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {onOpen ? (
              <button type="button" onClick={onOpen} className="btn-primary h-9 px-4" aria-label={`${look.action}: ${title}`}>
                <PlayIcon size={13} /> {look.action}
              </button>
            ) : null}
            <OpenOriginal embed={embed} look={look} prominent={!onOpen} />
          </div>
          {note ? <p className="mt-2 text-[0.8rem] text-soft">{note}</p> : null}
        </div>
      </div>
    </div>
  );
}

function Refused({ embed, look }: { embed: EmbedMeta; look: Look }) {
  return <PreviewCard embed={embed} look={look} note={`${look.name} did not let this post show here. It may be private or removed.`} />;
}

function Loading({ look }: { look: Look }) {
  return (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-soft">
      <SpinnerIcon size={22} />
      <span className="text-[0.8rem]">Loading from {look.name}</span>
    </span>
  );
}

function FramedEmbed({ embed, look, src, height, maxWidth }: { embed: EmbedMeta; look: Look; src: string; height: number; maxWidth?: number }) {
  const [state, setState] = useState<"loading" | "ready" | "refused">("loading");

  useEffect(() => {
    const t = setTimeout(() => setState((s) => (s === "loading" ? "refused" : s)), EMBED_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  if (state === "refused") return <Refused embed={embed} look={look} />;
  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-2xl border border-line bg-subtle" style={{ height, maxWidth }}>
      {state === "loading" ? <Loading look={look} /> : null}
      <iframe
        src={src}
        title={embed.title || `Post on ${look.name}`}
        onLoad={() => setState("ready")}
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

function YoutubeEmbed({ embed, look }: { embed: EmbedMeta; look: Look }) {
  const id = embed.embedId!;
  const [playing, setPlaying] = useState(false);
  // Near the screen: show the real player (without autoplay); a tap still plays at once.
  const [nearRef, near] = useNearViewport<HTMLDivElement>();
  const [src, setSrc] = useState(embed.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  const [thumbFailed, setThumbFailed] = useState(false);
  const title = embed.title || "YouTube video";

  return (
    <div className="not-prose overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div ref={nearRef} className="relative aspect-video w-full bg-black">
        {playing || near ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=${playing ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`} className="group/yt absolute inset-0 block h-full w-full">
            {!thumbFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => {
                  if (!src.includes("i.ytimg.com")) setSrc(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
                  else setThumbFailed(true);
                }}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/yt:scale-[1.02]"
              />
            ) : (
              <span className="absolute inset-0 bg-gradient-to-br from-red-900/70 via-black to-primary-80" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff0033] text-white shadow-lg transition-transform duration-200 group-hover/yt:scale-110">
                <PlayIcon size={26} className="ml-1" />
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 p-4 text-left">
              <span className="line-clamp-2 text-base font-semibold leading-snug text-white drop-shadow">{title}</span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[0.85rem]">
        <Badge look={look} size={24} />
        <span className="text-soft">
          {embed.authorName ? <span className="font-semibold text-muted">{embed.authorName}</span> : "Video"} on YouTube
        </span>
        <span className="ml-auto">
          <OpenOriginal embed={embed} look={look} />
        </span>
      </div>
      {embed.description ? <p className="sr-only">{embed.description}</p> : null}
    </div>
  );
}

type Twttr = {
  widgets?: { createTweet?: (id: string, el: HTMLElement, opts: Record<string, unknown>) => Promise<HTMLElement | undefined> };
};

function XEmbed({ embed, look }: { embed: EmbedMeta; look: Look }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "refused">("loading");

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      if (!cancelled) setState((s) => (s === "loading" ? "refused" : s));
    }, EMBED_TIMEOUT_MS);
    loadScript("https://platform.twitter.com/widgets.js", "twitter-widgets").then(() => {
      if (cancelled || !ref.current) return;
      const tw = (window as unknown as { twttr?: Twttr }).twttr;
      if (!tw?.widgets?.createTweet) {
        setState("refused");
        return;
      }
      ref.current.innerHTML = "";
      tw.widgets
        .createTweet(embed.embedId!, ref.current, { theme: isDark() ? "dark" : "light", dnt: true, conversation: "none", align: "center" })
        .then((el) => {
          if (!cancelled) setState(el ? "ready" : "refused");
        })
        .catch(() => {
          if (!cancelled) setState("refused");
        });
    });
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [embed.embedId]);

  if (state === "refused") return <Refused embed={embed} look={look} />;
  return (
    <div className="relative min-h-[220px] w-full">
      {state === "loading" ? (
        <span className="absolute inset-0 rounded-2xl border border-line bg-subtle">
          <Loading look={look} />
        </span>
      ) : null}
      <div ref={ref} className={`[&_.twitter-tweet]:!mx-auto [&_.twitter-tweet]:!my-0 ${state === "ready" ? "" : "opacity-0"}`} />
    </div>
  );
}

export function SocialEmbed({ embed }: { embed: EmbedMeta }) {
  const look = PLATFORMS[embed.platform] ?? FALLBACK_LOOK;
  const [open, setOpen] = useState(false);
  const [nearRef, near] = useNearViewport<HTMLElement>();
  useEffect(() => { if (near) setOpen(true); }, [near]);

  if (embed.platform === "youtube" && embed.embedId) {
    return (
      <figure className="not-prose my-9" data-embed-platform="youtube">
        <YoutubeEmbed embed={embed} look={look} />
      </figure>
    );
  }

  const frame = frameFor(embed);
  const canOpen = embed.platform === "twitter" ? /^\d+$/.test(embed.embedId ?? "") : !!frame && !!embed.embedId;

  return (
    <figure ref={nearRef} className="not-prose my-9" data-embed-platform={embed.platform}>
      {!open || !canOpen ? (
        <PreviewCard embed={embed} look={look} onOpen={canOpen ? () => setOpen(true) : undefined} />
      ) : (
        <>
          {embed.platform === "twitter" ? (
            <XEmbed embed={embed} look={look} />
          ) : frame ? (
            <FramedEmbed embed={embed} look={look} src={frame.src} height={frame.height} maxWidth={frame.maxWidth} />
          ) : null}
          <div className="mt-2 text-center">
            <OpenOriginal embed={embed} look={look} />
          </div>
          {/* Keep the text in the page after opening, for readers and crawlers alike. */}
          <figcaption className="sr-only">
            {embed.title} {embed.description} {embed.authorName ? `by ${embed.authorName}` : ""}
          </figcaption>
        </>
      )}
    </figure>
  );
}

/** Used when an embed placeholder has no resolved metadata: a plain, crawlable link. */
export function EmbedLink({ url }: { url: string }) {
  return (
    <p>
      <a href={url} target="_blank" rel="noopener noreferrer nofollow">
        {shortUrl(url)}
      </a>
    </p>
  );
}
