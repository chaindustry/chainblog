/**
 * IndexNow key file. next.config.ts rewrites /<key>.txt here; the key is
 * served only when it equals INDEXNOW_KEY, everything else is a 404.
 */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const expected = process.env.INDEXNOW_KEY?.trim();
  if (!expected || key !== expected) {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return new Response(expected, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
