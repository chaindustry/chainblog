"use client";

import { useEffect, useRef } from "react";

/**
 * One AdSense unit. Rendered only when settings enable AdSense and give a
 * slot id; the loader script itself is added by <Analytics> with lazyOnload.
 * Space is reserved up front so the ad never shifts the text.
 */
export function AdSlot({ clientId, slot, variant = "in-article" }: { clientId: string; slot: string; variant?: "in-article" | "sidebar" }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* blocked by the reader: fine */
    }
  }, []);

  const inArticle = variant === "in-article";
  return (
    <aside aria-label="Advertisement" className={`not-prose ${inArticle ? "my-10" : ""}`}>
      <p className="mb-1.5 text-center text-[0.7rem] uppercase tracking-[0.18em] text-soft">Advertisement</p>
      <div className={`overflow-hidden rounded-xl bg-subtle ${inArticle ? "min-h-[280px]" : "min-h-[600px]"}`}>
        <ins
          className="adsbygoogle block"
          style={{ display: "block", textAlign: "center" }}
          data-ad-client={clientId}
          data-ad-slot={slot}
          {...(inArticle ? { "data-ad-layout": "in-article", "data-ad-format": "fluid" } : { "data-ad-format": "auto", "data-full-width-responsive": "true" })}
        />
      </div>
    </aside>
  );
}
