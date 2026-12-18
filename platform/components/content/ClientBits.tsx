"use client";

// Small client islands that overlay the user's local progress on otherwise
// static, build-time rendered pages.

import { useEffect, useState } from "react";
import { Bookmark, Check, CheckCircle2 } from "lucide-react";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { ProgressBar, ProgressRing, StatusIcon } from "@/components/ui/badges";
import { Icon } from "@/components/ui/Icon";

export function useSolvedCount(slugs: string[]) {
  const state = useAppState();
  return slugs.filter((s) => state.problems[s]?.status === "solved").length;
}

export function SolvedCount({ slugs, className = "" }: { slugs: string[]; className?: string }) {
  const solved = useSolvedCount(slugs);
  return (
    <span className={className}>
      {solved}/{slugs.length}
    </span>
  );
}

export function ModuleRing({ slugs, color, size = 52, icon }: { slugs: string[]; color: string; size?: number; icon?: string }) {
  const solved = useSolvedCount(slugs);
  const hydrated = useHydrated();
  const value = slugs.length && hydrated ? solved / slugs.length : 0;
  return (
    <ProgressRing value={value} size={size} stroke={size > 60 ? 6 : 4} color={color}>
      {icon ? <Icon name={icon} size={Math.round(size * 0.4)} style={{ color, filter: `drop-shadow(0 0 4px ${color})` }} /> : <span className="font-mono">{Math.round(value * 100)}%</span>}
    </ProgressRing>
  );
}

export function ModuleBar({ slugs, color }: { slugs: string[]; color: string }) {
  const solved = useSolvedCount(slugs);
  return (
    <div className="flex items-center gap-2">
      <ProgressBar value={slugs.length ? solved / slugs.length : 0} color={color} className="flex-1" />
      <span className="font-mono text-[11px] text-subtle">
        {solved}/{slugs.length}
      </span>
    </div>
  );
}

export function ProblemStatus({ slug, size }: { slug: string; size?: number }) {
  const state = useAppState();
  const record = state.problems[slug];
  return (
    <span className="inline-flex items-center gap-1">
      <StatusIcon status={record?.status} size={size} />
      {record?.bookmarked && <Bookmark size={12} className="fill-[var(--tone-compare)] text-[var(--tone-compare)]" />}
    </span>
  );
}

export function NoteReadMark({ id }: { id: string }) {
  const state = useAppState();
  if (!state.notes[id]) return null;
  return <CheckCircle2 size={16} className="shrink-0 text-[var(--tone-done)]" aria-label="Read" />;
}

export function NotesReadCount({ ids }: { ids: string[] }) {
  const state = useAppState();
  return (
    <>
      {ids.filter((id) => state.notes[id]).length}/{ids.length}
    </>
  );
}

export function VizDoneMark({ slug }: { slug: string }) {
  const state = useAppState();
  if (!state.viz[slug]) return null;
  return (
    <span className="label-retro inline-flex items-center gap-1 rounded border border-[var(--tone-done)]/50 bg-[var(--tone-done)]/10 px-2 py-0.5 text-[var(--tone-done)]">
      <Check size={11} /> watched
    </span>
  );
}

export function TrackVisit({ href, title, kind }: { href: string; title: string; kind: "problem" | "note" | "viz" }) {
  useEffect(() => {
    actions.visit({ href, title, kind, at: Date.now() });
  }, [href, title, kind]);
  return null;
}

/** Thin bar at the top of the page showing how far the user has scrolled. */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="fixed inset-x-0 top-14 z-30 h-0.5">
      <div className="h-full bg-gradient-brand shadow-[0_0_10px_var(--accent)] transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
    </div>
  );
}
