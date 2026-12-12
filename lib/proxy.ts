import "server-only";

/** Visitor IP as nginx passes it (first x-forwarded-for hop, else x-real-ip). */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "";
}

export function proxyHeaders(req: Request): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Blog-Proxy-Key": process.env.BLOG_PROXY_KEY || "",
    "X-Blog-Client-IP": clientIp(req),
  };
  const ua = req.headers.get("user-agent");
  if (ua) h["User-Agent"] = ua.slice(0, 300);
  return h;
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export const SLUG_RE = /^[a-z0-9-]{1,160}$/i;

/** Rejects cross-site form posts: browsers always send Origin on POST fetches. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
