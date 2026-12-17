import { Fragment, type ReactNode } from "react";
import { ASSET_TAG, type AssetInfo, type AssetMap } from "@/lib/assets";

/**
 * An asset's coin, the same as the Chaindustry app's wallet: Chaindustry's
 * own assets are a white mark on the asset's gradient, other currencies
 * their country's flag, other coins their CoinGecko logo.
 */
const GRADIENT: Record<string, string> = {
  CDSP: "linear-gradient(135deg,#7c3aed,#a855f7)",
  CDSC: "linear-gradient(135deg,#e11d48,#ec4899)",
  USDT: "linear-gradient(135deg,#14b8a6,#34d399)",
  NGN: "linear-gradient(135deg,#16a34a,#84cc16)",
};

function Mark({ symbol }: { symbol: string }) {
  if (symbol === "USDT") {
    return (
      <>
        <rect x="3.5" y="3.5" width="13" height="2.8" rx="1.4" fill="white" />
        <rect x="8.25" y="6.3" width="3.5" height="10.2" rx="1.75" fill="white" />
        <rect x="5" y="10" width="10" height="1.8" rx="0.9" fill="white" fillOpacity="0.6" />
      </>
    );
  }
  if (symbol === "NGN") {
    return (
      <>
        <path d="M4.5 15V5L15.5 15V5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="3.5" y1="9" x2="16.5" y2="9" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="3.5" y1="11.5" x2="16.5" y2="11.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="10" cy="10" r="8" stroke="white" strokeWidth="1.6" fillOpacity="0" />
      <circle cx="10" cy="10" r="4.5" fill="white" fillOpacity="0.9" />
      <circle cx="10" cy="10" r="2" fill="white" fillOpacity="0.3" />
    </>
  );
}

export function AssetCoin({ asset, size = 18 }: { asset: AssetInfo; size?: number }) {
  const box = { width: size, height: size };
  if (asset.kind === "house" && GRADIENT[asset.symbol]) {
    return (
      <span role="img" aria-label={asset.name} style={{ ...box, background: GRADIENT[asset.symbol] }} className="inline-flex shrink-0 items-center justify-center rounded-full align-middle">
        <svg viewBox="0 0 20 20" fill="none" width={size * 0.7} height={size * 0.7} aria-hidden>
          <Mark symbol={asset.symbol} />
        </svg>
      </span>
    );
  }
  const src = asset.kind === "fiat" && asset.country ? `https://flagcdn.com/w80/${asset.country}.png` : asset.image;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} loading="lazy" style={box} className="inline-block shrink-0 rounded-full object-cover align-middle" />;
  }
  return (
    <span style={{ ...box, fontSize: size * 0.34 }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-400 to-slate-600 align-middle font-bold text-white">
      {asset.symbol.slice(0, 3)}
    </span>
  );
}

/** One known asset tag: coin + symbol. */
export function AssetTag({ asset }: { asset: AssetInfo }) {
  return (
    <span className="inline-flex items-baseline gap-[3px] whitespace-nowrap font-semibold text-ink" title={asset.name}>
      <span className="self-center"><AssetCoin asset={asset} size={17} /></span>
      {asset.symbol}
    </span>
  );
}

/** Text with each known "$SYMBOL" drawn as its tag; null when there is none. */
export function withAssetTags(text: string, assets: AssetMap): ReactNode[] | null {
  if (!text.includes("$")) return null;
  const out: ReactNode[] = [];
  let last = 0;
  let found = false;
  for (const m of text.matchAll(ASSET_TAG)) {
    const asset = assets[m[1].toUpperCase()];
    if (!asset) continue;
    found = true;
    const at = m.index ?? 0;
    if (at > last) out.push(<Fragment key={`t${last}`}>{text.slice(last, at)}</Fragment>);
    out.push(<AssetTag key={`a${at}`} asset={asset} />);
    last = at + m[0].length;
  }
  if (!found) return null;
  if (last < text.length) out.push(<Fragment key={`t${last}`}>{text.slice(last)}</Fragment>);
  return out;
}
