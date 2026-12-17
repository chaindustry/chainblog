import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Element, domToReact, htmlToDOM, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import { isOptimizable } from "@/lib/images";
import { SITE_URL } from "@/lib/site";
import type { EmbedMeta, LinkEmbedMeta } from "@/lib/types";
import { AdSlot } from "./AdSlot";
import { EmbedLink, SocialEmbed } from "./SocialEmbed";
import { WebsiteEmbed } from "./WebsiteEmbed";
import { withAssetTags } from "./AssetTag";
import type { AssetMap } from "@/lib/assets";

/**
 * Renders a post's sanitized `contentHtml` on the server:
 * - `<figure data-embed="social" data-url>` → <SocialEmbed> with the resolved metadata
 * - `<figure data-embed="link" data-url>` → <WebsiteEmbed>: the live page, a preview card or a Chaindustry card
 * - images → next/image when the size is known and the host is allowed, else lazy <img>
 * - tables → wrapped for horizontal scrolling on small screens
 * - internal links → next/link; heading ids are kept for the table of contents
 * - "$SYMBOL" asset tags in text (not inside links or code) → the asset's coin + symbol
 * - optional in-article ad after the third paragraph
 */

const insideLinkOrCode = (node: DOMNode): boolean => {
  for (let p = node.parent as Element | null; p; p = p.parent as Element | null) {
    if (p instanceof Element && (p.name === "a" || p.name === "code" || p.name === "pre")) return true;
  }
  return false;
};

const normalise = (u: string) => u.trim().replace(/\/+$/, "").replace(/^http:\/\//, "https://").replace("://www.", "://");

function findEmbed(embeds: EmbedMeta[], url: string): EmbedMeta | undefined {
  const n = normalise(url);
  return embeds.find((e) => normalise(e.url) === n || normalise(e.originalUrl) === n);
}

function internalPath(href: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (href.startsWith(SITE_URL)) return href.slice(SITE_URL.length) || "/";
  return null;
}

export function PostContent({
  html,
  embeds,
  linkEmbeds = [],
  ad,
  assets = {},
}: {
  html: string;
  assets?: AssetMap;
  embeds: EmbedMeta[];
  linkEmbeds?: LinkEmbedMeta[];
  ad?: { clientId: string; slot: string };
}) {
  const options: HTMLReactParserOptions = {
    replace(node) {
      if (node.type === "text") {
        const data = (node as unknown as { data: string }).data;
        if (!data.includes("$") || insideLinkOrCode(node)) return undefined;
        const tagged = withAssetTags(data, assets);
        return tagged ? <>{tagged}</> : undefined;
      }
      if (!(node instanceof Element)) return undefined;
      const { name, attribs } = node;

      if (name === "figure" && attribs["data-embed"] === "social") {
        const url = attribs["data-url"] || "";
        const meta = url ? findEmbed(embeds, url) : undefined;
        if (meta) return <SocialEmbed embed={meta} />;
        return url ? <EmbedLink url={url} /> : <Fragment />;
      }

      if (name === "figure" && attribs["data-embed"] === "link") {
        const url = attribs["data-url"] || "";
        if (!url) return <Fragment />;
        const meta = linkEmbeds.find((e) => normalise(e.url) === normalise(url));
        return <WebsiteEmbed url={url} meta={meta} />;
      }

      if (name === "img") {
        const src = attribs.src;
        if (!src) return <Fragment />;
        const width = Number(attribs.width);
        const height = Number(attribs.height);
        const alt = attribs.alt ?? "";
        if (width > 0 && height > 0 && isOptimizable(src)) {
          return (
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              title={attribs.title}
              sizes="(min-width: 768px) 680px, 100vw"
              className="h-auto w-full"
            />
          );
        }
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            title={attribs.title}
            width={width || undefined}
            height={height || undefined}
            loading="lazy"
            decoding="async"
            className="h-auto max-w-full"
          />
        );
      }

      if (name === "table") {
        return (
          <div className="table-wrap" role="region" aria-label="Table" tabIndex={0}>
            <table>{domToReact(node.children as DOMNode[], options)}</table>
          </div>
        );
      }

      if (name === "a" && attribs.href) {
        const path = internalPath(attribs.href);
        if (path) {
          return (
            <Link href={path} title={attribs.title}>
              {domToReact(node.children as DOMNode[], options)}
            </Link>
          );
        }
        const rel = new Set((attribs.rel || "").split(/\s+/).filter(Boolean));
        rel.add("noopener");
        rel.add("noreferrer");
        return (
          <a href={attribs.href} title={attribs.title} target="_blank" rel={[...rel].join(" ")}>
            {domToReact(node.children as DOMNode[], options)}
          </a>
        );
      }

      return undefined;
    },
  };

  const nodes = htmlToDOM(html || "") as DOMNode[];
  const out: ReactNode[] = [];
  let paragraphs = 0;
  let adPlaced = false;

  nodes.forEach((node, i) => {
    out.push(<Fragment key={i}>{domToReact([node], options)}</Fragment>);
    if (node instanceof Element && node.name === "p") paragraphs += 1;
    if (ad && !adPlaced && paragraphs === 3) {
      adPlaced = true;
      out.push(<AdSlot key="ad-in-article" clientId={ad.clientId} slot={ad.slot} />);
    }
  });

  return <>{out}</>;
}
