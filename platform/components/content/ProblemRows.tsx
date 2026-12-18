import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { ProblemSummary } from "@/lib/content/load";
import { DifficultyBadge } from "@/components/ui/badges";
import { ProblemStatus } from "./ClientBits";

/** Static list of problems with a live status icon per row. */
export function ProblemRows({ problems, showModule = false }: { problems: ProblemSummary[]; showModule?: boolean }) {
  return (
    <div className="card divide-y divide-line overflow-hidden">
      {problems.map((p, i) => (
        <Link
          key={p.slug}
          href={`/problems/${p.slug}/`}
          className="group relative flex items-center gap-3 px-4 py-3 transition hover:bg-card-hover before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent before:opacity-0 before:shadow-[0_0_8px_var(--accent)] before:transition hover:before:opacity-100"
        >
          <ProblemStatus slug={p.slug} />
          <span className="w-6 shrink-0 font-mono text-xs text-accent-2/70">{String(i + 1).padStart(2, "0")}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-medium group-hover:text-accent">
              {p.kind === "lesson" && <BookOpen size={14} className="text-subtle" />}
              <span className="truncate">{p.title}</span>
              {p.kind === "design" && <span className="rounded bg-[var(--tone-window)]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--tone-window)]">DESIGN</span>}
            </span>
            {(p.technique || p.approach || showModule) && (
              <span className="mt-0.5 block truncate text-xs text-subtle">
                {showModule && `${p.moduleTitle} · `}
                {p.technique ?? p.approach}
              </span>
            )}
          </span>
          {p.time && <span className="hidden shrink-0 rounded border border-line px-2 py-0.5 font-mono text-[11px] text-accent-3 sm:inline">{p.time}</span>}
          {p.source && <span className="hidden shrink-0 text-[11px] text-subtle md:inline">{p.source}</span>}
          {p.kind !== "lesson" && <DifficultyBadge difficulty={p.difficulty} className="shrink-0" />}
        </Link>
      ))}
    </div>
  );
}
