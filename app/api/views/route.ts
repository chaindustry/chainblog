import { apiBase, fixturesEnabled } from "@/lib/api";
import { SLUG_RE, proxyHeaders, sameOrigin } from "@/lib/proxy";

/** View counter proxy → POST /api/v2/blog/posts/:slug/view (throttled by the backend). */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  if (!sameOrigin(req)) return done;
  let slug = "";
  try {
    const body = (await req.json()) as { slug?: unknown };
    slug = typeof body.slug === "string" ? body.slug : "";
  } catch {
    return done;
  }
  const base = apiBase();
  if (!SLUG_RE.test(slug) || !base || fixturesEnabled) return done;
  try {
    await fetch(`${base}/posts/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      headers: proxyHeaders(req),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    /* counting views must never fail the reader */
  }
  return done;
}
