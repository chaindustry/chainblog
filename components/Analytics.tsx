import Script from "next/script";
import type { BlogSettings } from "@/lib/types";

const GTM_RE = /^GTM-[A-Z0-9]{4,12}$/;
const GA4_RE = /^G-[A-Z0-9]{4,15}$/;
const ADS_RE = /^ca-pub-\d{10,20}$/;

/**
 * Third-party scripts, all driven by settings (empty by default):
 * GTM and GA4 after hydration (set GA4 here only if it is not already a tag
 * inside GTM, or visits count twice), AdSense only when enabled, lazily.
 * IDs are validated so a bad setting can never inject script.
 */
export function Analytics({ settings }: { settings: BlogSettings }) {
  const gtm = settings.analytics.gtmId?.trim();
  const ga4 = settings.analytics.ga4Id?.trim();
  const ads = settings.adsense.enabled ? settings.adsense.clientId.trim() : "";

  return (
    <>
      {gtm && GTM_RE.test(gtm) ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      ) : null}
      {ga4 && GA4_RE.test(ga4) ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`}
          </Script>
        </>
      ) : null}
      {ads && ADS_RE.test(ads) ? (
        <Script
          id="adsbygoogle"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads}`}
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
      ) : null}
    </>
  );
}
