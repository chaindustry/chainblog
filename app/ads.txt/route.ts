import { getSettings } from "@/lib/api";

export const revalidate = 300;

/** ads.txt from settings: only lists AdSense when it is enabled with a publisher id. */
export async function GET() {
  const { adsense } = await getSettings();
  const pub = adsense.enabled ? adsense.clientId.replace(/^ca-/, "") : "";
  const body = /^pub-\d{10,20}$/.test(pub)
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : "# No advertising partners are configured.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
