import Link from "next/link";
import { getCategories } from "@/lib/api";
import { APP_URL, categoryPath } from "@/lib/site";
import { Logo } from "./Logo";
import { MenuIcon, CloseIcon, SearchIcon, ArrowUpRightIcon } from "./icons";
import { SearchForm } from "./SearchForm";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const all = await getCategories();
  // The desktop bar fits about four names; show the biggest topics there.
  // The mobile menu (and the home page chips) list every category.
  const categories = [...all].sort((a, b) => (b.postCount ?? 0) - (a.postCount ?? 0)).slice(0, 4);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/75">
      <div className="container flex h-16 items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-md text-ink" aria-label="Chaindustry Blog home">
          <Logo className="h-[22px] w-auto md:h-[26px]" />
          <span className="hidden border-l border-line pl-2.5 text-[0.95rem] font-semibold tracking-tight text-muted sm:inline">Blog</span>
        </Link>

        <nav aria-label="Topics" className="ml-4 hidden flex-1 lg:block">
          <ul className="flex items-center gap-1">
            <li>
              <Link href="/posts" className="rounded-full px-3 py-2 text-[0.93rem] font-medium text-muted transition-colors hover:bg-subtle hover:text-ink">
                Latest
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={categoryPath(c.slug)}
                  className="whitespace-nowrap rounded-full px-3 py-2 text-[0.93rem] font-medium text-muted transition-colors hover:bg-subtle hover:text-ink"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/search"
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-ink"
            aria-label="Search"
          >
            <SearchIcon size={19} />
          </Link>
          <ThemeToggle />
          <a href={APP_URL} className="btn-primary ml-1 hidden h-9 px-4 sm:inline-flex" rel="noopener">
            Open app <ArrowUpRightIcon size={15} />
          </a>

          {/* Mobile menu: <details> needs no JavaScript. */}
          <details className="group relative lg:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-ink [&::-webkit-details-marker]:hidden"
              aria-label="Menu"
            >
              <MenuIcon size={20} className="group-open:hidden" />
              <CloseIcon size={20} className="hidden group-open:block" />
            </summary>
            <div className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-bg px-5 pb-8 pt-5 shadow-xl animate-fade-in">
              <SearchForm id="q-mobile" />
              <nav aria-label="Topics" className="mt-5">
                <ul className="divide-y divide-line">
                  <li>
                    <Link href="/posts" className="block py-3.5 text-base font-medium text-ink">
                      Latest articles
                    </Link>
                  </li>
                  {all.map((c) => (
                    <li key={c.slug}>
                      <Link href={categoryPath(c.slug)} className="block py-3.5 text-base font-medium text-ink">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <a href={APP_URL} className="btn-primary mt-6 w-full" rel="noopener">
                Open the Chaindustry app <ArrowUpRightIcon size={15} />
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
