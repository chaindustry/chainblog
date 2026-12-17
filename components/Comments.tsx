import { formatDate } from "@/lib/format";
import type { CommentPublic } from "@/lib/types";
import { Avatar } from "./Avatar";
import { CommentForm } from "./CommentForm";
import { withAssetTags } from "./AssetTag";
import type { AssetMap } from "@/lib/assets";

function countAll(items: CommentPublic[]): number {
  return items.reduce((n, c) => n + 1 + countAll(c.replies ?? []), 0);
}

function CommentItem({ c, reply = false, assets }: { c: CommentPublic; reply?: boolean; assets: AssetMap }) {
  return (
    <li className={reply ? "mt-5" : "py-6"}>
      <article className="flex gap-3.5" id={`comment-${c.id}`}>
        <Avatar name={c.name} size={reply ? 32 : 40} />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold text-ink">{c.name}</span>
            <time dateTime={c.createdAt} className="text-sm text-soft">
              {formatDate(c.createdAt)}
            </time>
          </header>
          <p className="mt-1.5 whitespace-pre-line break-words leading-relaxed text-muted">{withAssetTags(c.body, assets) ?? c.body}</p>
          {c.replies?.length ? (
            <ul className="border-l-2 border-line pl-4">
              {c.replies.map((r) => (
                <CommentItem key={r.id} c={r} reply assets={assets} />
              ))}
            </ul>
          ) : null}
        </div>
      </article>
    </li>
  );
}

export function Comments({ slug, comments, enabled, assets = {} }: { slug: string; comments: CommentPublic[]; enabled: boolean; assets?: AssetMap }) {
  const total = countAll(comments);
  if (!enabled && !total) return null;
  return (
    <section id="comments" aria-labelledby="comments-heading" className="scroll-mt-24">
      <h2 id="comments-heading" className="text-2xl font-bold tracking-tight text-ink">
        {total ? `${total} ${total === 1 ? "comment" : "comments"}` : "Comments"}
      </h2>
      {total ? (
        <ul className="mt-2 divide-y divide-line">
          {comments.map((c) => (
            <CommentItem key={c.id} c={c} assets={assets} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted">No comments yet. Start the conversation.</p>
      )}
      {enabled ? (
        <div className="mt-8">
          <CommentForm slug={slug} />
        </div>
      ) : null}
    </section>
  );
}
