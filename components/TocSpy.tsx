"use client";

import { useEffect } from "react";

/** Marks the table-of-contents link for the section being read (aria-current). */
export function TocSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const targets = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length) return;
    const set = (id: string) => {
      document.querySelectorAll<HTMLElement>("[data-toc-id]").forEach((a) => {
        a.setAttribute("aria-current", a.dataset.tocId === id ? "true" : "false");
      });
    };
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) set(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );
    targets.forEach((t) => obs.observe(t));
    return () => obs.disconnect();
  }, [ids]);
  return null;
}
