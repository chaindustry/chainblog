import type { BlogSettings } from "@/lib/types";
import { LogoMark } from "./Logo";
import { ArrowUpRightIcon } from "./icons";

/** "Join Chaindustry" call to action, text from settings. */
export function CtaBox({ cta, compact = false }: { cta: BlogSettings["cta"]; compact?: boolean }) {
  if (!cta.title || !cta.buttonUrl) return null;
  return (
    <section
      aria-label={cta.title}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-90 via-primary-80 to-primary-70 text-white ${compact ? "p-6" : "p-7 sm:p-10"}`}
    >
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-secondary-50/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-primary-40/40 blur-3xl" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <LogoMark className="mb-4 h-7 w-auto" />
          <h2 className={`font-bold leading-tight tracking-tight ${compact ? "text-xl" : "text-2xl sm:text-[1.75rem]"}`}>{cta.title}</h2>
          {cta.body ? <p className="mt-2 leading-relaxed text-white/80">{cta.body}</p> : null}
        </div>
        <a
          href={cta.buttonUrl}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-6 font-semibold text-primary-90 transition-colors hover:bg-primary-0 sm:self-center"
        >
          {cta.buttonLabel || "Get started"} <ArrowUpRightIcon size={17} />
        </a>
      </div>
    </section>
  );
}
