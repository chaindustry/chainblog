"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container max-w-[800px] py-20">
      <h1 className="text-[2rem] font-bold tracking-tight text-ink">This page is taking a break</h1>
      <p className="mt-3 text-lg text-muted">We could not load it just now. Please try again in a moment.</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-ghost">
          Homepage
        </Link>
      </div>
    </div>
  );
}
