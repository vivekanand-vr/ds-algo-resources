"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bookmark, Code2, Flame, Lock, Trophy } from "lucide-react";
import { listSavedCode, useAppState, useHydrated } from "@/lib/store";
import { ACHIEVEMENTS, XP, currentStreak, levelInfo, longestStreak, totalXp, xpForLevel } from "@/lib/game";
import { ProgressBar } from "@/components/ui/badges";
import { Heatmap } from "@/components/dashboard/Heatmap";

interface ModuleLite {
  slug: string;
  title: string;
  emoji: string;
  color: string;
  problems: string[];
}

const TIER_STYLE = {
  bronze: "from-amber-700/25 to-orange-400/10 border-amber-600/40",
  silver: "from-slate-300/25 to-slate-500/10 border-slate-400/40",
  gold: "from-yellow-300/30 to-amber-500/10 border-yellow-400/50",
  legendary: "from-fuchsia-500/30 via-violet-500/20 to-sky-400/20 border-fuchsia-400/60",
};

export function ProgressView({ modules, titles }: { modules: ModuleLite[]; titles: Record<string, string> }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const xp = totalXp(state);
  const level = levelInfo(xp);
  const saved = useMemo(() => (hydrated ? listSavedCode() : []), [hydrated]);
  const bookmarks = Object.entries(state.problems).filter(([, r]) => r.bookmarked);

  if (!hydrated) return <div className="shimmer card h-96" />;

  const unlockedCount = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  const solved = Object.values(state.problems).filter((r) => r.status === "solved");

  return (
    <div className="space-y-8">
      {/* Level */}
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-brand opacity-15 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-brand text-4xl font-black text-white shadow-2xl shadow-accent/30">{level.level}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">Level {level.level}</p>
            <h1 className="text-3xl font-black tracking-tight">
              {level.emoji} {level.title}
            </h1>
            <div className="mt-3 max-w-lg">
              <ProgressBar value={level.progress} />
              <p className="mt-1.5 text-xs text-subtle">
                {xp} XP · {xpForLevel(level.level + 1) - xp} XP to level {level.level + 1}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 text-3xl font-black">
                <Flame className="text-orange-500" /> {currentStreak(state.activity)}
              </p>
              <p className="text-xs text-subtle">day streak</p>
            </div>
            <div>
              <p className="text-3xl font-black">{longestStreak(state.activity)}</p>
              <p className="text-xs text-subtle">best streak</p>
            </div>
            <div>
              <p className="text-3xl font-black">{solved.length}</p>
              <p className="text-xs text-subtle">solved</p>
            </div>
          </div>
        </div>
        <details className="relative mt-6 text-sm text-muted">
          <summary className="cursor-pointer font-semibold text-fg">How XP works</summary>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            <li>Solve: +{XP.solved.easy} easy, +{XP.solved.medium} medium, +{XP.solved.hard} hard</li>
            <li>Attempt a problem: +{XP.attempted}</li>
            <li>Read a note: +{XP.noteRead}</li>
            <li>Finish a visualizer: +{XP.vizCompleted}</li>
            <li>Complexity quiz right: +{XP.quizCorrect}</li>
            <li>Daily challenge: +{XP.daily}</li>
            <li>Each achievement: +{XP.achievement}</li>
            <li>Each arcade answer: +1</li>
          </ul>
        </details>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-bold">Activity</h2>
        <Heatmap activity={state.activity} weeks={26} />
      </section>

      {/* Achievements */}
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Trophy size={20} className="text-amber-500" /> Achievements
          </h2>
          <span className="text-sm text-subtle">
            {unlockedCount}/{ACHIEVEMENTS.length} unlocked
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const at = state.achievements[a.id];
            return (
              <div
                key={a.id}
                className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border p-4 ${at ? `bg-gradient-to-br ${TIER_STYLE[a.tier]}` : "border-line bg-card"}`}
              >
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${at ? "bg-bg/40" : "bg-card-hover opacity-40 grayscale"}`}>{a.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-bold">
                    {a.title}
                    {!at && <Lock size={12} className="text-subtle" />}
                  </span>
                  <span className="block text-xs text-muted">{a.description}</span>
                  <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-subtle">
                    {a.tier}
                    {at && ` · ${new Date(at).toLocaleDateString()}`}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modules */}
      <section className="card p-6">
        <h2 className="font-bold">By module</h2>
        <div className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {modules
            .filter((m) => m.problems.length)
            .map((m) => {
              const done = m.problems.filter((p) => state.problems[p]?.status === "solved").length;
              return (
                <Link key={m.slug} href={`/learn/${m.slug}/`} className="group">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium group-hover:text-accent">
                      {m.emoji} {m.title}
                    </span>
                    <span className="font-mono text-xs text-subtle">
                      {done}/{m.problems.length}
                    </span>
                  </div>
                  <ProgressBar value={done / m.problems.length} color={m.color} className="mt-1.5" />
                </Link>
              );
            })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 font-bold">
            <Code2 size={18} className="text-accent" /> Saved solutions ({saved.length})
          </h2>
          {saved.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Code you write in the problem editor is saved here automatically.</p>
          ) : (
            <div className="mt-3 max-h-96 divide-y divide-line overflow-y-auto">
              {saved.map((s) => (
                <Link key={s.slug} href={`/problems/${s.slug}/`} className="flex items-center gap-3 py-2.5 text-sm hover:text-accent">
                  <span className="flex-1 truncate font-medium">{titles[s.slug] ?? s.slug}</span>
                  <span className="text-xs text-subtle">{s.code.split("\n").length} lines</span>
                  <span className="w-24 text-right text-xs text-subtle">{new Date(s.updatedAt).toLocaleDateString()}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
        <section className="card p-6">
          <h2 className="flex items-center gap-2 font-bold">
            <Bookmark size={18} className="text-amber-500" /> Bookmarks ({bookmarks.length})
          </h2>
          {bookmarks.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Bookmark problems from their page to keep them handy.</p>
          ) : (
            <div className="mt-3 max-h-96 divide-y divide-line overflow-y-auto">
              {bookmarks.map(([slug, r]) => (
                <Link key={slug} href={`/problems/${slug}/`} className="flex items-center gap-3 py-2.5 text-sm hover:text-accent">
                  <span className="flex-1 truncate font-medium">{titles[slug] ?? slug}</span>
                  <span className="text-xs capitalize text-subtle">{r.status ?? "not started"}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
