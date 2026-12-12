import type { FaqItem } from "@/lib/types";
import { ChevronDownIcon } from "./icons";

/** Accordion built on <details>: answers stay in the HTML for crawlers. */
export function FaqList({ faq }: { faq: FaqItem[] }) {
  if (!faq.length) return null;
  return (
    <section aria-labelledby="faq-heading" className="not-prose mt-14">
      <h2 id="faq-heading" className="text-[1.6rem] font-bold tracking-tight text-ink md:text-[1.85rem]">
        Frequently asked questions
      </h2>
      <div className="mt-5 divide-y divide-line rounded-2xl border border-line">
        {faq.map((f, i) => (
          <details key={i} className="group" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 text-[1.05rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <h3>{f.question}</h3>
              <ChevronDownIcon size={20} className="mt-0.5 shrink-0 text-soft transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-5 pb-5 text-[1.02rem] leading-relaxed text-muted">{f.answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
