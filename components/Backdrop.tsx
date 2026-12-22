/** The app's pink-to-purple glow behind every page, dark mode only (.cdbg-* in globals.css). */
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden dark:block">
      <div className="cdbg cdbg-1" />
      <div className="cdbg cdbg-2" />
      <div className="cdbg cdbg-3" />
    </div>
  );
}
