import Link from "next/link";
import { formatDate } from "@/lib/format";
import { authorPath } from "@/lib/site";
import type { AuthorRef } from "@/lib/types";
import { Avatar } from "./Avatar";

export function PostMeta({
  author,
  publishedAt,
  readingMinutes,
  withAvatar = true,
  className = "",
}: {
  author?: AuthorRef;
  publishedAt: string;
  readingMinutes: number;
  withAvatar?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-soft ${className}`}>
      {author ? (
        <Link href={authorPath(author.slug)} className="relative z-10 flex items-center gap-2 font-medium text-muted hover:text-brand">
          {withAvatar ? <Avatar name={author.name} src={author.avatar} size={24} /> : null}
          {author.name}
        </Link>
      ) : null}
      {author ? <span aria-hidden="true">·</span> : null}
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{Math.max(1, readingMinutes)} min read</span>
    </div>
  );
}
