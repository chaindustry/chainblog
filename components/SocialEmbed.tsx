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

// One load per script for the whole page; every embed waits on the same
// promise, so a second embed never sees the tag before the code has run.
const scriptLoads = new Map<string, Promise<void>>();

function loadScript(src: string, id: string, ready: () => boolean): Promise<void> {
  const known = scriptLoads.get(id);
  if (known) return known;
  const p = new Promise<void>((resolve) => {
    if (ready()) return resolve();
    if (document.getElementById(id)) {
      // Added by something else and maybe still loading.
      const started = Date.now();
      const poll = setInterval(() => {
        if (ready() || Date.now() - started > EMBED_TIMEOUT_MS) {
          clearInterval(poll);
          resolve();
        }
      }, 150);
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.id = id;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptLoads.delete(id);
      s.remove();
      resolve();
    };
    document.body.appendChild(s);
  });
  scriptLoads.set(id, p);
  return p;
}

type FacebookSdk = { init?: (o: Record<string, unknown>) => void; XFBML?: { parse: (el?: Element, cb?: () => void) => void } };
type Twttr = {
  widgets?: { createTweet?: (id: string, el: HTMLElement, opts: Record<string, unknown>) => Promise<HTMLElement | undefined> };
};
type EmbedGlobals = { FB?: FacebookSdk; twttr?: Twttr };
const globals = () => window as unknown as EmbedGlobals;

let facebookReady: Promise<FacebookSdk | undefined> | null = null;

function loadFacebookSdk(): Promise<FacebookSdk | undefined> {
  if (!facebookReady) {
    if (!document.getElementById("fb-root")) {
      const root = document.createElement("div");
      root.id = "fb-root";
      document.body.prepend(root);
    }
    facebookReady = loadScript("https://connect.facebook.net/en_US/sdk.js", "facebook-jssdk", () => !!globals().FB?.XFBML).then(() => {
      const fb = globals().FB;
      if (!fb?.XFBML) {
        facebookReady = null;
        return undefined;
      }
      // Social plugins need no app id; xfbml stays off so only our boxes are parsed.
      fb.init?.({ version: "v23.0", xfbml: false });
      return fb;
    });
  }
  return facebookReady;
}

const isVideoLink = (e: EmbedMeta) =>
  e.kind ? e.kind === "video" : /\/videos\/|\/reel\/|\/watch|fb\.watch|\/share\/[vr]\//.test(e.originalUrl);

// The video's shape: the one the API read from Facebook's player when the
// article was saved (Facebook calls landscape videos reels too), else a guess
// from the link: /reel/ and /share/r/ tall, anything else wide (2026-12-16).
const facebookAspect = (e: EmbedMeta) =>
  typeof e.aspect === "number" && e.aspect >= 0.3 && e.aspect <= 3.5
    ? e.aspect
    : /\/reels?\/|\/share\/r\//.test(e.originalUrl) ? 9 / 16 : 16 / 9;
const isFacebookVertical = (e: EmbedMeta) => facebookAspect(e) < 1;

/**
 * The LinkedIn post a path names, typed the way LinkedIn's embed frame needs
 * it: "share:<id>" or "ugcPost:<id>", a bare number for an activity. A
 * /posts/<slug>-share-<id> link names a share; sending that number as an
 * activity makes LinkedIn answer "Page not found".
 */
function linkedinUrnFromPath(pathname: string): string | null {
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { /* keep as given */ }
  const m = path.match(/urn:li:(activity|share|ugcPost):(\d+)/) || path.match(/^\/posts\/[^/]*?(activity|share|ugcPost)-(\d+)/);
  return m ? (m[1] === "activity" ? m[2] : `${m[1]}:${m[2]}`) : null;
}
const isYoutubeShort = (e: EmbedMeta) => /\/shorts\//.test(e.originalUrl);

type Frame = {
  src: string;
  /**
   * For players drawn at a pixel width (Facebook's): the address for the
   * box's real width. A player asked for 360px inside a 310px box on a
   * phone is laid out at 360 and cut off on the right.
   */
  sized?: (width: number) => string;
  /** Width / height, for players whose shape is fixed (9:16 for vertical video). */
  aspect?: number;
  /** First height for frames that size to their content. */
  height?: number;
  maxWidth?: number;
};

/**
 * Each platform's official embed frame, or null when the link cannot be shown
 * here. X, Facebook and YouTube are drawn by their own components.
 */
function frameFor(e: EmbedMeta): Frame | null {
  const raw = e.embedId ?? "";
  const id = encodeURIComponent(raw);
  const numeric = /^\d+$/.test(raw);
  switch (e.platform) {
    // Instagram's own frame, not embed.js: embed.js runs on Facebook's module
    // loader and never starts when the Facebook SDK is already on the page,
    // so one Facebook post above an Instagram post used to break it. The
    // frame posts its real height (MEASURE), which FramedEmbed applies.
    case "instagram":
      return raw ? { src: `https://www.instagram.com/p/${id}/embed/captioned/`, height: 620, maxWidth: 540 } : null;
    // Facebook videos and reels: Facebook's own player frame at the video's
    // shape, without the SDK. The SDK draws one video and then ignores the
    // next box on the same page (seen on the live feed), while the player
    // frame always shows. The post's own words are already above it.
    case "facebook": {
      if (!e.originalUrl || !isVideoLink(e)) return null;
      const aspect = facebookAspect(e);
      const w = aspect < 1 ? 360 : 560;
      const sized = (width: number) =>
        `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(e.originalUrl)}&width=${width}&height=${Math.round(width / aspect)}&show_text=false`;
      return { src: sized(w), sized, aspect, maxWidth: w };
    }
    case "tiktok":
      if (!numeric) return null;
      // A photo post has no video player; TikTok's card embed shows it.
      if (/\/photo\//.test(e.originalUrl)) return { src: `https://www.tiktok.com/embed/v2/${id}`, height: 740, maxWidth: 340 };
      return { src: `https://www.tiktok.com/player/v1/${id}?description=1&music_info=1&rel=0`, aspect: 9 / 16, maxWidth: 340 };
    case "linkedin": {
      // The link itself says whether it names a share or an activity; posts
      // saved before that was kept carry a share's number as a bare id.
      const typed = linkedinUrnFromPath(pathOf(e.originalUrl)) ?? raw;
      const urn = /^(share|ugcPost):\d+$/.test(typed) ? typed : /^\d+$/.test(typed) ? `activity:${typed}` : null;
      // LinkedIn's frame never reports its height; a long post scrolls inside it.
      return urn ? { src: `https://www.linkedin.com/embed/feed/update/urn:li:${urn}`, height: 640, maxWidth: 550 } : null;
    }
    case "threads": {
      const path = pathOf(e.originalUrl).match(/^\/@[\w.]+\/post\/[\w-]+/)?.[0];
      if (path) return { src: `https://www.threads.net${path}/embed`, height: 560, maxWidth: 550 };
      return raw ? { src: `https://www.threads.net/t/${id}/embed`, height: 560, maxWidth: 550 } : null;
    }
    case "reddit": {
      const path = pathOf(e.originalUrl).match(/^\/(?:r|user|u)\/[\w-]+\/comments\/\w+(?:\/[^/?#]*)?/)?.[0];
      return path
        ? { src: `https://embed.reddit.com${path}/?embed=true&theme=${isDark() ? "dark" : "light"}&showmedia=true`, height: 520, maxWidth: 560 }
        : null;
    }
    case "pinterest":
      return numeric ? { src: `https://assets.pinterest.com/ext/embed.html?id=${id}`, height: 600, maxWidth: 345 } : null;
    default:
      return null;
  }
}

/**
 * The height a platform's frame asks for. Instagram and Threads send
 * {type:"MEASURE",details:{height}}, Reddit {type:"resize.embed",data:height};
 * some send a bare {height}. Anything else is ignored.
 */
function heightFromMessage(data: unknown): number | null {
  let d = data;
  if (typeof d === "string") {
    if (!d.startsWith("{")) return null;
    try {
      d = JSON.parse(d);
    } catch {
      return null;
    }
  }
  if (!d || typeof d !== "object") return null;
  const o = d as { type?: unknown; height?: unknown; data?: unknown; details?: { height?: unknown } };
  const candidates = [
    o.details?.height,
    o.height,
    o.type === "resize.embed" ? o.data : undefined,
    typeof o.data === "object" && o.data ? (o.data as { height?: unknown }).height : undefined,
  ];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isFinite(n) && n >= 80 && n <= 6000) return Math.ceil(n);
  }
  return null;
}

/** Wait until `find` returns an element, for up to `ms`. */
function waitFor<T>(find: () => T | null, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const hit = find();
      if (hit || Date.now() - started > ms) return resolve(hit);
      setTimeout(tick, 150);
    };
    tick();
  });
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
            className="absolute inset-0 h-full w-full object-contain"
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


type EmbedState = "loading" | "ready" | "refused";

/**
 * A fixed-shape frame: `aspect` (width / height) for players whose shape is
 * known, else `height` as a first guess that the frame may correct by
 * posting its real height. Falls back to a card when it never loads.
 */
function FramedEmbed({ embed, look, frame }: { embed: EmbedMeta; look: Look; frame: Frame }) {
  const [state, setState] = useState<EmbedState>("loading");
  const [height, setHeight] = useState(frame.height ?? 0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  // Pixel-width players get the box's own width, measured, and are drawn
  // again only when it changes by more than a little.
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const box = boxRef.current;
    if (!frame.sized || !box) return;
    const measure = () => {
      const w = Math.floor(box.clientWidth);
      if (w > 0) setWidth((prev) => (Math.abs(prev - w) > 24 ? w : prev));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [frame.sized]);
  const src = frame.sized ? (width ? frame.sized(width) : null) : frame.src;

  useEffect(() => {
    const t = setTimeout(() => setState((s) => (s === "loading" ? "refused" : s)), EMBED_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (frame.aspect) return;
    const onMessage = (e: MessageEvent) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const h = heightFromMessage(e.data);
      if (h) setHeight(h);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [frame.aspect]);

  if (state === "refused") return <Refused embed={embed} look={look} />;
  const size = frame.aspect ? { aspectRatio: String(frame.aspect) } : { height };
  return (
    <div ref={boxRef} className="relative mx-auto w-full overflow-hidden rounded-2xl border border-line bg-subtle" style={{ ...size, maxWidth: frame.maxWidth }}>
      {state === "loading" ? <Loading look={look} /> : null}
      {src ? <iframe
        key={src}
        ref={iframeRef}
        src={src}
        title={embed.title || `Post on ${look.name}`}
        onLoad={() => setState("ready")}
        loading="lazy"
        scrolling={frame.aspect ? "no" : undefined}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share"
        allowFullScreen
        className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      /> : null}
    </div>
  );
}

function YoutubeEmbed({ embed, look }: { embed: EmbedMeta; look: Look }) {
  const id = embed.embedId!;
  const short = isYoutubeShort(embed);
  const [playing, setPlaying] = useState(false);
  // Near the screen: show the real player (without autoplay); a tap still plays at once.
  const [nearRef, near] = useNearViewport<HTMLDivElement>();
  const [src, setSrc] = useState(embed.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  const [thumbFailed, setThumbFailed] = useState(false);
  const title = embed.title || "YouTube video";

  return (
    <div className={`not-prose mx-auto overflow-hidden rounded-2xl border border-line bg-surface shadow-sm ${short ? "max-w-[340px]" : ""}`}>
      <div ref={nearRef} className={`relative w-full bg-black ${short ? "aspect-[9/16]" : "aspect-video"}`}>
        {playing || near ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=${playing ? 1 : 0}&rel=0&modestbranding=1&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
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
                className={`absolute inset-0 h-full w-full ${short ? "object-contain" : "object-cover"}`}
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
          {embed.authorName ? <span className="font-semibold text-muted">{embed.authorName}</span> : short ? "Short" : "Video"} on YouTube
        </span>
        <span className="ml-auto">
          <OpenOriginal embed={embed} look={look} />
        </span>
      </div>
      {embed.description ? <p className="sr-only">{embed.description}</p> : null}
    </div>
  );
}

/**
 * Shared shell for the embeds a platform script draws and sizes itself
 * (X and Facebook): `mount` fills the box and resolves to whether
 * the post appeared. The box keeps a placeholder height only until then.
 */
function ScriptEmbed({
  embed,
  look,
  mount,
  minHeight,
}: {
  embed: EmbedMeta;
  look: Look;
  minHeight: number;
  mount: (box: HTMLDivElement, isCancelled: () => boolean) => Promise<boolean>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<EmbedState>("loading");

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      if (!cancelled) setState((s) => (s === "loading" ? "refused" : s));
    }, EMBED_TIMEOUT_MS);
    const box = ref.current;
    if (box) {
      mount(box, () => cancelled)
        .then((ok) => {
          if (!cancelled) setState((s) => (s === "refused" ? s : ok ? "ready" : "refused"));
        })
        .catch(() => {
          if (!cancelled) setState("refused");
        });
    }
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // The post's address is what the embed shows; `mount` is rebuilt each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embed.originalUrl, embed.embedId]);

  if (state === "refused") return <Refused embed={embed} look={look} />;
  return (
    <div className="relative w-full" style={state === "loading" ? { minHeight } : undefined}>
      {state === "loading" ? (
        <span className="absolute inset-0 rounded-2xl border border-line bg-subtle">
          <Loading look={look} />
        </span>
      ) : null}
      <div ref={ref} className={`flex w-full justify-center overflow-x-auto [&>*]:max-w-full [&_.twitter-tweet]:!my-0 ${state === "ready" ? "" : "opacity-0"}`} />
    </div>
  );
}

function mountTweet(embed: EmbedMeta) {
  return async (box: HTMLDivElement, isCancelled: () => boolean) => {
    await loadScript("https://platform.twitter.com/widgets.js", "twitter-widgets", () => !!globals().twttr?.widgets?.createTweet);
    const tw = globals().twttr;
    if (isCancelled() || !tw?.widgets?.createTweet) return false;
    box.innerHTML = "";
    // X's own width: up to 550px, centred, the height set by the widget.
    const el = await tw.widgets.createTweet(embed.embedId!, box, {
      theme: isDark() ? "dark" : "light",
      dnt: true,
      conversation: "none",
      align: "center",
      width: 550,
    });
    return !!el;
  };
}

function mountFacebook(embed: EmbedMeta) {
  return async (box: HTMLDivElement, isCancelled: () => boolean) => {
    const xfbml = (await loadFacebookSdk())?.XFBML;
    if (isCancelled() || !xfbml) return false;
    const video = isVideoLink(embed);
    // The plugin takes a pixel width and sets its own height from the post
    // (a reel comes out tall, a landscape video wide): nothing is cut.
    const room = Math.floor(box.parentElement?.clientWidth || box.clientWidth || 500);
    const most = video && isFacebookVertical(embed) ? 360 : 500;
    const width = Math.max(video ? 220 : 280, Math.min(most, room));
    const node = document.createElement("div");
    node.className = video ? "fb-video" : "fb-post";
    node.setAttribute("data-href", embed.originalUrl);
    node.setAttribute("data-width", String(width));
    node.setAttribute("data-show-text", "true");
    if (video) node.setAttribute("data-allowfullscreen", "true");
    box.innerHTML = "";
    box.appendChild(node);
    // parse's callback does not always fire for a second box on the page;
    // the frame appearing is the real signal, so only wait a moment on it.
    await Promise.race([
      new Promise<void>((resolve) => xfbml.parse(box, () => resolve())),
      new Promise<void>((resolve) => setTimeout(resolve, 2000)),
    ]);
    // The SDK sometimes skips a box when a second post on the page asks
    // (seen on the live feed: a later parse of the same box works at once),
    // so ask again while nothing has been drawn. A private or removed post
    // renders as an empty frame.
    const drawn = () => {
      const f = box.querySelector("iframe");
      return f && f.offsetHeight > 40 ? f : null;
    };
    let frame = await waitFor(drawn, 3000);
    for (let tries = 0; !frame && tries < 2 && !isCancelled(); tries++) {
      if (!box.querySelector("iframe")) xfbml.parse(box);
      frame = await waitFor(drawn, 3500);
    }
    if (frame) return true;
    if (isCancelled()) return false;
    // The SDK would not draw it: Facebook's plain post frame instead.
    const plain = document.createElement("iframe");
    plain.src = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(embed.originalUrl)}&width=${width}&show_text=true`;
    plain.width = String(width);
    plain.height = "600";
    plain.title = "Post on Facebook";
    plain.style.border = "0";
    plain.setAttribute("allow", "encrypted-media; picture-in-picture; web-share");
    box.innerHTML = "";
    box.appendChild(plain);
    return true;
  };
}

export function SocialEmbed({ embed }: { embed: EmbedMeta }) {
  const look = PLATFORMS[embed.platform] ?? FALLBACK_LOOK;
  const [open, setOpen] = useState(false);
  const [nearRef, near] = useNearViewport<HTMLElement>();
  useEffect(() => {
    if (near) setOpen(true);
  }, [near]);

  if (embed.platform === "youtube" && embed.embedId) {
    return (
      <figure className="not-prose my-9" data-embed-platform="youtube">
        <YoutubeEmbed embed={embed} look={look} />
      </figure>
    );
  }

  const frame = frameFor(embed);
  const scripted =
    embed.platform === "twitter"
      ? /^\d+$/.test(embed.embedId ?? "") ? mountTweet(embed) : null
      : embed.platform === "facebook"
        ? (embed.originalUrl && !isVideoLink(embed) ? mountFacebook(embed) : null)
        : null;
  const minHeight = embed.platform === "twitter" ? 220 : isVideoLink(embed) ? 420 : 480;
  const canOpen = !!scripted || (!!frame && !!embed.embedId);

  return (
    <figure ref={nearRef} className="not-prose my-9" data-embed-platform={embed.platform}>
      {!open || !canOpen ? (
        <PreviewCard embed={embed} look={look} onOpen={canOpen ? () => setOpen(true) : undefined} />
      ) : (
        <>
          {scripted ? (
            <ScriptEmbed embed={embed} look={look} mount={scripted} minHeight={minHeight} />
          ) : frame ? (
            <FramedEmbed embed={embed} look={look} frame={frame} />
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
