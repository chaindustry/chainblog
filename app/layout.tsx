import type { Metadata, Viewport } from "next";
import "./globals.css";
import { sans } from "./fonts";
import { Analytics } from "@/components/Analytics";
import Backdrop from "@/components/Backdrop";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { themeScript } from "@/components/ThemeToggle";
import { getSettings } from "@/lib/api";
import { organizationLd, websiteLd } from "@/lib/jsonld";
import { RSS_ALTERNATE } from "@/lib/metadata";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, TWITTER_HANDLE, ogImageUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings.siteTitle || SITE_NAME;
  const description = DEFAULT_DESCRIPTION;
  const other: Record<string, string> = {};
  if (settings.verification.bing) other["msvalidate.01"] = settings.verification.bing;
  const image = settings.defaultOgImage || ogImageUrl(settings.tagline || title);

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${title}: ${settings.tagline}`, template: `%s | ${title}` },
    description,
    applicationName: title,
    publisher: "Chaindustry",
    formatDetection: { telephone: false },
    // No canonical here: every page sets its own (a layout-level one would leak into 404s).
    alternates: { types: RSS_ALTERNATE },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type: "website",
      siteName: title,
      locale: "en_US",
      url: SITE_URL,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", site: TWITTER_HANDLE, creator: TWITTER_HANDLE, images: [image] },
    verification: {
      ...(settings.verification.google ? { google: settings.verification.google } : {}),
      ...(Object.keys(other).length ? { other } : {}),
    },
    manifest: "/manifest.webmanifest",
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Dark is the default theme (the Chaindustry look), whatever the OS prefers.
  themeColor: "#0a0118",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        {/* Sets the theme class before first paint: no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Backdrop />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} />
        <JsonLd data={[organizationLd(settings), websiteLd(settings)]} />
        <Analytics settings={settings} />
      </body>
    </html>
  );
}
