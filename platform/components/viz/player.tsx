"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, Shuffle, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import type { Frame, Pointer, Tone } from "@/lib/viz/types";
import { actions } from "@/lib/store";

// ---------------------------------------------------------------------------
// usePlayer: drives any Frame[] timeline
// ---------------------------------------------------------------------------

export const SPEEDS = [0.5, 1, 1.5, 2, 3];

export function usePlayer<S>(frames: Frame<S>[], slug: string) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const total = frames.length;
  const atEnd = index >= total - 1;

  // A new input produces a new timeline: restart from the beginning.
  const [prevFrames, setPrevFrames] = useState(frames);
  if (prevFrames !== frames) {
    setPrevFrames(frames);
    setIndex(0);
    setPlaying(false);
  }

  // Playback stops by itself at the last frame: `running` is derived, not stored.
  const running = playing && !atEnd;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), 750 / speed);
    return () => window.clearTimeout(id);
  }, [running, index, speed, total]);

  useEffect(() => {
    if (total > 1 && atEnd) actions.completeViz(slug);
  }, [atEnd, slug, total]);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, total - 1)), [total]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const reset = useCallback(() => {
    setIndex(0);
    setPlaying(false);
  }, []);
  const toggle = useCallback(() => {
    if (atEnd) {
      setIndex(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  }, [atEnd]);

  // Keyboard: space = play/pause, arrows = step, Home/End = jump.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.closest("input, textarea, select, [contenteditable=true], .cm-editor") || event.metaKey || event.ctrlKey)) return;
      if (event.key === " ") {
        event.preventDefault();
        toggle();
      } else if (event.key === "ArrowRight") {
        setPlaying(false);
        next();
      } else if (event.key === "ArrowLeft") {
        setPlaying(false);
        prev();
      } else if (event.key === "Home") {
        event.preventDefault();
        setIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setIndex(total - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev, total]);

  return {
    index,
    frame: frames[Math.min(index, total - 1)],
    total,
    playing: running,
    atEnd,
    speed,
    setSpeed,
    next,
    prev,
    reset,
    toggle,
    seek: (i: number) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(i, total - 1)));
    },
  };
}

export type PlayerApi = ReturnType<typeof usePlayer>;

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

interface VizShellProps {
  player: PlayerApi;
  /** the drawing */
  stage: ReactNode;
  /** code lines shown on the right; frame.line highlights one */
  code?: string[];
  /** input controls shown above the stage */
  input?: ReactNode;
  /** legend chips under the stage */
  legend?: { tone: Tone; label: string }[];
  /** extra side content (stack contents, result list, ...) */
  aside?: ReactNode;
}

export function VizShell({ player, stage, code, input, legend, aside }: VizShellProps) {
  const frame = player.frame;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        {input && <div className="card p-3">{input}</div>}
        <div className="card relative overflow-hidden">
          <div className="flex min-h-[320px] items-center justify-center overflow-x-auto p-6">{stage}</div>
          {legend && legend.length > 0 && (
            <div className="flex flex-wrap gap-3 border-t border-line px-4 py-2.5 text-xs text-muted">
              {legend.map((item) => (
                <span key={item.label} className="flex items-center gap-1.5">
                  <span className={`h-3 w-3 rounded ${toneClass(item.tone)}`} />
                  {item.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div
          key={player.index}
          className="card animate-fade-up flex items-start gap-3 border-accent/30 bg-accent-soft/40 px-4 py-3"
          aria-live="polite"
        >
          <span className="mt-0.5 rounded-md bg-accent px-1.5 py-0.5 font-mono text-[11px] font-bold text-white dark:text-black">
            {player.index + 1}/{player.total}
          </span>
          <p className="text-sm leading-relaxed">{frame?.message}</p>
        </div>
        <Controls player={player} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {code && <CodePanel lines={code} active={frame?.line} />}
        {frame?.vars && Object.keys(frame.vars).length > 0 && <VarsPanel vars={frame.vars} />}
        {aside}
      </div>
    </div>
  );
}

export function Controls({ player }: { player: PlayerApi }) {
  const btn =
    "grid h-9 w-9 place-items-center rounded-lg border border-line bg-card text-muted transition hover:border-accent hover:text-fg disabled:opacity-40";
  return (
    <div className="card flex flex-wrap items-center gap-2 px-3 py-2.5">
      <button className={btn} onClick={() => player.seek(0)} disabled={player.index === 0} title="Start (Home)">
        <SkipBack size={16} />
      </button>
      <button className={btn} onClick={player.prev} disabled={player.index === 0} title="Step back (←)">
        <StepBack size={16} />
      </button>
      <button
        className="grid h-10 w-10 place-items-center rounded-full bg-gradient-brand text-white shadow-lg shadow-accent/30 transition hover:scale-105"
        onClick={player.toggle}
        title="Play / pause (Space)"
      >
        {player.playing ? <Pause size={18} /> : player.atEnd ? <RotateCcw size={18} /> : <Play size={18} className="ml-0.5" />}
      </button>
      <button className={btn} onClick={player.next} disabled={player.atEnd} title="Step forward (→)">
        <StepForward size={16} />
      </button>
      <button className={btn} onClick={() => player.seek(player.total - 1)} disabled={player.atEnd} title="End (End)">
        <SkipForward size={16} />
      </button>
      <input
        type="range"
        min={0}
        max={Math.max(0, player.total - 1)}
        value={player.index}
        onChange={(e) => player.seek(Number(e.target.value))}
        className="mx-2 min-w-[120px] flex-1 accent-[var(--accent)]"
        aria-label="Timeline"
      />
      <div className="flex items-center gap-1 rounded-lg border border-line p-0.5">
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => player.setSpeed(s)}
            className={`rounded-md px-2 py-1 font-mono text-xs transition ${player.speed === s ? "bg-accent text-white dark:text-black" : "text-muted hover:text-fg"}`}
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  );
}

export function CodePanel({ lines, active, title = "Code" }: { lines: string[]; active?: number; title?: string }) {
  const activeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wider text-subtle">{title}</div>
      <div className="max-h-[420px] overflow-auto py-2 font-mono text-[12.5px] leading-6">
        {lines.map((line, i) => (
          <div
            key={i}
            ref={i === active ? activeRef : undefined}
            className={`flex whitespace-pre px-3 transition-colors ${i === active ? "bg-accent/15 text-fg" : "text-muted"}`}
          >
            <span className={`mr-3 inline-block w-5 shrink-0 text-right ${i === active ? "text-accent" : "text-subtle/60"}`}>{i + 1}</span>
            <span className={i === active ? "font-semibold" : ""}>{line || " "}</span>
            {i === active && <span className="ml-auto pl-2 text-accent">◀</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VarsPanel({ vars }: { vars: Record<string, string | number | boolean | null> }) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-4 py-2 text-xs font-semibold uppercase tracking-wider text-subtle">Variables</div>
      <div className="grid grid-cols-2 gap-px bg-line">
        {Object.entries(vars).map(([key, value]) => (
          <div key={key} className="bg-card px-3 py-2">
            <div className="font-mono text-[11px] text-subtle">{key}</div>
            <div className="truncate font-mono text-sm font-semibold">{value === null ? "—" : String(value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared renderers
// ---------------------------------------------------------------------------

export function toneClass(tone: Tone | undefined) {
  switch (tone) {
    case "active":
      return "bg-violet-500 text-white border-violet-400";
    case "compare":
      return "bg-amber-400 text-black border-amber-300";
    case "swap":
      return "bg-pink-500 text-white border-pink-400";
    case "done":
      return "bg-emerald-500/80 text-white border-emerald-400";
    case "found":
      return "bg-emerald-400 text-black border-emerald-300 ring-4 ring-emerald-400/30";
    case "window":
      return "bg-sky-500/25 text-fg border-sky-400";
    case "bad":
      return "bg-rose-500 text-white border-rose-400";
    case "dim":
      return "bg-card text-subtle border-line opacity-40";
    default:
      return "bg-card-hover text-fg border-line-strong";
  }
}

export function toneText(tone: Tone | undefined) {
  switch (tone) {
    case "active":
      return "text-violet-500";
    case "compare":
      return "text-amber-500";
    case "swap":
      return "text-pink-500";
    case "done":
    case "found":
      return "text-emerald-500";
    case "window":
      return "text-sky-500";
    case "bad":
      return "text-rose-500";
    default:
      return "text-muted";
  }
}

interface ArrayCellsProps {
  values: (number | string)[];
  tones?: Record<number, Tone>;
  pointers?: Pointer[];
  /** shade an inclusive index range (window / search space) */
  range?: [number, number] | null;
  rangeTone?: Tone;
  showIndex?: boolean;
  cellSize?: number;
}

/** A row of array cells with pointer arrows underneath. */
export function ArrayCells({ values, tones = {}, pointers = [], range, showIndex = true, cellSize = 48 }: ArrayCellsProps) {
  const byIndex = new Map<number, Pointer[]>();
  for (const p of pointers) {
    if (p.index < 0 || p.index > values.length) continue;
    byIndex.set(p.index, [...(byIndex.get(p.index) ?? []), p]);
  }
  const slots = Math.max(values.length, ...pointers.map((p) => p.index + 1), 0);
  return (
    <div className="inline-flex flex-col items-start">
      <div className="relative flex gap-1.5">
        {range && range[0] <= range[1] && (
          <div
            className="pointer-events-none absolute -inset-y-1.5 rounded-xl border-2 border-dashed border-sky-400/70 bg-sky-400/10 transition-all duration-300"
            style={{ left: range[0] * (cellSize + 6) - 4, width: (range[1] - range[0] + 1) * (cellSize + 6) + 2 }}
          />
        )}
        {values.map((value, i) => (
          <div
            key={i}
            style={{ width: cellSize, height: cellSize }}
            className={`relative grid place-items-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-300 ${toneClass(tones[i])} ${tones[i] === "swap" ? "-translate-y-1.5" : ""}`}
          >
            {value}
          </div>
        ))}
      </div>
      {showIndex && (
        <div className="mt-1 flex gap-1.5">
          {Array.from({ length: slots }, (_, i) => (
            <div key={i} style={{ width: cellSize }} className="text-center font-mono text-[11px] text-subtle">
              {i}
            </div>
          ))}
        </div>
      )}
      {pointers.length > 0 && (
        <div className="mt-1 flex min-h-[40px] gap-1.5">
          {Array.from({ length: slots }, (_, i) => (
            <div key={i} style={{ width: cellSize }} className="flex flex-col items-center">
              {(byIndex.get(i) ?? []).map((p) => (
                <span key={p.label} className={`flex flex-col items-center font-mono text-xs font-bold leading-tight ${toneText(p.tone ?? "active")}`}>
                  <span>▲</span>
                  <span>{p.label}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Vertical bars, used by the sorting visualizer. */
export function Bars({ values, tones = {}, max }: { values: number[]; tones?: Record<number, Tone>; max?: number }) {
  const top = max ?? Math.max(1, ...values);
  return (
    <div className="flex h-64 w-full items-end justify-center gap-1">
      {values.map((v, i) => (
        <div key={i} className="flex min-w-0 flex-1 max-w-12 flex-col items-center gap-1">
          <span className="font-mono text-[10px] text-subtle">{v}</span>
          <div
            className={`w-full rounded-t-md border-2 transition-all duration-300 ${toneClass(tones[i])}`}
            style={{ height: `${Math.max(4, (v / top) * 220)}px` }}
          />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Input helpers
// ---------------------------------------------------------------------------

export function parseNumbers(text: string, { min = 1, max = 16 }: { min?: number; max?: number } = {}) {
  const nums = text
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n))
    .map((n) => Math.trunc(n));
  if (nums.length < min) return null;
  return nums.slice(0, max);
}

export function randomInts(count: number, lo: number, hi: number) {
  return Array.from({ length: count }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
}

interface InputBarProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onApply: () => void;
  onRandom?: () => void;
  error?: string | null;
  hint?: string;
  children?: ReactNode;
}

export function InputBar({ label, value, onChange, onApply, onRandom, error, hint, children }: InputBarProps) {
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <label className="text-xs font-semibold uppercase tracking-wider text-subtle">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-[180px] flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm outline-none focus:border-accent"
        spellCheck={false}
      />
      {children}
      <button type="submit" className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white dark:text-black">
        Visualize
      </button>
      {onRandom && (
        <button type="button" onClick={onRandom} className="flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-sm text-muted hover:text-fg">
          <Shuffle size={14} /> Random
        </button>
      )}
      {(error || hint) && <p className={`w-full text-xs ${error ? "text-rose-500" : "text-subtle"}`}>{error ?? hint}</p>}
    </form>
  );
}
