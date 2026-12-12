import { CopyLinkButton } from "./CopyLinkButton";
import { FacebookIcon, LinkedInIcon, TelegramIcon, WhatsAppIcon, XIcon } from "./icons";

/** Plain share links (no third-party scripts) plus copy-to-clipboard. */
export function ShareRow({ url, title, label = "Share" }: { url: string; title: string; label?: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "X", href: `https://x.com/intent/post?url=${u}&text=${t}&via=chaindustry`, Icon: XIcon },
    { name: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, Icon: TelegramIcon },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, Icon: WhatsAppIcon },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: LinkedInIcon },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FacebookIcon },
  ];
  const btn =
    "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-brand/40 hover:text-brand";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium text-soft">{label}</span>
      {links.map(({ name, href, Icon }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Share on ${name}`} className={btn}>
          <Icon size={16} />
        </a>
      ))}
      <CopyLinkButton url={url} className={btn} />
    </div>
  );
}
