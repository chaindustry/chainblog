import { SearchIcon } from "./icons";

/** Plain GET form to /search: works without JavaScript. */
export function SearchForm({
  defaultValue = "",
  autoFocus = false,
  size = "md",
  id = "q",
}: {
  defaultValue?: string;
  autoFocus?: boolean;
  size?: "sm" | "md" | "lg";
  id?: string;
}) {
  const h = size === "lg" ? "h-14 text-lg pl-12" : size === "sm" ? "h-10 text-sm pl-10" : "h-12 text-base pl-11";
  return (
    <form action="/search" method="get" role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search articles
      </label>
      <SearchIcon
        size={size === "lg" ? 22 : 18}
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-soft ${size === "lg" ? "left-4" : "left-3.5"}`}
      />
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        minLength={2}
        maxLength={100}
        required
        placeholder="Search guides, coins, topics…"
        className={`w-full rounded-full border border-line bg-surface pr-4 text-ink placeholder:text-soft focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 ${h}`}
      />
    </form>
  );
}
