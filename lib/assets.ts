/**
 * "$SYMBOL" asset tags ($CDSC, $BTC, $EUR) in articles and comments, drawn
 * with the asset's coin. What a symbol stands for comes from the platform's
 * public catalog, GET /api/v2/assets/lookup (Chaindustry assets, world
 * currencies, CoinGecko coins). Server-only; a failed lookup leaves the
 * tags as plain text.
 */

export interface AssetInfo {
  symbol: string;
  name: string;
  kind: "house" | "fiat" | "crypto";
  image?: string | null;
  country?: string;
}

export type AssetMap = Record<string, AssetInfo>;

/** $SYMBOL at the start of a word, with at least one letter (never "$100" or "US$5"). */
export const ASSET_TAG = /(?<![A-Za-z0-9_@.$])\$((?=[0-9]*[A-Za-z])[A-Za-z0-9]{2,12})(?![A-Za-z0-9_])/g;

export function assetSymbolsIn(...texts: (string | null | undefined)[]): string[] {
  const out = new Set<string>();
  for (const t of texts) {
    if (!t || !t.includes("$")) continue;
    for (const m of t.matchAll(ASSET_TAG)) out.add(m[1].toUpperCase());
  }
  return [...out].slice(0, 60);
}

const API_BASE = (process.env.BLOG_API_URL || "").replace(/\/+$/, "");

export async function getAssets(symbols: string[]): Promise<AssetMap> {
  if (!symbols.length || !API_BASE) return {};
  try {
    const res = await fetch(`${API_BASE}/api/v2/assets/lookup?symbols=${encodeURIComponent(symbols.join(","))}`, {
      next: { revalidate: 3600, tags: ["assets"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return {};
    return ((await res.json())?.data?.assets ?? {}) as AssetMap;
  } catch {
    return {};
  }
}
