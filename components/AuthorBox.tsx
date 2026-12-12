import Link from "next/link";
import { authorPath } from "@/lib/site";
import type { AuthorPublic } from "@/lib/types";
import { Avatar } from "./Avatar";
import { GlobeIcon, LinkedInIcon, XIcon } from "./icons";

export function AuthorLinks({ author }: { author: AuthorPublic }) {
  const items = [
    author.links?.x && { href: author.links.x, label: `${author.name} on X`, Icon: XIcon },
    author.links?.linkedin && { href: author.links.linkedin, label: `${author.name} on LinkedIn`, Icon: LinkedInIcon },
    author.links?.website && { href: author.links.website, label: `${author.name}'s website`, Icon: GlobeIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof XIcon }[];
  if (!items.length) return null;
  return (
    <ul className="flex gap-1.5">
      {items.map(({ href, label, Icon }) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer me" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full text-soft transition-colors hover:bg-subtle hover:text-brand">
            <Icon size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function AuthorBox({ author }: { author: AuthorPublic }) {
  return (
    <section aria-label="About the author" className="flex flex-col gap-5 rounded-3xl border border-line bg-subtle/60 p-6 sm:flex-row sm:p-7">
      <Avatar name={author.name} src={author.avatar} size={72} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-soft">Written by</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold text-ink">
            <Link href={authorPath(author.slug)} className="hover:text-brand">
              {author.name}
            </Link>
            {author.title ? <span className="ml-2 text-sm font-medium text-soft">{author.title}</span> : null}
          </p>
          <AuthorLinks author={author} />
        </div>
        {author.bio ? <p className="mt-2 leading-relaxed text-muted">{author.bio}</p> : null}
        <Link href={authorPath(author.slug)} className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
          More from {author.name.split(" ")[0]} →
        </Link>
      </div>
    </section>
  );
}
