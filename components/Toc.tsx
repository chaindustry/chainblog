import type { Heading } from "@/lib/types";
import { ChevronDownIcon } from "./icons";
import { TocSpy } from "./TocSpy";

function TocList({ headings }: { headings: Heading[] }) {
  return (
    <ol className="space-y-1 text-[0.9rem] leading-snug">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
          <a
            href={`#${h.id}`}
            data-toc-id={h.id}
            className="block rounded-md border-l-2 border-transparent py-1.5 pl-3 pr-2 text-muted transition-colors hover:text-brand aria-[current=true]:border-brand aria-[current=true]:font-medium aria-[current=true]:text-ink"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Desktop sidebar version (the page makes its column sticky). */
export function TocDesktop({ headings }: { headings: Heading[] }) {
  if (headings.length < 2) return null;
  return (
    <nav aria-label="Table of contents" className="max-h-[calc(100vh-var(--header-h)-4rem)] overflow-y-auto pr-2">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft">On this page</p>
      <TocList headings={headings} />
      <TocSpy ids={headings.map((h) => h.id)} />
    </nav>
  );
}

/** Collapsible on mobile (no JavaScript needed). */
export function TocMobile({ headings }: { headings: Heading[] }) {
  if (headings.length < 2) return null;
  return (
    <details className="group not-prose my-8 rounded-2xl border border-line bg-subtle/70 xl:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[0.95rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <span>Table of contents</span>
        <ChevronDownIcon size={18} className="text-soft transition-transform group-open:rotate-180" />
      </summary>
      <nav aria-label="Table of contents" className="px-3 pb-4">
        <TocList headings={headings} />
      </nav>
    </details>
  );
}
