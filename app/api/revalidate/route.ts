import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { json } from "@/lib/proxy";

/**
 * Called by the backend after publish / update / unpublish / taxonomy or
 * settings changes: POST { tags: string[], paths: string[] } with header
 * `x-revalidate-secret: REVALIDATE_SECRET`.
 */
function secretOk(given: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET || "";
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const TAG_RE = /^[a-z]+(:[a-z0-9-]{1,160})?$/i;

export async function POST(req: Request) {
  if (!secretOk(req.headers.get("x-revalidate-secret"))) return json({ ok: false, message: "Unauthorized" }, 401);

  let body: { tags?: unknown; paths?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    /* empty body: nothing to do */
  }
  const tags = (Array.isArray(body.tags) ? body.tags : []).filter((t): t is string => typeof t === "string" && TAG_RE.test(t)).slice(0, 100);
  const paths = (Array.isArray(body.paths) ? body.paths : [])
    .filter((p): p is string => typeof p === "string" && p.startsWith("/") && !p.startsWith("//") && p.length <= 300)
    .slice(0, 100);

  for (const t of tags) revalidateTag(t);
  for (const p of paths) revalidatePath(p);
  // Listing pages and feeds depend on posts in general.
  if (tags.some((t) => t.startsWith("post:")) && !tags.includes("posts")) revalidateTag("posts");

  return json({ ok: true, revalidated: { tags, paths }, now: Date.now() });
}

export function GET() {
  return json({ ok: false, message: "Use POST" }, 405);
}
