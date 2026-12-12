"use client";

import { useState } from "react";
import { CheckIcon, LinkIcon } from "./icons";

export function CopyLinkButton({ url, className = "" }: { url: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement("textarea");
      t.value = url;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={copy} className={className} aria-label={copied ? "Link copied" : "Copy link"} title="Copy link">
      {copied ? <CheckIcon size={17} /> : <LinkIcon size={17} />}
      <span aria-live="polite" className="sr-only">{copied ? "Link copied" : ""}</span>
    </button>
  );
}
