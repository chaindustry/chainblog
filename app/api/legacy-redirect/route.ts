import { NextResponse, type NextRequest } from "next/server";
import { resolveLegacy } from "@/lib/api";
import { absoluteUrl } from "@/lib/site";

/**
 * Old Strapi-era links: /posts/<old-slug>?pid=N. middleware.ts rewrites them
 * here; we ask the backend where the post lives now and answer with a 301.
 */
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path") || "/";
  const pid = req.nextUrl.searchParams.get("pid") || undefined;
  const safePath = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  const hit = await resolveLegacy(safePath, pid);
  const target = hit?.to ?? safePath;
  return NextResponse.redirect(absoluteUrl(target), 301);
}
