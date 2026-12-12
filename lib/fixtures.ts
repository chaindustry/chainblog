import "server-only";

import type {
  AuthorPublic,
  BlogSettings,
  CategoryWithCount,
  CommentPublic,
  EmbedMeta,
  Paged,
  PostCard,
  PostFull,
  SitemapData,
  TagWithCount,
} from "./types";

/**
 * Sample data for design work without the backend. Only loaded when
 * BLOG_FIXTURES=1 (see lib/api.ts); never imported otherwise.
 */

const authors: AuthorPublic[] = [
  {
    name: "Ada Okafor",
    slug: "ada-okafor",
    title: "Research Lead",
    bio: "Ada covers DeFi, market structure and on-chain data. Before Chaindustry she spent six years in fintech risk teams, which is why she reads every smart-contract audit before writing about a protocol.",
    avatar: "/fixtures/avatar-ada.webp",
    links: { x: "https://x.com/chaindustry", linkedin: "https://www.linkedin.com/company/chaindustry", website: "https://chaindustry.io" },
  },
  {
    name: "Tunde Bello",
    slug: "tunde-bello",
    title: "Community Editor",
    bio: "Tunde writes beginner guides and keeps an eye on what the Chaindustry community asks most. He tests every wallet and app he recommends.",
    avatar: "/fixtures/avatar-tunde.webp",
    links: { x: "https://x.com/chaindustry" },
  },
];

const categories: CategoryWithCount[] = [
  {
    name: "Crypto Basics",
    slug: "crypto-basics",
    description: "Start here: wallets, blockchains, tokens and how to stay safe, explained in plain language.",
    introHtml:
      '<p>New to crypto? This hub collects our beginner guides in the order we would read them: what a blockchain is, how wallets work, how to buy your first token safely, and the scams to avoid.</p><p>Every guide is reviewed by the Chaindustry research team and updated when the facts change. Start with <a href="/posts/what-is-a-crypto-wallet">what a crypto wallet is</a>.</p>',
    seoTitle: "Crypto Basics: Beginner Guides to Wallets, Tokens and Safety",
    seoDescription: "Beginner-friendly crypto guides: how blockchains work, how to set up a wallet, buy your first token and avoid scams.",
    order: 1,
    postCount: 3,
  },
  {
    name: "DeFi",
    slug: "defi",
    description: "Decentralised finance without the jargon: lending, staking, liquidity and the risks behind the yields.",
    introHtml:
      "<p>DeFi lets you lend, borrow and trade without a bank in the middle. That freedom comes with new risks: smart-contract bugs, liquidations and yields that are too good to be true.</p><p>Our DeFi guides explain how each product works, what it really pays, and what can go wrong.</p>",
    order: 2,
    postCount: 2,
  },
  {
    name: "Earn Online",
    slug: "earn-online",
    description: "Practical ways to earn in Web3: Post to Earn, tasks, referrals, freelancing and creator income.",
    introHtml: "<p>Honest guides to earning online with crypto, including how Chaindustry Post to Earn works and what people actually make.</p>",
    order: 3,
    postCount: 1,
  },
];

const tags: TagWithCount[] = [
  { name: "Bitcoin", slug: "bitcoin", description: "Guides and news about Bitcoin.", postCount: 2 },
  { name: "Wallets", slug: "wallets", postCount: 2 },
  { name: "Staking", slug: "staking", postCount: 1 },
  { name: "Security", slug: "security", postCount: 2 },
  { name: "Post to Earn", slug: "post-to-earn", postCount: 1 },
];

const cat = (slug: string) => {
  const c = categories.find((x) => x.slug === slug)!;
  return { name: c.name, slug: c.slug };
};
const tag = (slug: string) => {
  const t = tags.find((x) => x.slug === slug)!;
  return { name: t.name, slug: t.slug };
};
const authorRef = (slug: string) => {
  const a = authors.find((x) => x.slug === slug)!;
  return { name: a.name, slug: a.slug, avatar: a.avatar };
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const cards: PostCard[] = [
  {
    id: "p1",
    title: "What Is DeFi Staking? How It Works, Real Yields and the Risks to Know in 2026",
    slug: "what-is-defi-staking",
    excerpt:
      "Staking can earn you 3–12% a year on assets you already hold. Here is how it works, where the yield comes from, and the five risks most guides skip.",
    coverImage: { url: "/fixtures/cover-defi.webp", alt: "Abstract chart of rising staking rewards", width: 1600, height: 900 },
    category: cat("defi"),
    tags: [tag("staking"), tag("security"), tag("bitcoin")],
    author: authorRef("ada-okafor"),
    publishedAt: hoursAgo(20),
    updatedAt: hoursAgo(2),
    readingMinutes: 9,
    featured: true,
  },
  {
    id: "p2",
    title: "What Is a Crypto Wallet? Hot vs Cold Wallets Explained for Beginners",
    slug: "what-is-a-crypto-wallet",
    excerpt: "A wallet does not hold your coins: it holds the keys that prove they are yours. Learn the difference between hot and cold wallets and how to pick one.",
    coverImage: { url: "/fixtures/cover-wallet.webp", alt: "Illustration of a digital wallet", width: 1600, height: 900 },
    category: cat("crypto-basics"),
    tags: [tag("wallets"), tag("security")],
    author: authorRef("tunde-bello"),
    publishedAt: hoursAgo(30),
    updatedAt: hoursAgo(30),
    readingMinutes: 6,
    featured: false,
  },
  {
    id: "p3",
    title: "How Post to Earn Works on Chaindustry: A Step-by-Step Guide",
    slug: "how-post-to-earn-works",
    excerpt: "Share links to your posts on X, TikTok or YouTube, get them verified, and earn points you can convert. Here is the full flow, with tips from top earners.",
    coverImage: { url: "/fixtures/cover-earn.webp", alt: "Coins rising from a phone screen", width: 1600, height: 900 },
    category: cat("earn-online"),
    tags: [tag("post-to-earn")],
    author: authorRef("tunde-bello"),
    publishedAt: hoursAgo(72),
    updatedAt: hoursAgo(72),
    readingMinutes: 7,
    featured: false,
  },
  {
    id: "p4",
    title: "Bitcoin Halving Explained: What Changes and Why the Price Reacts",
    slug: "bitcoin-halving-explained",
    excerpt: "Every four years the reward for mining a Bitcoin block is cut in half. We look at what that does to supply, miners and the market.",
    coverImage: { url: "/fixtures/cover-bitcoin.webp", alt: "Gold and pink abstract chart", width: 1600, height: 900 },
    category: cat("crypto-basics"),
    tags: [tag("bitcoin")],
    author: authorRef("ada-okafor"),
    publishedAt: hoursAgo(24 * 6),
    updatedAt: hoursAgo(24 * 6),
    readingMinutes: 8,
    featured: false,
  },
  {
    id: "p5",
    title: "Seven Crypto Scams to Avoid (and the Red Flags That Give Them Away)",
    slug: "crypto-scams-to-avoid",
    excerpt: "Fake support agents, drainer links and too-good-to-be-true airdrops. Learn the patterns so you can spot the next one.",
    coverImage: { url: "/fixtures/cover-security.webp", alt: "Shield over a dark background", width: 1600, height: 900 },
    category: cat("crypto-basics"),
    tags: [tag("security"), tag("wallets")],
    author: authorRef("ada-okafor"),
    publishedAt: hoursAgo(24 * 12),
    updatedAt: hoursAgo(24 * 3),
    readingMinutes: 10,
    featured: false,
  },
  {
    id: "p6",
    title: "Liquidity Pools for Beginners: Fees, Impermanent Loss and When It Pays",
    slug: "liquidity-pools-for-beginners",
    excerpt: "Providing liquidity earns trading fees, but impermanent loss can wipe them out. A worked example shows when it makes sense.",
    category: cat("defi"),
    tags: [tag("staking")],
    author: authorRef("ada-okafor"),
    publishedAt: hoursAgo(24 * 20),
    updatedAt: hoursAgo(24 * 20),
    readingMinutes: 11,
    featured: false,
  },
];

const embeds: EmbedMeta[] = [
  {
    url: "https://www.youtube.com/watch?v=SSo_EIwHSd4",
    originalUrl: "https://www.youtube.com/watch?v=SSo_EIwHSd4",
    platform: "youtube",
    embedId: "SSo_EIwHSd4",
    title: "How does a blockchain work? Simply Explained",
    description: "A short visual explainer of blocks, hashes and proof of work.",
    authorName: "Simply Explained",
  },
  {
    url: "https://x.com/chaindustry/status/1790000000000000000",
    originalUrl: "https://x.com/chaindustry/status/1790000000000000000",
    platform: "twitter",
    embedId: "1790000000000000000",
    title: "Chaindustry on X",
    description: "Staking rewards are paid from network inflation and fees, not from thin air. Know where your yield comes from before you lock anything up.",
    thumbnail: "/fixtures/thumb-x.webp",
    authorName: "Chaindustry",
  },
  {
    url: "https://www.tiktok.com/@chaindustry/video/7300000000000000000",
    originalUrl: "https://www.tiktok.com/@chaindustry/video/7300000000000000000",
    platform: "tiktok",
    embedId: "7300000000000000000",
    title: "Staking in 60 seconds",
    description: "The quickest explanation of validators, lock-ups and rewards you will find.",
    thumbnail: "/fixtures/thumb-tiktok.webp",
    authorName: "chaindustry",
  },
  {
    url: "https://www.instagram.com/p/C1a2b3c4d5e/",
    originalUrl: "https://www.instagram.com/p/C1a2b3c4d5e/",
    platform: "instagram",
    embedId: "C1a2b3c4d5e",
    title: "Five staking terms every beginner should know",
    description: "Swipe through APR vs APY, lock-up, slashing, validator and liquid staking.",
    thumbnail: "/fixtures/thumb-instagram.webp",
    authorName: "chaindustry",
  },
];

const stakingHtml = `
<p>Staking is the simplest way to earn a return on crypto you already hold. You commit your tokens to help secure a proof-of-stake network, and the network pays you for it. Done well, it is closer to a savings account than a trade. Done badly, it can lock your money up at exactly the wrong moment.</p>
<p>This guide explains how staking works, where the yield actually comes from, what real returns look like today, and the risks that most "earn 20% APY" posts leave out.</p>
<p>If you are completely new to crypto, read <a href="/posts/what-is-a-crypto-wallet">what a crypto wallet is</a> first. You will need one to stake.</p>
<h2 id="how-staking-works">How staking works</h2>
<p>Proof-of-stake blockchains such as Ethereum, Solana and Cardano do not use miners. Instead, <strong>validators</strong> lock up tokens as a security deposit and take turns proposing and checking new blocks. Honest validators are rewarded; dishonest ones lose part of their deposit, a penalty called <em>slashing</em>.</p>
<p>Most people do not run a validator themselves. They <strong>delegate</strong> their tokens to one, or use a staking service that does it for them, and share the rewards.</p>
<figure data-embed="social" data-url="https://www.youtube.com/watch?v=SSo_EIwHSd4"></figure>
<h3 id="where-the-yield-comes-from">Where the yield comes from</h3>
<p>Staking rewards come from two places: newly issued tokens (network inflation) and transaction fees paid by users. That matters, because if a token's supply grows 8% a year and you earn 6%, you are slowly losing share of the network.</p>
<figure data-embed="social" data-url="https://x.com/chaindustry/status/1790000000000000000"></figure>
<h3 id="delegating-vs-running-a-validator">Delegating vs running a validator</h3>
<p>Running your own validator gives you full control but needs technical skill, a reliable machine and, on Ethereum, 32 ETH. Delegating needs none of that; you trade some control and pay a commission, usually 5–10% of rewards.</p>
<h2 id="real-staking-yields-in-2026">Real staking yields in 2026</h2>
<p>Advertised yields change daily. The table shows typical ranges we saw across major networks this year, before commission.</p>
<table><thead><tr><th>Network</th><th>Typical APR</th><th>Lock-up / unbonding</th><th>Minimum to delegate</th></tr></thead><tbody><tr><td>Ethereum</td><td>2.8–3.6%</td><td>Exit queue, days to weeks</td><td>Any amount via liquid staking</td></tr><tr><td>Solana</td><td>6–7.5%</td><td>About 2–3 days</td><td>Any amount</td></tr><tr><td>Cardano</td><td>2.5–3.5%</td><td>None</td><td>Any amount</td></tr><tr><td>Polkadot</td><td>11–15%</td><td>28 days</td><td>Varies by pool</td></tr><tr><td>Cosmos Hub</td><td>14–18%</td><td>21 days</td><td>Any amount</td></tr></tbody></table>
<p>High numbers usually mean high inflation or long lock-ups. Compare the yield with the token's supply growth before you get excited.</p>
<img src="/fixtures/inline-chart.webp" alt="Chart comparing staking yield with token inflation" width="1200" height="675" loading="lazy" />
<h2 id="the-risks-most-guides-skip">The risks most guides skip</h2>
<ul><li><strong>Price risk.</strong> A 6% yield does not help if the token falls 40%.</li><li><strong>Lock-ups.</strong> Unbonding periods can stop you selling during a crash.</li><li><strong>Slashing.</strong> Pick validators with a long, clean record.</li><li><strong>Platform risk.</strong> Exchanges and staking apps can freeze withdrawals or fail.</li><li><strong>Smart-contract risk.</strong> Liquid staking tokens depend on code that can have bugs.</li></ul>
<blockquote><p>Rule of thumb: never stake money you might need in the next unbonding period, plus a month.</p></blockquote>
<figure data-embed="social" data-url="https://www.tiktok.com/@chaindustry/video/7300000000000000000"></figure>
<h2 id="how-to-start-staking-safely">How to start staking safely</h2>
<ol><li>Pick a network you would hold anyway, even without rewards.</li><li>Move your tokens to a wallet you control.</li><li>Choose a validator with low commission and high uptime, or a well-audited liquid staking protocol.</li><li>Start small, check that rewards arrive, then add more.</li><li>Write down the unbonding period and set a reminder.</li></ol>
<figure data-embed="social" data-url="https://www.instagram.com/p/C1a2b3c4d5e/"></figure>
<h3 id="liquid-staking">Liquid staking</h3>
<p>Liquid staking protocols give you a receipt token (for example stETH) that you can sell or use elsewhere while your original tokens keep earning. It removes the lock-up problem but adds smart-contract risk. Read the <a href="https://ethereum.org/en/staking/" rel="noopener noreferrer" target="_blank">official Ethereum staking guide</a> before using one.</p>
<h2 id="bottom-line">Bottom line</h2>
<p>Staking is a reasonable way to earn on long-term holdings if you understand where the yield comes from and can live with the lock-up. Treat any yield far above the network average as a warning sign, not an opportunity.</p>
`.trim();

const genericHtml = (title: string) =>
  `<p>${title} is one of the questions we get most often from the Chaindustry community, so here is a clear, up-to-date answer.</p><h2 id="the-short-answer">The short answer</h2><p>Most of what you need to know fits in a few paragraphs. The details below explain the why, so you can make your own decisions with confidence.</p><p>We keep this guide current and note the date of every important change.</p><h2 id="step-by-step">Step by step</h2><p>Work through the steps in order. Each one builds on the last, and skipping ahead is how most beginners lose money.</p><h3 id="before-you-start">Before you start</h3><p>Make sure you have a wallet you control and a written backup of your recovery phrase, stored offline.</p><h2 id="common-mistakes">Common mistakes</h2><p>Rushing, trusting direct messages, and copying addresses by hand are the three mistakes we see most.</p>`;

function full(card: PostCard): PostFull {
  const isMain = card.slug === "what-is-defi-staking";
  const contentHtml = isMain ? stakingHtml : genericHtml(card.title);
  const headings: PostFull["headings"] = [];
  contentHtml.replace(/<h([23]) id="([^"]+)">([^<]+)<\/h[23]>/g, (_, l: string, id: string, text: string) => {
    headings.push({ id, text, level: Number(l) as 2 | 3 });
    return "";
  });
  const idx = cards.findIndex((c) => c.slug === card.slug);
  const prev = cards[idx + 1];
  const next = cards[idx - 1];
  return {
    ...card,
    contentHtml,
    headings,
    embeds: isMain ? embeds : [],
    faq: isMain
      ? [
          { question: "Is staking crypto safe?", answer: "Staking on a well-established network with a reputable validator is relatively low risk, but your tokens can still lose value, be locked during unbonding, or be slashed if the validator misbehaves." },
          { question: "How much can I earn from staking?", answer: "Typical yields in 2026 range from about 3% on Ethereum to 15% or more on some networks with higher inflation. Always compare the yield with the token's supply growth." },
          { question: "Can I lose my staked crypto?", answer: "You keep ownership, but you can lose part of it through slashing, smart-contract bugs in liquid staking protocols, or the failure of a custodial platform." },
        ]
      : [],
    wordCount: isMain ? 1780 : 420,
    seo: {
      metaTitle: isMain ? "What Is DeFi Staking? Yields, Risks and How to Start (2026)" : undefined,
      metaDescription: isMain
        ? "Learn how crypto staking works, where the yield comes from, real 2026 staking rates by network, and the risks most guides skip."
        : undefined,
      focusKeyword: isMain ? "defi staking" : undefined,
      secondaryKeywords: isMain ? ["crypto staking", "staking rewards"] : [],
      noindex: false,
    },
    author: authors.find((a) => a.slug === card.author?.slug),
    related: cards.filter((c) => c.slug !== card.slug).slice(0, 4),
    prev: prev ? { title: prev.title, slug: prev.slug } : undefined,
    next: next ? { title: next.title, slug: next.slug } : undefined,
  };
}

const comments: CommentPublic[] = [
  {
    id: "c1",
    name: "Kemi",
    body: "The table comparing yield with lock-up is exactly what I needed. I did not realise Polkadot had a 28-day unbonding period.",
    createdAt: hoursAgo(10),
    replies: [{ id: "c2", name: "Ada Okafor", body: "Glad it helped! Always check the unbonding period before staking.", createdAt: hoursAgo(9), replies: [] }],
  },
  { id: "c3", name: "Samuel", body: "Would love a follow-up on liquid staking risks.", createdAt: hoursAgo(5), replies: [] },
];

const settings: BlogSettings = {
  siteTitle: "Chaindustry Blog",
  tagline: "Crypto and Web3, explained without the noise.",
  adsense: { enabled: false, clientId: "", slots: {} },
  analytics: {},
  verification: {},
  social: {
    x: "https://x.com/ChainDustry",
    telegram: "https://t.me/chaindustrynetwork",
    discord: "https://discord.gg/v4bw6fHPeP",
    youtube: "https://www.youtube.com/@chaindustry",
  },
  comments: { enabled: true, requireApproval: true },
  cta: {
    title: "Turn your posts into rewards",
    body: "Chaindustry pays you for the things you already do online. Share a post, verify it, earn points. It takes two minutes to start.",
    buttonLabel: "Start earning",
    buttonUrl: "https://app.chaindustry.io",
  },
};

function paged<T>(items: T[], page: number, limit: number): Paged<T> {
  const start = (page - 1) * limit;
  return { items: items.slice(start, start + limit), page, limit, total: items.length, pages: Math.ceil(items.length / limit) };
}

/** Answers a public-API path (`/posts?page=2`, `/posts/<slug>`, …) from the fixtures. */
export function fixtureResponse<T>(pathWithQuery: string): T | null {
  const url = new URL(pathWithQuery, "http://fixtures.local");
  const p = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const q = url.searchParams;
  const page = Number(q.get("page") || 1);
  const limit = Number(q.get("limit") || 12);
  const out = (v: unknown) => v as T;

  switch (p[0]) {
    case "posts": {
      if (p.length === 1) {
        let items = cards;
        if (q.get("category")) items = items.filter((c) => c.category?.slug === q.get("category"));
        if (q.get("tag")) items = items.filter((c) => c.tags.some((t) => t.slug === q.get("tag")));
        if (q.get("author")) items = items.filter((c) => c.author?.slug === q.get("author"));
        if (q.get("featured") === "true") items = items.filter((c) => c.featured);
        if (q.get("exclude")) items = items.filter((c) => !q.get("exclude")!.split(",").includes(c.slug));
        return out(paged(items, page, limit));
      }
      const card = cards.find((c) => c.slug === p[1]);
      if (!card) return null;
      if (p[2] === "comments") return out({ items: card.slug === "what-is-defi-staking" ? comments : [] });
      return out(full(card));
    }
    case "categories":
      if (p[1]) return out(categories.find((c) => c.slug === p[1]) ?? null);
      return out({ items: categories });
    case "tags":
      if (p[1]) return out(tags.find((t) => t.slug === p[1]) ?? null);
      return out({ items: tags });
    case "authors":
      if (p[1]) return out(authors.find((a) => a.slug === p[1]) ?? null);
      return out({ items: authors });
    case "search": {
      const term = (q.get("q") || "").toLowerCase();
      return out(paged(cards.filter((c) => `${c.title} ${c.excerpt}`.toLowerCase().includes(term)), page, limit));
    }
    case "sitemap": {
      const data: SitemapData = {
        posts: cards.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt, publishedAt: c.publishedAt, title: c.title, coverImage: c.coverImage })),
        categories: categories.map((c) => ({ slug: c.slug, updatedAt: hoursAgo(2) })),
        tags: tags.map((t) => ({ slug: t.slug, updatedAt: hoursAgo(2) })),
        authors: authors.map((a) => ({ slug: a.slug, updatedAt: hoursAgo(48) })),
      };
      return out(data);
    }
    case "settings":
      return out(settings);
    case "redirects":
      // Pretend every legacy pid resolves to the staking post.
      return q.get("pid") ? out({ to: "/posts/what-is-defi-staking", permanent: true }) : null;
    default:
      return null;
  }
}
