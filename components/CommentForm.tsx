"use client";

import { useState, type FormEvent } from "react";
import { CheckIcon, SpinnerIcon } from "./icons";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done"; approved: boolean } | { kind: "error"; message: string };

export function CommentForm({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name: data.name, email: data.email, body: data.body, website: data.website }),
      });
      const json = (await res.json().catch(() => ({}))) as { status?: string; message?: string };
      if (!res.ok) {
        setState({ kind: "error", message: json.message || "Your comment could not be sent. Please try again in a minute." });
        return;
      }
      form.reset();
      setState({ kind: "done", approved: json.status === "approved" });
    } catch {
      setState({ kind: "error", message: "Network problem. Please check your connection and try again." });
    }
  }

  if (state.kind === "done") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border border-line bg-subtle/70 p-5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white dark:text-primary-100">
          <CheckIcon size={15} />
        </span>
        <div>
          <p className="font-semibold text-ink">{state.approved ? "Thanks, your comment is live." : "Thanks! Your comment is awaiting moderation."}</p>
          <p className="mt-1 text-sm text-muted">
            {state.approved ? "Refresh the page to see it." : "An editor will review it shortly. Approved comments appear here."}
          </p>
          <button type="button" onClick={() => setState({ kind: "idle" })} className="mt-3 text-sm font-semibold text-brand hover:underline">
            Write another comment
          </button>
        </div>
      </div>
    );
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-soft focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-line p-5 sm:p-7" noValidate={false}>
      <h3 className="text-lg font-bold text-ink">Leave a comment</h3>
      <p className="mt-1 text-sm text-soft">Your email is never shown. Comments are moderated before they appear.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="text-sm font-medium text-ink">
            Name <span className="text-accent" aria-hidden="true">*</span>
          </label>
          <input id="c-name" name="name" required minLength={2} maxLength={60} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="c-email" className="text-sm font-medium text-ink">
            Email <span className="font-normal text-soft">(optional)</span>
          </label>
          <input id="c-email" name="email" type="email" maxLength={200} autoComplete="email" className={field} />
        </div>
      </div>
      {/* Honeypot: hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="mt-4">
        <label htmlFor="c-body" className="text-sm font-medium text-ink">
          Comment <span className="text-accent" aria-hidden="true">*</span>
        </label>
        <textarea id="c-body" name="body" required minLength={3} maxLength={2000} rows={5} className={`${field} resize-y`} />
      </div>
      {state.kind === "error" ? (
        <p role="alert" className="mt-3 text-sm font-medium text-secondary-60 dark:text-secondary-30">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={state.kind === "sending"} className="btn-primary mt-5 h-11 px-6 disabled:opacity-60">
        {state.kind === "sending" ? (
          <>
            <SpinnerIcon size={16} /> Sending…
          </>
        ) : (
          "Post comment"
        )}
      </button>
    </form>
  );
}
