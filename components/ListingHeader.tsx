import type { Crumb } from "@/lib/jsonld";
import { Breadcrumbs } from "./Breadcrumbs";

export function ListingHeader({
  crumbs,
  kicker,
  title,
  description,
  children,
}: {
  crumbs: Crumb[];
  kicker?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line/70 bg-gradient-to-b from-brand-tint/60 to-bg dark:to-transparent">
      <div className="container pb-10 pt-8 md:pb-14 md:pt-10">
        <Breadcrumbs items={crumbs} />
        {kicker ? <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-brand">{kicker}</p> : null}
        <h1 className={`${kicker ? "mt-2" : "mt-6"} max-w-4xl text-balance text-[2rem] font-bold leading-[1.12] tracking-tight text-ink md:text-[2.75rem]`}>
          {title}
        </h1>
        {description ? <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted">{description}</p> : null}
        {children}
      </div>
    </section>
  );
}
