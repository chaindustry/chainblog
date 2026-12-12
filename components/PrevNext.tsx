import Link from "next/link";
import { postPath } from "@/lib/site";
import type { PostLink } from "@/lib/types";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

export function PrevNext({ prev, next }: { prev?: PostLink; next?: PostLink }) {
  if (!prev && !next) return null;
  const cls = "group flex flex-col gap-1.5 rounded-2xl border border-line p-5 transition-colors hover:border-brand/40 hover:bg-subtle/60";
  return (
    <nav aria-label="More articles" className="grid gap-4 sm:grid-cols-2">
      {prev ? (
        <Link href={postPath(prev.slug)} rel="prev" className={cls}>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-soft">
            <ArrowLeftIcon size={14} /> Previous
          </span>
          <span className="font-semibold leading-snug text-ink group-hover:text-brand">{prev.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next ? (
        <Link href={postPath(next.slug)} rel="next" className={`${cls} sm:text-right`}>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-soft sm:justify-end">
            Next <ArrowRightIcon size={14} />
          </span>
          <span className="font-semibold leading-snug text-ink group-hover:text-brand">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
