"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, BookOpen, Dices, Search, SearchX, X } from "lucide-react";
import type { ProblemSummary } from "@/lib/content/load";
import type { Difficulty, ProblemStatus } from "@/lib/game";
import { useAppState, useHydrated } from "@/lib/store";
import { DifficultyBadge, StatusIcon } from "@/components/ui/badges";

interface ModuleOption {
  slug: string;
  title: string;
  icon: string;
  color: string;
}

type StatusFilter = "all" | "todo" | ProblemStatus | "bookmarked";
type SortKey = "order" | "difficulty" | "title";

const DIFF_RANK: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

export function ProblemBrowser({ problems, modules }: { problems: ProblemSummary[]; modules: ModuleOption[] }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [showLessons, setShowLessons] = useState(false);
  const [sort, setSort] = useState<SortKey>("order");

  const judged = problems.filter((p) => p.kind !== "lesson");
  const solvedBy = (d: Difficulty) => judged.filter((p) => p.difficulty === d && state.problems[p.slug]?.status === "solved").length;
  const totalBy = (d: Difficulty) => judged.filter((p) => p.difficulty === d).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (!showLessons && p.kind === "lesson") return false;
      if (moduleFilter !== "all" && p.module !== moduleFilter) return false;
      if (difficulty !== "all" && (p.difficulty !== difficulty || p.kind === "lesson")) return false;
      const rec = state.problems[p.slug];
      if (status === "todo" && rec?.status) return false;
      if (status === "bookmarked" && !rec?.bookmarked) return false;
      if (status !== "all" && status !== "todo" && status !== "bookmarked" && rec?.status !== status) return false;
      if (q) {
        const hay = `${p.title} ${p.technique ?? ""} ${p.approach ?? ""} ${p.moduleTitle} ${p.time ?? ""} ${p.source ?? ""}`.toLowerCase();
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    if (sort === "difficulty") list.sort((a, b) => DIFF_RANK[a.difficulty] - DIFF_RANK[b.difficulty] || a.order - b.order);
    if (sort === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [problems, query, moduleFilter, difficulty, status, showLessons, sort, state.problems]);

  function surprise() {
    const pool = filtered.filter((p) => p.kind !== "lesson" && state.problems[p.slug]?.status !== "solved");
    const pick = (pool.length ? pool : filtered)[Math.floor(Math.random() * Math.max(1, (pool.length ? pool : filtered).length))];
    if (pick) router.push(`/problems/${pick.slug}/`);
  }

  const chip = (active: boolean) =>
    `rounded border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition ${active ? "border-accent bg-accent text-white shadow-[0_0_14px_-2px_var(--accent)]" : "border-line bg-card text-muted hover:border-accent-2 hover:text-accent-2"}`;

  return (
    <div className="mt-8">
      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="card flex items-center gap-4 p-4">
          <div className="font-display text-4xl text-gradient drop-shadow-[0_0_14px_color-mix(in_oklab,var(--accent)_50%,transparent)]">{hydrated ? judged.filter((p) => state.problems[p.slug]?.status === "solved").length : 0}</div>
          <div className="text-xs text-muted">
            of {judged.length}
            <br />
            solved
          </div>
        </div>
        {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
          <button key={d} onClick={() => setDifficulty(difficulty === d ? "all" : d)} className={`card p-4 text-left transition hover:border-line-strong ${difficulty === d ? "ring-2 ring-accent" : ""}`}>
            <div className="flex items-center justify-between">
              <DifficultyBadge difficulty={d} />
              <span className="font-mono text-xs text-subtle">
                {hydrated ? solvedBy(d) : 0}/{totalBy(d)}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full ${d === "easy" ? "bg-[var(--tone-done)]" : d === "medium" ? "bg-[var(--tone-compare)]" : "bg-[var(--tone-bad)]"}`}
                style={{ width: `${hydrated ? (solvedBy(d) / Math.max(1, totalBy(d))) * 100 : 0}%` }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card mt-6 space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, technique, complexity…"
              className="h-10 w-full rounded-xl border border-line bg-bg pl-9 pr-9 text-sm outline-none focus:border-accent"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle hover:text-fg" aria-label="Clear">
                <X size={14} />
              </button>
            )}
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="h-10 rounded-xl border border-line bg-bg px-3 text-sm outline-none focus:border-accent"
          >
            <option value="all">All modules</option>
            {modules.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.title}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="h-10 rounded-xl border border-line bg-bg px-3 text-sm outline-none focus:border-accent">
            <option value="order">Course order</option>
            <option value="difficulty">Difficulty</option>
            <option value="title">A → Z</option>
          </select>
          <button onClick={surprise} className="btn-neon h-10 px-4 text-xs">
            <Dices size={16} /> Surprise me
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "todo", "attempted", "solved", "revisit", "bookmarked"] as StatusFilter[]).map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={chip(status === s)}>
              {s === "all" ? "Any status" : s === "todo" ? "Not started" : s === "bookmarked" ? "Bookmarked" : s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-line" />
          <button onClick={() => setShowLessons((v) => !v)} className={chip(showLessons)}>
            <BookOpen size={12} className="-mt-0.5 mr-1 inline" />
            Include lessons
          </button>
          <span className="ml-auto text-xs text-subtle">{filtered.length} shown</span>
        </div>
      </div>

      {/* Table */}
      <div className="card mt-4 overflow-hidden">
        <div className="label-retro hidden grid-cols-[32px_minmax(0,1fr)_160px_110px_90px] gap-3 border-b border-line bg-card-hover/50 px-4 py-2.5 text-accent-2 md:grid">
          <span />
          <span>Problem</span>
          <span>Module</span>
          <span>Complexity</span>
          <span>Level</span>
        </div>
        {filtered.length === 0 && (
          <div className="px-4 py-16 text-center">
            <SearchX size={40} className="mx-auto text-accent" />
            <p className="mt-2 font-semibold">No problems match these filters.</p>
          </div>
        )}
        <div className="divide-y divide-line">
          {filtered.map((p) => {
            const rec = state.problems[p.slug];
            return (
              <Link
                key={p.slug}
                href={`/problems/${p.slug}/`}
                className="group grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition hover:bg-card-hover md:grid-cols-[32px_minmax(0,1fr)_160px_110px_90px]"
              >
                <span className="flex items-center">
                  <StatusIcon status={rec?.status} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-medium group-hover:text-accent">
                    <span className="truncate">{p.title}</span>
                    {rec?.bookmarked && <Bookmark size={12} className="shrink-0 fill-[var(--tone-compare)] text-[var(--tone-compare)]" />}
                    {p.kind === "design" && <span className="rounded bg-[var(--tone-window)]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--tone-window)]">DESIGN</span>}
                    {p.kind === "lesson" && <span className="rounded bg-slate-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-muted">LESSON</span>}
                  </span>
                  <span className="block truncate text-xs text-subtle">{p.technique ?? p.approach ?? p.sectionTitle}</span>
                </span>
                <span className="hidden truncate text-sm text-muted md:block">
                  {p.moduleTitle}
                </span>
                <span className="hidden md:block">{p.time && <span className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-accent-3">{p.time}</span>}</span>
                <span>{p.kind !== "lesson" && <DifficultyBadge difficulty={p.difficulty} />}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
