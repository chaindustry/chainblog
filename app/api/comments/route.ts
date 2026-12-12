import { apiBase, fixturesEnabled } from "@/lib/api";
import { SLUG_RE, json, proxyHeaders, sameOrigin } from "@/lib/proxy";

/**
 * Comment proxy: the browser posts here, never to the API host. Forwards to
 * POST /api/v2/blog/posts/:slug/comments with X-Blog-Proxy-Key and the
 * visitor IP; the backend applies the honeypot, limits and moderation.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ message: "Forbidden" }, 403);

  let input: Record<string, unknown>;
  try {
    input = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ message: "Invalid request" }, 400);
  }
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const slug = str(input.slug, 160);
  const name = str(input.name, 60);
  const email = str(input.email, 200);
  const body = str(input.body, 2000);
  const website = str(input.website, 200);

  if (!SLUG_RE.test(slug)) return json({ message: "Unknown article" }, 400);
  if (name.length < 2) return json({ message: "Please enter your name (at least 2 characters)." }, 422);
  if (body.length < 3) return json({ message: "Your comment is too short." }, 422);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ message: "That email address does not look right." }, 422);

  if (fixturesEnabled) return json({ status: "pending" }, 201);

  const base = apiBase();
  if (!base) return json({ message: "Comments are not available right now." }, 503);

  try {
    const res = await fetch(`${base}/posts/${encodeURIComponent(slug)}/comments`, {
      method: "POST",
      headers: proxyHeaders(req),
      body: JSON.stringify({ name, email: email || undefined, body, website }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string };
    if (res.status === 429) return json({ message: data.message || "You are commenting too fast. Please wait a few minutes." }, 429);
    if (!res.ok) return json({ message: data.message || "Your comment could not be posted." }, res.status >= 500 ? 502 : res.status);
    return json({ status: data.status === "approved" ? "approved" : "pending" }, 201);
  } catch {
    return json({ message: "Comments are not available right now." }, 502);
  }
}
