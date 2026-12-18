import type { ReactNode } from "react";

/** Shared synthwave page header: cassette-label kicker, neon title, blurb. */
export function PageHeader({
  kicker,
  title,
  accent,
  children,
  className = "",
}: {
  kicker: string;
  title: string;
  /** optional second line rendered in the sunset gradient */
  accent?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`animate-fade-up max-w-3xl ${className}`}>
      <p className="label-retro flex items-center gap-2 text-accent-2">
        <span className="inline-block h-px w-8 bg-accent-2 shadow-[0_0_8px_var(--accent-2)]" />
        {kicker}
      </p>
      <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">
        <span className="drop-shadow-[0_0_18px_color-mix(in_oklab,var(--accent)_45%,transparent)]">{title}</span>
        {accent && (
          <span className="mt-1 block text-gradient">
            {accent}
            <span className="animate-blink ml-1 inline-block h-[0.8em] w-[0.45em] translate-y-[0.08em] bg-accent-2 align-baseline" />
          </span>
        )}
      </h1>
      {children && <p className="mt-5 max-w-2xl text-lg text-muted">{children}</p>}
    </header>
  );
}
