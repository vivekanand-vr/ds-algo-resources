import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="label-retro text-accent-2">Error 0x194</p>
      <p className="glitch mt-4 font-neon text-8xl text-chrome">404</p>
      <h1 className="mt-6 text-2xl neon">Index out of bounds</h1>
      <p className="mt-3 text-muted">
        This page lives at <code className="rounded border border-accent-2/40 px-1.5 font-mono text-accent-2">arr[n]</code>: one past the
        end. Nothing is stored here.
      </p>
      <div className="mt-10 flex gap-3">
        <Link href="/" className="btn-neon px-5 py-2.5 text-xs">
          Continue?
        </Link>
        <Link href="/problems/" className="btn-ghost px-5 py-2.5 font-semibold">
          Browse problems
        </Link>
      </div>
      <p className="label-retro animate-blink mt-8 text-accent-3">Insert coin to continue</p>
    </div>
  );
}
