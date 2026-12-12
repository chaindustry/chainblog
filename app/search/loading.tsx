export default function Loading() {
  return (
    <div className="container max-w-[1120px] pt-10 md:pt-14" aria-busy="true" aria-live="polite">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-subtle" />
      <div className="mt-6 h-14 max-w-2xl animate-pulse rounded-full bg-subtle" />
      <span className="sr-only">Searching…</span>
    </div>
  );
}
