import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-mono text-7xl font-black text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-bold">Index out of bounds</h1>
      <p className="mt-2 text-muted">
        This page is at <code className="rounded bg-accent-soft px-1.5 font-mono text-accent">arr[n]</code>: one past the end. Nothing lives here.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-xl bg-gradient-brand px-5 py-2.5 font-semibold text-white">
          Back to start
        </Link>
        <Link href="/problems/" className="rounded-xl border border-line px-5 py-2.5 font-semibold">
          Browse problems
        </Link>
      </div>
    </div>
  );
}
