"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Brain, CalendarClock, Dices, ExternalLink, RotateCw, Shuffle } from "lucide-react";
import type { Card } from "@/lib/content/catalog";
import { useCards } from "@/lib/catalog-client";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { type Recall, isDue, schedule } from "@/lib/game";
import { DifficultyBadge } from "@/components/ui/badges";
import { IconTile } from "@/components/ui/Icon";

type Mode = { kind: "due" } | { kind: "cram"; slugs: string[] };

const RECALL: { id: Recall; label: string; hint: string; className: string }[] = [
  { id: "again", label: "Forgot", hint: "Again", className: "border-[var(--tone-bad)]/40 bg-[var(--tone-bad)]/10 text-[var(--tone-bad)] hover:bg-[var(--tone-bad)]/20" },
  { id: "hard", label: "Hard", hint: "Struggled", className: "border-[var(--tone-compare)]/40 bg-[var(--tone-compare)]/10 text-[var(--tone-compare)] hover:bg-[var(--tone-compare)]/20" },
  { id: "good", label: "Good", hint: "Recalled", className: "border-[var(--tone-window)]/40 bg-[var(--tone-window)]/10 text-[var(--tone-window)] hover:bg-[var(--tone-window)]/20" },
  { id: "easy", label: "Easy", hint: "Instant", className: "border-[var(--tone-done)]/40 bg-[var(--tone-done)]/10 text-[var(--tone-done)] hover:bg-[var(--tone-done)]/20" },
];

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ReviewDeck() {
  const cards = useCards();
  const state = useAppState();
  const hydrated = useHydrated();
  const [mode, setMode] = useState<Mode | null>(null);
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState<Record<Recall, number>>({ again: 0, hard: 0, good: 0, easy: 0 });

  const byslug = useMemo(() => new Map((cards ?? []).map((c) => [c.slug, c])), [cards]);
  const dueSlugs = useMemo(
    () =>
      Object.entries(state.problems)
        .filter(([, r]) => isDue(r))
        .sort((a, b) => (a[1].nextReview ?? 0) - (b[1].nextReview ?? 0))
        .map(([s]) => s)
        .filter((s) => byslug.has(s)),
    [state.problems, byslug],
  );
  const upcoming = useMemo(
    () =>
      Object.entries(state.problems)
        .filter(([, r]) => r.status === "solved" && r.nextReview && !isDue(r))
        .sort((a, b) => (a[1].nextReview ?? 0) - (b[1].nextReview ?? 0))
        .slice(0, 8),
    [state.problems],
  );

  // the queue is fixed when a session starts, so reviewing a card does not reshuffle it
  const [queue, setQueue] = useState<string[]>([]);

  if (!hydrated || !cards) {
    return <div className="shimmer card mt-8 h-72" />;
  }

  function start(next: Mode) {
    setMode(next);
    setQueue(next.kind === "due" ? dueSlugs : next.slugs);
    setPosition(0);
    setFlipped(false);
    setDone({ again: 0, hard: 0, good: 0, easy: 0 });
  }

  // ---- Session ------------------------------------------------------------------
  if (mode) {
    const slug = queue[position];
    const card = slug ? byslug.get(slug) : undefined;
    if (!card) {
      const total = Object.values(done).reduce((a, b) => a + b, 0);
      return (
        <div className="card animate-pop mt-8 p-10 text-center">
          <IconTile name="trophy" color="var(--accent-3)" size={88} className="mx-auto" />
          <h2 className="mt-4 text-2xl">Session complete</h2>
          <p className="mt-2 text-muted">
            {total} card{total === 1 ? "" : "s"} reviewed: {done.easy} easy, {done.good} good, {done.hard} hard, {done.again} forgotten.
          </p>
          <button onClick={() => setMode(null)} className="mt-6 rounded-xl bg-gradient-brand px-5 py-2.5 font-semibold text-white">
            Back to the deck
          </button>
        </div>
      );
    }
    const record = state.problems[card.slug];
    const scheduled = mode.kind === "due" || record?.status === "solved";
    return (
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>
            Card {position + 1} of {queue.length} {mode.kind === "cram" && <span className="text-subtle">· practice mode</span>}
          </span>
          <button onClick={() => setMode(null)} className="hover:text-fg">
            End session
          </button>
        </div>
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-gradient-brand transition-all" style={{ width: `${(position / queue.length) * 100}%` }} />
        </div>
        <Flashcard card={card} flipped={flipped} onFlip={() => setFlipped(true)} />
        {flipped && (
          <div className="animate-fade-up mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RECALL.map((r) => {
              const preview = scheduled ? schedule(record, r.id).interval : null;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    if (scheduled) actions.review(card.slug, r.id);
                    setDone((d) => ({ ...d, [r.id]: d[r.id] + 1 }));
                    setPosition((p) => p + 1);
                    setFlipped(false);
                  }}
                  className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${r.className}`}
                >
                  {r.label}
                  <span className="block text-[11px] font-medium opacity-80">{preview ? `in ${preview} day${preview === 1 ? "" : "s"}` : r.hint}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ---- Deck overview ----------------------------------------------------------
  const solvedCount = Object.values(state.problems).filter((r) => r.status === "solved").length;
  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <Brain className="text-[var(--tone-swap)]" />
          <p className="mt-3 text-4xl">{dueSlugs.length}</p>
          <p className="text-sm text-muted">due now</p>
        </div>
        <div className="card p-5">
          <CalendarClock className="text-[var(--tone-window)]" />
          <p className="mt-3 text-4xl">{solvedCount}</p>
          <p className="text-sm text-muted">cards in your deck</p>
        </div>
        <div className="card p-5">
          <RotateCw className="text-[var(--tone-done)]" />
          <p className="mt-3 text-4xl">{Object.values(state.problems).reduce((n, r) => n + (r.reviews ?? 0), 0)}</p>
          <p className="text-sm text-muted">reviews done</p>
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-4 p-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">{dueSlugs.length ? "Your reviews are ready" : "Nothing due right now"}</h2>
          <p className="text-sm text-muted">
            {dueSlugs.length
              ? "Recall the approach before flipping each card."
              : solvedCount
                ? "Come back when cards are due, or warm up with a practice round."
                : "Solve a problem and mark it solved to add your first card. Or practise with random cards now."}
          </p>
        </div>
        {dueSlugs.length > 0 && (
          <button onClick={() => start({ kind: "due" })} className="rounded-xl bg-gradient-brand px-5 py-2.5 font-semibold text-white shadow-lg shadow-accent/25">
            Review {dueSlugs.length} card{dueSlugs.length === 1 ? "" : "s"}
          </button>
        )}
        <button
          onClick={() => {
            const solved = Object.entries(state.problems).filter(([, r]) => r.status === "solved").map(([s]) => s).filter((s) => byslug.has(s));
            start({ kind: "cram", slugs: shuffle(solved).slice(0, 10) });
          }}
          disabled={solvedCount === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted hover:text-fg disabled:opacity-40"
        >
          <Shuffle size={15} /> Practise my solved cards
        </button>
        <button
          onClick={() => start({ kind: "cram", slugs: shuffle(cards.map((c) => c.slug)).slice(0, 10) })}
          className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted hover:text-fg"
        >
          <Dices size={15} /> 10 random cards
        </button>
      </div>

      {upcoming.length > 0 && (
        <div className="card p-6">
          <h2 className="font-bold">Coming up</h2>
          <div className="mt-3 divide-y divide-line">
            {upcoming.map(([slug, r]) => (
              <Link key={slug} href={`/problems/${slug}/`} className="flex items-center gap-3 py-2.5 text-sm hover:text-accent">
                <span className="flex-1 truncate font-medium">{byslug.get(slug)?.title ?? slug}</span>
                <span className="text-xs text-subtle">every ~{r.interval}d</span>
                <span className="w-28 text-right text-xs text-muted">{new Date(r.nextReview!).toLocaleDateString()}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Flashcard({ card, flipped, onFlip }: { card: Card; flipped: boolean; onFlip: () => void }) {
  return (
    <div className="card relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-brand" />
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl">{card.title}</h2>
          <DifficultyBadge difficulty={card.difficulty} />
          <Link href={`/problems/${card.slug}/`} target="_blank" className="ml-auto text-subtle hover:text-fg" title="Open problem">
            <ExternalLink size={16} />
          </Link>
        </div>
        <p className="mt-4 leading-relaxed">{card.statement}</p>
        {card.examples && <pre className="mt-4 overflow-x-auto rounded-xl bg-code p-4 font-mono text-xs leading-relaxed">{card.examples}</pre>}
      </div>
      {!flipped ? (
        <button onClick={onFlip} className="flex w-full items-center justify-center gap-2 border-t border-line bg-accent-soft/50 py-4 font-semibold text-accent transition hover:bg-accent-soft">
          <RotateCw size={16} /> I have my approach: flip the card
        </button>
      ) : (
        <div className="animate-fade-up border-t border-line bg-bg/50 p-6 sm:p-8">
          <p className="label-retro text-accent">Approach</p>
          <h3 className="mt-1 text-lg font-bold">{card.approach}</h3>
          {card.insight.length > 0 && (
            <ul className="mt-3 space-y-2 text-sm">
              {card.insight.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
          {card.steps.length > 0 && (
            <ol className="mt-4 space-y-1.5 text-sm text-muted">
              {card.steps.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-xs font-bold text-accent">{i + 1}.</span>
                  {s}
                </li>
              ))}
            </ol>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {card.time && <span className="rounded-lg bg-accent-soft px-2.5 py-1 font-mono text-xs font-bold text-accent">Time {card.time}</span>}
            {card.space && <span className="rounded-lg bg-[var(--tone-swap)]/10 px-2.5 py-1 font-mono text-xs font-bold text-[var(--tone-swap)]">Space {card.space}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
