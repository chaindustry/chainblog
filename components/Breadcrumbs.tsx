import Link from "next/link";
import type { Crumb } from "@/lib/jsonld";
import { ChevronRightIcon } from "./icons";

/** Visible breadcrumbs. The matching BreadcrumbList JSON-LD is rendered by the page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-soft">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.path} className="flex min-w-0 items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="line-clamp-1 text-muted">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.path} className="rounded hover:text-brand">
                    {c.name}
                  </Link>
                  <ChevronRightIcon size={14} className="shrink-0 opacity-60" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
