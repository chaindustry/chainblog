import Link from "next/link";
import { getCategories } from "@/lib/api";
import { APP_URL, MAIN_SITE_URL, categoryPath } from "@/lib/site";
import type { BlogSettings } from "@/lib/types";
import { Logo } from "./Logo";
import { DiscordIcon, FacebookIcon, InstagramIcon, LinkedInIcon, TelegramIcon, TikTokIcon, XIcon, YouTubeIcon } from "./icons";

const SOCIAL = [
  { key: "x", label: "X (Twitter)", Icon: XIcon },
  { key: "telegram", label: "Telegram", Icon: TelegramIcon },
  { key: "discord", label: "Discord", Icon: DiscordIcon },
  { key: "youtube", label: "YouTube", Icon: YouTubeIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "tiktok", label: "TikTok", Icon: TikTokIcon },
] as const;

export async function Footer({ settings }: { settings: BlogSettings }) {
  const categories = await getCategories();
  const social = SOCIAL.filter((s) => settings.social[s.key]);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line bg-subtle">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex rounded-md text-ink" aria-label="Chaindustry Blog home">
            <Logo className="h-7 w-auto" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{settings.tagline}</p>
          {social.length ? (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Chaindustry on social media">
              {social.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a
                    href={settings.social[key]}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <Icon size={17} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <nav aria-label="Topics">
          <h2 className="text-sm font-semibold text-ink">Topics</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/posts" className="text-muted hover:text-brand">All articles</Link></li>
            {categories.slice(0, 8).map((c) => (
              <li key={c.slug}>
                <Link href={categoryPath(c.slug)} className="text-muted hover:text-brand">{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Chaindustry">
          <h2 className="text-sm font-semibold text-ink">Chaindustry</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href={MAIN_SITE_URL} className="text-muted hover:text-brand">chaindustry.io</a></li>
            <li><a href={APP_URL} className="text-muted hover:text-brand">Open the app</a></li>
            <li><a href={`${MAIN_SITE_URL}/about`} className="text-muted hover:text-brand">About us</a></li>
            <li><a href={`${MAIN_SITE_URL}/chaindustry-one`} className="text-muted hover:text-brand">Chaindustry One</a></li>
          </ul>
        </nav>

        <nav aria-label="More">
          <h2 className="text-sm font-semibold text-ink">More</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href="/feed.xml" className="text-muted hover:text-brand">RSS feed</a></li>
            <li><Link href="/search" className="text-muted hover:text-brand">Search</Link></li>
            <li><a href={`${MAIN_SITE_URL}/terms`} className="text-muted hover:text-brand">Terms of use</a></li>
            <li><a href={`${MAIN_SITE_URL}/privacy-policy`} className="text-muted hover:text-brand">Privacy policy</a></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container flex flex-col gap-2 py-6 text-xs text-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Chaindustry. All rights reserved.</p>
          <p>Nothing on this blog is financial advice. Crypto assets are volatile; do your own research.</p>
        </div>
      </div>
    </footer>
  );
}
