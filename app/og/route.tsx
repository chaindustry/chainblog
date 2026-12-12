import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

/**
 * 1200×630 share card for pages without their own picture:
 * /og?title=…&kicker=…  (used by lib/site.ts ogImageUrl).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const title = (searchParams.get("title") || "Chaindustry Blog").slice(0, 140);
  const kicker = (searchParams.get("kicker") || "Chaindustry Blog").slice(0, 40);
  const size = title.length > 90 ? 52 : title.length > 60 ? 60 : 70;

  const tile = (left: number, color: string) => (
    <div
      style={{
        position: "absolute",
        left,
        top: 0,
        width: 46,
        height: 46,
        borderRadius: 12,
        background: color,
        transform: "rotate(45deg)",
      }}
    />
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0a0118 0%, #2b0566 55%, #691128 100%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ position: "relative", display: "flex", width: 110, height: 50 }}>
            {tile(0, "#E6E6E6")}
            {tile(22, "#5b3aa8")}
            {tile(48, "#E25F81")}
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>Chaindustry</div>
          <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.6)" }}>Blog</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontSize: 24,
              textTransform: "uppercase",
              letterSpacing: 4,
              color: "#f881a0",
              fontWeight: 700,
            }}
          >
            {kicker}
          </div>
          <div style={{ display: "flex", fontSize: size, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5, maxWidth: 1040 }}>{title}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.65)" }}>blog.chaindustry.io</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
