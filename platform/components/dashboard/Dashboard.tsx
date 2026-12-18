"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Flame, Gamepad2, Play, Sparkles, Swords, Target, Trophy } from "lucide-react";
import { useAppState, useHydrated } from "@/lib/store";
import { ACHIEVEMENTS, currentStreak, dayKey, isDue, levelInfo, longestStreak, totalXp } from "@/lib/game";
import { dailyProblem, useCatalog } from "@/lib/catalog-client";
import { DifficultyBadge, ProgressRing } from "@/components/ui/badges";
import { Icon, IconTile } from "@/components/ui/Icon";
import { SITE } from "@/lib/site";
import { Heatmap } from "./Heatmap";

export interface DashboardModule {
  slug: string;
  number: number;
  title: string;
  icon: string;
  color: string;
  gradient: string;
  blurb: string;
  problems: string[];
  notes: string[];
}

interface VizLite {
  slug: string;
  title: string;
  icon: string;
  description: string;
}

function greeting(hour: number) {
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * The synthwave horizon: a striped sun sinking behind the horizon line, with
 * a scrolling neon grid floor below it. `horizon` is the distance of the
 * horizon line from the bottom of the parent (CSS length).
 */
function Horizon({ horizon = "36%", sun = 340, className = "" }: { horizon?: string; sun?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {/* sky part: the sun is clipped at the horizon so only its top rises above it */}
      <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ bottom: horizon }}>
        <div className="synth-sun absolute left-1/2 -translate-x-1/2" style={{ width: sun, bottom: -sun * 0.32 }} />
      </div>
      <div
        className="absolute inset-x-[-50%] bottom-0 origin-bottom [animation:grid-scroll_1.6s_linear_infinite] [background-image:linear-gradient(var(--grid-line)_2px,transparent_2px),linear-gradient(90deg,var(--grid-line)_2px,transparent_2px)] [background-size:56px_56px] [transform:perspective(260px)_rotateX(60deg)]"
        style={{ height: horizon, maskImage: "linear-gradient(180deg, transparent, #000 35%)" }}
      />
      <div className="absolute inset-x-0 h-px bg-accent shadow-[0_0_24px_4px_var(--accent)]" style={{ bottom: horizon }} />
    </div>
  );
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
  const dailyModule = daily ? catalog?.modules.find((m) => m.slug === daily.m) : undefined;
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
        <section className="card relative overflow-hidden border-accent/40 p-8 sm:p-12">
          <Horizon horizon="230px" sun={320} />
          <div className="relative z-10 flex flex-col items-center text-center">
            <span className="label-retro inline-flex items-center gap-2 rounded border border-accent-2/50 bg-accent-2/10 px-3 py-1 text-accent-2">
              <Sparkles size={12} /> Free · runs in your browser · no account
            </span>
            <h1 className="mt-6 font-logo text-5xl leading-[1.05] text-chrome sm:text-7xl">{SITE.name}</h1>
            <p className="mt-3 font-display text-lg uppercase tracking-[0.3em] neon sm:text-2xl">Learn DSA by playing</p>
            <p className="mt-6 max-w-xl text-lg text-muted">
              {modules.length} stages, {totalProblems} problems with step-by-step dry runs, {viz.length} interactive visualizers and an
              editor that remembers your solutions. Earn XP, keep your streak, unlock badges.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/learn/" className="btn-neon animate-glow px-6 py-3 text-sm">
                Press start <ArrowRight size={16} />
              </Link>
              <Link href="/visualize/" className="btn-ghost bg-bg/60 px-5 py-3 font-semibold backdrop-blur">
                <Play size={15} /> Watch a visualizer
              </Link>
            </div>
          </div>
          <div className="h-[190px]" aria-hidden />
          <div className="relative z-10 mx-auto grid max-w-3xl grid-cols-2 gap-3 pb-2 md:grid-cols-4">
            {[
              { icon: "book-open", label: "Read", text: "Concept notes with worked traces", href: "/learn/", color: "var(--accent-2)" },
              { icon: "sparkles", label: "Watch", text: "Step-through animated algorithms", href: "/visualize/", color: "var(--accent)" },
              { icon: "swords", label: "Solve", text: "Editor, hints, dry runs, solutions", href: "/problems/", color: "var(--accent-3)" },
              { icon: "brain", label: "Remember", text: "Spaced-repetition review deck", href: "/review/", color: "var(--accent-4)" },
            ].map((f, i) => (
              <Link
                key={f.label}
                href={f.href}
                className="card card-hover animate-fade-up bg-bg/70 p-4 text-left hover:-translate-y-0.5"
                style={{ animationDelay: `${300 + i * 90}ms` }}
              >
                <IconTile name={f.icon} color={f.color} size={36} />
                <p className="mt-3 font-display text-xs uppercase tracking-wider">{f.label}</p>
                <p className="mt-1 text-xs text-muted">{f.text}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="card relative overflow-hidden border-accent/40 p-6 sm:p-8">
            <Horizon horizon="30%" sun={300} className="opacity-30" />
            <div className="relative">
              <p className="label-retro text-accent-2">
                {greeting(new Date().getHours())} · Player 1
              </p>
              <h1 className="mt-2 flex items-center gap-3 text-3xl sm:text-4xl">
                <IconTile name={level.icon} size={44} color="var(--accent-3)" />
                <span className="drop-shadow-[0_0_16px_color-mix(in_oklab,var(--accent)_55%,transparent)]">{level.title}</span>
              </h1>
              <div className="mt-6 flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-md border border-accent bg-bg/70 glow">
                  <span className="label-retro text-[9px] text-subtle">LV</span>
                  <span className="-mt-1 font-display text-2xl neon">{level.level}</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-accent-3">SCORE {String(xp).padStart(6, "0")}</span>
                    <span className="text-subtle">
                      {level.levelSize - level.intoLevel} XP to LV {level.level + 1}
                    </span>
                  </div>
                  <div className="mt-2 flex h-4 gap-[3px] rounded-sm border border-line bg-bg/70 p-[3px]">
                    {Array.from({ length: 20 }, (_, i) => (
                      <span
                        key={i}
                        className={`flex-1 rounded-[1px] transition-all duration-500 ${i < Math.round(level.progress * 20) ? "bg-gradient-brand shadow-[0_0_6px_var(--accent)]" : "bg-line/50"}`}
                        style={{ transitionDelay: `${i * 30}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              {state.lastVisited && (
                <Link
                  href={state.lastVisited.href}
                  className="group mt-6 flex items-center gap-3 rounded-md border border-line bg-bg/70 p-4 backdrop-blur transition hover:border-accent-2 hover:shadow-[0_0_20px_-6px_var(--accent-2)]"
                >
                  <IconTile name="play" color="var(--accent-2)" size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="label-retro block text-subtle">Continue</span>
                    <span className="block truncate font-semibold">{state.lastVisited.title}</span>
                  </span>
                  <ArrowRight size={18} className="text-subtle transition group-hover:translate-x-1 group-hover:text-accent-2" />
                </Link>
              )}
            </div>
          </div>

          {/* Daily challenge */}
          <div className={`card relative overflow-hidden p-6 ${dailyDone ? "border-[var(--tone-done)]/60" : "border-accent-3/60 shadow-[0_0_30px_-12px_var(--accent-3)]"}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-accent-3/15 via-accent/10 to-transparent" />
            <div className="relative flex h-full flex-col">
              <p className="label-retro flex items-center gap-2 text-accent-3">
                <Target size={13} /> Daily challenge
              </p>
              {daily ? (
                <>
                  <h2 className="mt-4 text-xl">{daily.t}</h2>
                  <div className="mt-3 flex items-center gap-2">
                    <DifficultyBadge difficulty={daily.d} />
                    {dailyModule && (
                      <span className="label-retro flex items-center gap-1 text-subtle">
                        <Icon name={dailyModule.icon} size={12} style={{ color: dailyModule.color }} /> {dailyModule.title}
                      </span>
                    )}
                  </div>
                  {daily.x && <p className="mt-3 line-clamp-2 text-sm text-muted">Hint: think {daily.x}.</p>}
                  <div className="mt-auto pt-5">
                    <Link
                      href={`/problems/${daily.s}/`}
                      className={dailyDone ? "btn-ghost w-full px-4 py-2.5 text-sm font-semibold" : "btn-neon w-full px-4 py-2.5 text-xs"}
                    >
                      {dailyDone ? "Cleared. Come back tomorrow" : "Take it on · +25 XP"}
                    </Link>
                  </div>
                </>
              ) : (
                <div className="shimmer mt-3 h-24 rounded-md" />
              )}
            </div>
          </div>
        </section>
      )}

      {/* Stat tiles */}
      <section className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile icon={<Flame />} color="var(--accent-3)" label="Day streak" value={hydrated ? streak : 0} sub={`best ${hydrated ? best : 0}`} href="/progress/" />
        <Tile icon={<Swords />} color="var(--accent)" label="Problems solved" value={hydrated ? solved : 0} sub={`of ${totalProblems}`} href="/problems/" />
        <Tile icon={<BookOpen />} color="var(--accent-2)" label="Notes read" value={hydrated ? notesRead : 0} sub={`of ${totalNotes}`} href="/learn/" />
        <Tile
          icon={<Brain />}
          color="var(--accent-4)"
          label="Reviews due"
          value={hydrated ? due : 0}
          sub={due ? "your deck is waiting" : "all caught up"}
          href="/review/"
          glow={hydrated && due > 0}
        />
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Modules */}
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl">Stage select</h2>
            <Link href="/learn/" className="label-retro text-accent-2 hover:underline">
              Full roadmap →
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
                  data-reveal
                  className={`card card-hover group flex items-center gap-4 p-4 hover:-translate-y-0.5 ${isNext ? "border-accent shadow-[0_0_24px_-8px_var(--accent)]" : ""}`}
                >
                  <ProgressRing value={value} size={52} stroke={4} color={m.color}>
                    <Icon name={m.icon} size={20} style={{ color: m.color, filter: `drop-shadow(0 0 4px ${m.color})` }} className="transition group-hover:scale-110" />
                  </ProgressRing>
                  <span className="min-w-0 flex-1">
                    <span className="label-retro block text-[10px]" style={{ color: m.color }}>
                      Stage {String(m.number).padStart(2, "0")}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{m.title}</span>
                      {isNext && <span className="animate-blink rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[9px] uppercase text-white">Up next</span>}
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-subtle">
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
            <Link href={`/visualize/${spotlight.slug}/`} className="card card-hover group relative block overflow-hidden p-5" data-reveal>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-brand opacity-15 blur-2xl transition group-hover:opacity-35" />
              <p className="label-retro relative text-accent">Visualizer spotlight</p>
              <div className="relative mt-3 flex items-center gap-3">
                <IconTile name={spotlight.icon} size={44} className="transition group-hover:scale-110" />
                <span className="font-display text-sm uppercase tracking-wider">{spotlight.title}</span>
              </div>
              <p className="relative mt-3 text-sm text-muted">{spotlight.description}</p>
            </Link>
          )}

          <Link href="/arcade/" className="card card-hover group relative block overflow-hidden border-accent-2/40 p-5" data-reveal>
            <div className="absolute inset-0 bg-gradient-to-br from-accent-2/15 to-accent-4/10" />
            <p className="label-retro relative flex items-center gap-2 text-accent-2">
              <Gamepad2 size={13} /> Complexity Arcade
            </p>
            <p className="relative mt-2 font-display text-sm uppercase tracking-wider">Insert coin</p>
            <p className="relative mt-1 text-sm text-muted">Guess the Big-O against the clock.</p>
            <p className="relative mt-3 font-mono text-xs text-accent-3">HI-SCORE {String(hydrated ? state.arcade.quizBest : 0).padStart(4, "0")}</p>
          </Link>

          <div className="card p-5" data-reveal>
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-display text-sm uppercase tracking-wider">
                <Trophy size={15} className="text-accent-3" /> Achievements
              </p>
              <Link href="/progress/" className="font-mono text-xs text-muted hover:text-accent-2">
                {hydrated ? unlocked.length : 0}/{ACHIEVEMENTS.length} →
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {hydrated && unlocked.length > 0
                ? unlocked.slice(0, 8).map((a) => (
                    <span key={a.id} title={`${a.title}: ${a.description}`}>
                      <IconTile name={a.icon} color="var(--accent-3)" size={40} />
                    </span>
                  ))
                : ACHIEVEMENTS.slice(0, 6).map((a) => (
                    <span key={a.id} title={`${a.title}: ${a.description}`} className="grid h-10 w-10 place-items-center rounded-md border border-line text-subtle opacity-40">
                      <Icon name={a.icon} size={18} />
                    </span>
                  ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="card mt-12 p-6" data-reveal>
        <h2 className="mb-4 font-display text-sm uppercase tracking-wider">Activity log</h2>
        {hydrated ? <Heatmap activity={state.activity} /> : <div className="shimmer h-28 rounded-md" />}
      </section>
    </div>
  );
}

function Tile({
  icon,
  color,
  label,
  value,
  sub,
  href,
  glow = false,
}: {
  icon: ReactNode;
  color: string;
  label: string;
  value: number;
  sub: string;
  href: string;
  glow?: boolean;
}) {
  return (
    <Link
      href={href}
      data-reveal
      className={`card card-hover group relative overflow-hidden p-4 hover:-translate-y-0.5 ${glow ? "border-accent-4 shadow-[0_0_24px_-6px_var(--accent-4)]" : ""}`}
    >
      <div className="absolute inset-x-0 top-0 h-[2px]" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-md border [&>svg]:h-[18px] [&>svg]:w-[18px]" style={{ color, borderColor: `color-mix(in oklab, ${color} 50%, transparent)` }}>
          {icon}
        </span>
        <ArrowRight size={14} className="text-subtle opacity-0 transition group-hover:opacity-100" />
      </div>
      <p className="mt-3 font-display text-3xl" style={{ color, textShadow: `0 0 16px ${color}` }}>
        {value}
      </p>
      <p className="label-retro mt-1 text-fg">{label}</p>
      <p className="text-xs text-subtle">{sub}</p>
    </Link>
  );
}
