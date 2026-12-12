import { NextResponse, type NextRequest } from "next/server";

/**
 * URL hygiene, all permanent (301):
 * 1. www.blog.chaindustry.io → blog.chaindustry.io
 * 2. trailing slashes are stripped (/posts/foo/ → /posts/foo)
 * 3. legacy /posts/<old-slug>?pid=N → resolved by the backend → clean path
 *    (rewritten to /api/legacy-redirect, which answers with the 301)
 */
export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const rawHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").split(",")[0]!.trim().toLowerCase();
  let path = url.pathname;
  const stripped = path.length > 1 ? path.replace(/\/+$/, "") || "/" : path;

  if (rawHost.startsWith("www.")) {
    const target = new URL(`https://${rawHost.slice(4)}${stripped.replace(/\/page\/1$/, "") || "/"}${url.search}`);
    return NextResponse.redirect(target, 301);
  }

  // `/.../page/1` is the listing itself.
  const canonicalPath = stripped.replace(/\/page\/1$/, "") || "/";
  if (canonicalPath !== path) {
    // A plain URL: NextURL would put the trailing slash back when formatting.
    return NextResponse.redirect(new URL(`${canonicalPath}${url.search}`, req.url), 301);
  }
  path = canonicalPath;

  if (path.startsWith("/posts/") && url.searchParams.has("pid")) {
    const target = url.clone();
    target.pathname = "/api/legacy-redirect";
    target.search = "";
    target.searchParams.set("path", path);
    target.searchParams.set("pid", url.searchParams.get("pid") || "");
    return NextResponse.rewrite(target);
  }

  return NextResponse.next();
}

export const config = {
  // Skip static assets and image optimisation.
  matcher: ["/((?!_next/static|_next/image|fixtures/|brand/|favicon.ico|icon.png|apple-icon.png).*)"],
};
