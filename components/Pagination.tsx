import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

/** Crawlable numbered pagination (plain links, no JS). */
export function Pagination({ page, pages, href, className = "mt-12" }: { page: number; pages: number; href: (n: number) => string; className?: string }) {
  if (pages <= 1) return null;
  const nums = new Set<number>([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const list = [...nums].sort((a, b) => a - b);
  const cls = "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors";
  return (
    <nav aria-label="Pagination" className={`${className} flex flex-wrap items-center justify-center gap-1.5`}>
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={`${cls} gap-1.5 text-muted hover:bg-subtle hover:text-ink`}>
          <ArrowLeftIcon size={16} /> <span className="hidden sm:inline">Newer</span>
        </Link>
      ) : null}
      {list.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - list[i - 1]! > 1 ? <span className="px-1 text-soft">…</span> : null}
          {n === page ? (
            <span aria-current="page" className={`${cls} bg-brand text-white dark:text-primary-100`}>
              {n}
            </span>
          ) : (
            <Link href={href(n)} className={`${cls} text-muted hover:bg-subtle hover:text-ink`}>
              {n}
            </Link>
          )}
        </span>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} rel="next" className={`${cls} gap-1.5 text-muted hover:bg-subtle hover:text-ink`}>
          <span className="hidden sm:inline">Older</span> <ArrowRightIcon size={16} />
        </Link>
      ) : null}
    </nav>
  );
}
