"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Flame, Gamepad2, Play, Sparkles, Swords, Target, Trophy } from "lucide-react";
import { useAppState, useHydrated } from "@/lib/store";
import { ACHIEVEMENTS, currentStreak, dayKey, isDue, levelInfo, longestStreak, totalXp } from "@/lib/game";
import { dailyProblem, useCatalog } from "@/lib/catalog-client";
import { DifficultyBadge, ProgressRing } from "@/components/ui/badges";
import { Heatmap } from "./Heatmap";

export interface DashboardModule {
  slug: string;
  number: number;
  title: string;
  emoji: string;
  color: string;
  gradient: string;
  blurb: string;
  problems: string[];
  notes: string[];
}

interface VizLite {
  slug: string;
  title: string;
  emoji: string;
  description: string;
}

function greeting(hour: number) {
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function Dashboard({ modules, viz }: { modules: DashboardModule[]; viz: VizLite[] }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const catalog = useCatalog();

  const xp = totalXp(state);
  const level = levelInfo(xp);
  const streak = currentStreak(state.activity);
  const best = longestStreak(state.activity);
  const solved = Object.values(state.problems).filter((r) => r.status === "solved").length;
  const totalProblems = modules.reduce((n, m) => n + m.problems.length, 0);
  const notesRead = Object.keys(state.notes).length;
  const totalNotes = modules.reduce((n, m) => n + m.notes.length, 0);
  const due = Object.values(state.problems).filter((r) => isDue(r)).length;
  const isNew = hydrated && Object.keys(state.activity).length === 0 && !state.lastVisited;

  const today = dayKey();
  const solvedSet = new Set(Object.entries(state.problems).filter(([, r]) => r.status === "solved").map(([s]) => s));
  const daily = catalog && hydrated ? (state.daily[today] ? catalog.problems.find((p) => p.s === state.daily[today]) : dailyProblem(catalog, today, solvedSet)) : null;
  const dailyDone = !!state.daily[today];
  let hash = 0;
  for (const ch of today) hash = (hash * 17 + ch.charCodeAt(0)) >>> 0;
  const spotlight = hydrated ? viz[hash % viz.length] : viz[0];

  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).sort((a, b) => state.achievements[b.id] - state.achievements[a.id]);
  const nextModule = modules.find((m) => m.problems.some((p) => state.problems[p]?.status !== "solved") && m.problems.length) ?? modules[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Hero */}
      {isNew || !hydrated ? (
        <section className="card relative overflow-hidden p-8 sm:p-12">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gradient-brand opacity-20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500 opacity-10 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                <Sparkles size={13} /> Free · runs in your browser · no account
              </span>
              <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
                Learn DSA by <span className="text-gradient">playing</span> with it.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted">
                {modules.length} modules, {totalProblems} problems with step-by-step dry runs, {viz.length} interactive visualizers and
                a code editor that remembers your solutions. Earn XP, keep your streak, unlock badges.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/learn/" className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-3 font-semibold text-white shadow-xl shadow-accent/30 transition hover:scale-[1.02]">
                  Start the roadmap <ArrowRight size={18} />
                </Link>
                <Link href="/visualize/" className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 font-semibold transition hover:border-line-strong">
                  <Play size={16} /> Watch a visualizer
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: BookOpen, label: "Read", text: "Concept notes with worked traces", href: "/learn/" },
                { icon: Sparkles, label: "Watch", text: "Animated, step-through algorithms", href: "/visualize/" },
                { icon: Swords, label: "Solve", text: "Editor, hints, dry runs, solutions", href: "/problems/" },
                { icon: Brain, label: "Remember", text: "Spaced-repetition review deck", href: "/review/" },
              ].map((f, i) => (
                <Link key={f.label} href={f.href} className="card animate-fade-up p-4 transition hover:-translate-y-0.5 hover:border-line-strong" style={{ animationDelay: `${i * 80}ms` }}>
                  <f.icon size={20} className="text-accent" />
                  <p className="mt-2 font-bold">{f.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{f.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="card relative overflow-hidden p-6 sm:p-8">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-brand opacity-15 blur-3xl" />
            <p className="relative text-sm text-muted">{greeting(new Date().getHours())} 👋</p>
            <h1 className="relative mt-1 text-3xl font-black tracking-tight sm:text-4xl">
              {level.emoji} {level.title}
            </h1>
            <div className="relative mt-5 flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-brand text-2xl font-black text-white shadow-lg shadow-accent/30">{level.level}</span>
              <div className="flex-1">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{xp} XP</span>
                  <span className="text-subtle">
                    {level.levelSize - level.intoLevel} XP to level {level.level + 1}
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-line">
                  <div className="shimmer h-full rounded-full bg-gradient-brand transition-all duration-1000" style={{ width: `${level.progress * 100}%` }} />
                </div>
              </div>
            </div>
            {state.lastVisited && (
              <Link
                href={state.lastVisited.href}
                className="group relative mt-6 flex items-center gap-3 rounded-2xl border border-line bg-bg/60 p-4 transition hover:border-accent/50"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
                  <Play size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-subtle">Continue where you left off</span>
                  <span className="block truncate font-semibold">{state.lastVisited.title}</span>
                </span>
                <ArrowRight size={18} className="text-subtle transition group-hover:translate-x-1" />
              </Link>
            )}
          </div>

          {/* Daily challenge */}
          <div className={`card relative overflow-hidden p-6 ${dailyDone ? "border-emerald-500/40" : "border-orange-400/40"}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 via-pink-500/10 to-transparent" />
            <div className="relative">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-500">
                <Target size={14} /> Daily challenge
              </p>
              {daily ? (
                <>
                  <h2 className="mt-3 text-xl font-bold">{daily.t}</h2>
                  <div className="mt-2 flex items-center gap-2">
                    <DifficultyBadge difficulty={daily.d} />
                    {daily.x && <span className="truncate text-xs text-subtle">{catalog?.modules.find((m) => m.slug === daily.m)?.emoji}</span>}
                  </div>
                  <Link
                    href={`/problems/${daily.s}/`}
                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      dailyDone ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-500" : "bg-gradient-to-r from-orange-400 to-pink-500 text-white shadow-lg shadow-orange-500/20 hover:scale-[1.02]"
                    }`}
                  >
                    {dailyDone ? "✓ Done for today. Come back tomorrow!" : "Take it on · +25 XP"}
                  </Link>
                </>
              ) : (
                <div className="shimmer mt-3 h-24 rounded-xl" />
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stat tiles */}
      <section className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile icon={<Flame className="text-orange-500" />} label="Day streak" value={hydrated ? streak : 0} sub={`best ${hydrated ? best : 0}`} href="/progress/" />
        <Tile icon={<Swords className="text-accent" />} label="Problems solved" value={hydrated ? solved : 0} sub={`of ${totalProblems}`} href="/problems/" />
        <Tile icon={<BookOpen className="text-sky-500" />} label="Notes read" value={hydrated ? notesRead : 0} sub={`of ${totalNotes}`} href="/learn/" />
        <Tile
          icon={<Brain className="text-pink-500" />}
          label="Reviews due"
          value={hydrated ? due : 0}
          sub={due ? "your deck is waiting" : "all caught up"}
          href="/review/"
          glow={hydrated && due > 0}
        />
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Modules */}
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold tracking-tight">Your modules</h2>
            <Link href="/learn/" className="text-sm text-muted hover:text-fg">
              Roadmap →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {modules.map((m) => {
              const done = hydrated ? m.problems.filter((p) => state.problems[p]?.status === "solved").length : 0;
              const value = m.problems.length ? done / m.problems.length : hydrated && m.notes.length ? m.notes.filter((n) => state.notes[n]).length / m.notes.length : 0;
              const isNext = hydrated && !isNew && m.slug === nextModule?.slug;
              return (
                <Link
                  key={m.slug}
                  href={`/learn/${m.slug}/`}
                  className={`card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-line-strong ${isNext ? "ring-2 ring-accent/50" : ""}`}
                >
                  <ProgressRing value={value} size={52} stroke={4} color={m.color}>
                    <span className="text-xl transition group-hover:scale-110">{m.emoji}</span>
                  </ProgressRing>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{m.title}</span>
                      {isNext && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase text-white dark:text-black">Up next</span>}
                    </span>
                    <span className="mt-0.5 block text-xs text-subtle">
                      {m.problems.length ? `${done}/${m.problems.length} solved` : `${m.notes.length ? "lessons & notes" : "lessons"}`}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6">
          {spotlight && (
            <Link href={`/visualize/${spotlight.slug}/`} className="card group relative block overflow-hidden p-5 transition hover:border-line-strong">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-brand opacity-15 blur-2xl transition group-hover:opacity-30" />
              <p className="relative text-xs font-bold uppercase tracking-widest text-accent">Visualizer spotlight</p>
              <div className="relative mt-3 flex items-center gap-3">
                <span className="text-4xl transition group-hover:scale-110">{spotlight.emoji}</span>
                <span className="font-bold">{spotlight.title}</span>
              </div>
              <p className="relative mt-2 text-sm text-muted">{spotlight.description}</p>
            </Link>
          )}

          <Link href="/arcade/" className="card group relative block overflow-hidden p-5 transition hover:border-line-strong">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-violet-500/10" />
            <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-500">
              <Gamepad2 size={14} /> Complexity Arcade
            </p>
            <p className="relative mt-2 font-bold">Guess the Big-O against the clock.</p>
            <p className="relative mt-1 text-sm text-muted">Best run: {hydrated ? state.arcade.quizBest : 0} correct in a row</p>
          </Link>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-bold">
                <Trophy size={16} className="text-amber-500" /> Achievements
              </p>
              <Link href="/progress/" className="text-xs text-muted hover:text-fg">
                {hydrated ? unlocked.length : 0}/{ACHIEVEMENTS.length} →
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {hydrated && unlocked.length > 0
                ? unlocked.slice(0, 8).map((a) => (
                    <span key={a.id} title={`${a.title}: ${a.description}`} className="grid h-11 w-11 place-items-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-xl">
                      {a.emoji}
                    </span>
                  ))
                : ACHIEVEMENTS.slice(0, 6).map((a) => (
                    <span key={a.id} title={`${a.title}: ${a.description}`} className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-card-hover text-xl opacity-30 grayscale">
                      {a.emoji}
                    </span>
                  ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="card mt-10 p-6">
        <h2 className="mb-4 font-bold">Activity</h2>
        {hydrated ? <Heatmap activity={state.activity} /> : <div className="shimmer h-28 rounded-xl" />}
      </section>
    </div>
  );
}

function Tile({ icon, label, value, sub, href, glow = false }: { icon: ReactNode; label: string; value: number; sub: string; href: string; glow?: boolean }) {
  return (
    <Link href={href} className={`card group p-4 transition hover:-translate-y-0.5 hover:border-line-strong ${glow ? "border-pink-500/40 shadow-lg shadow-pink-500/10" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-card-hover">{icon}</span>
        <ArrowRight size={14} className="text-subtle opacity-0 transition group-hover:opacity-100" />
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight">{value}</p>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-subtle">{sub}</p>
    </Link>
  );
}
