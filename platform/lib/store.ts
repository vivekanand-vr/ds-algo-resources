"use client";

// The single client-side store. Everything lives in localStorage:
//   algoquest:v1:state        -> progress, settings, streaks, achievements
//   algoquest:v1:code:<slug>  -> the user's saved solution for a problem
//   algoquest:v1:memo:<slug>  -> the user's personal notes for a problem
// No backend, no account. Export/Import in Settings is the backup story.

import { useSyncExternalStore } from "react";
import {
  type Achievement,
  type AppState,
  type CatalogLite,
  type Difficulty,
  type ProblemStatus,
  type Recall,
  type Settings,
  DEFAULT_SETTINGS,
  dayKey,
  emptyState,
  newlyUnlocked,
  schedule,
  totalXp,
} from "./game";

// Storage keys keep the original "algoquest" prefix so existing progress
// and backups survive the rename to O(n) Lab.
const PREFIX = "algoquest:v1:";
const STATE_KEY = `${PREFIX}state`;
const CODE_PREFIX = `${PREFIX}code:`;
const MEMO_PREFIX = `${PREFIX}memo:`;

const SERVER_STATE = emptyState();

let state: AppState = SERVER_STATE;
let loaded = false;
let catalog: CatalogLite | null = null;
const listeners = new Set<() => void>();

// ---------------------------------------------------------------------------
// Events (toasts, confetti)
// ---------------------------------------------------------------------------

export type AppEvent =
  | { type: "xp"; amount: number; reason: string }
  | { type: "achievement"; achievement: Achievement }
  | { type: "confetti" }
  | { type: "toast"; message: string; icon?: string };

const eventListeners = new Set<(event: AppEvent) => void>();

export function onAppEvent(listener: (event: AppEvent) => void) {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

export function emit(event: AppEvent) {
  for (const listener of eventListeners) listener(event);
}

// ---------------------------------------------------------------------------
// Load / save
// ---------------------------------------------------------------------------

function migrate(raw: unknown): AppState {
  const base = emptyState();
  if (!raw || typeof raw !== "object") return base;
  const parsed = raw as Partial<AppState>;
  return {
    ...base,
    ...parsed,
    version: 1,
    arcade: { ...base.arcade, ...(parsed.arcade ?? {}) },
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
  };
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    state = raw ? migrate(JSON.parse(raw)) : emptyState();
  } catch {
    state = emptyState();
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== STATE_KEY || !event.newValue) return;
    try {
      state = migrate(JSON.parse(event.newValue));
      notify();
    } catch {
      /* ignore malformed writes from other tabs */
    }
  });
}

function persist() {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    emit({ type: "toast", message: "Could not save progress: browser storage is full or blocked.", icon: "warning" });
  }
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  ensureLoaded();
  return state;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** true once the browser state has been read (false during SSR/hydration). */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function getState() {
  ensureLoaded();
  return state;
}

/**
 * Apply an update. `activity` marks the day as active (feeds the streak and
 * heatmap). XP gains and newly unlocked achievements are announced as events.
 */
function update(mutator: (draft: AppState) => AppState, options: { activity?: boolean; reason?: string } = {}) {
  ensureLoaded();
  const beforeXp = totalXp(state);
  let next = mutator(state);
  if (options.activity) {
    const today = dayKey();
    next = { ...next, activity: { ...next.activity, [today]: (next.activity[today] ?? 0) + 1 } };
  }
  const unlocked = newlyUnlocked(next, catalog);
  if (unlocked.length) {
    const achievements = { ...next.achievements };
    for (const a of unlocked) achievements[a.id] = Date.now();
    next = { ...next, achievements };
  }
  state = next;
  persist();
  notify();

  const gained = totalXp(state) - beforeXp;
  if (gained > 0 && options.reason) emit({ type: "xp", amount: gained, reason: options.reason });
  for (const achievement of unlocked) emit({ type: "achievement", achievement });
}

export function setCatalog(next: CatalogLite) {
  catalog = next;
  // Re-check catalog-dependent achievements (module completion etc.).
  ensureLoaded();
  if (newlyUnlocked(state, catalog).length) update((s) => s);
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

interface ProblemMeta {
  difficulty: Difficulty;
  module: string;
  title?: string;
}

export const actions = {
  setProblemStatus(slug: string, status: ProblemStatus | undefined, meta: ProblemMeta) {
    update(
      (s) => {
        const prev = s.problems[slug];
        const now = Date.now();
        const record = {
          ...prev,
          status,
          difficulty: meta.difficulty,
          module: meta.module,
          updatedAt: now,
        };
        if (status === "solved" && prev?.status !== "solved") {
          record.solvedAt = now;
          Object.assign(record, schedule(undefined, "good", now));
          record.reviews = prev?.reviews ?? 0;
        }
        if (status !== "solved") {
          delete record.nextReview;
          delete record.interval;
        }
        return { ...s, problems: { ...s.problems, [slug]: record } };
      },
      { activity: !!status, reason: status === "solved" ? `Solved ${meta.title ?? "a problem"}` : "Progress logged" },
    );
    if (status === "solved") emit({ type: "confetti" });
  },

  toggleBookmark(slug: string, meta: ProblemMeta) {
    update((s) => {
      const prev = s.problems[slug];
      return {
        ...s,
        problems: {
          ...s.problems,
          [slug]: { ...prev, difficulty: meta.difficulty, module: meta.module, bookmarked: !prev?.bookmarked, updatedAt: Date.now() },
        },
      };
    });
  },

  markPeeked(slug: string, meta: ProblemMeta) {
    const prev = getState().problems[slug];
    if (prev?.peeked || prev?.status === "solved") return;
    update((s) => ({
      ...s,
      problems: {
        ...s.problems,
        [slug]: { ...s.problems[slug], difficulty: meta.difficulty, module: meta.module, peeked: true, updatedAt: Date.now() },
      },
    }));
  },

  answerQuiz(slug: string, correct: boolean, meta: ProblemMeta) {
    const prev = getState().problems[slug];
    if (prev?.quiz === "correct") return;
    update(
      (s) => ({
        ...s,
        problems: {
          ...s.problems,
          [slug]: { ...s.problems[slug], difficulty: meta.difficulty, module: meta.module, quiz: correct ? "correct" : "wrong", updatedAt: Date.now() },
        },
      }),
      { activity: true, reason: "Complexity nailed" },
    );
  },

  review(slug: string, recall: Recall) {
    update(
      (s) => {
        const prev = s.problems[slug];
        if (!prev) return s;
        return { ...s, problems: { ...s.problems, [slug]: { ...prev, ...schedule(prev, recall), updatedAt: Date.now() } } };
      },
      { activity: true, reason: "Review done" },
    );
  },

  markNoteRead(noteId: string, read: boolean) {
    update(
      (s) => {
        const notes = { ...s.notes };
        if (read) notes[noteId] = { readAt: Date.now() };
        else delete notes[noteId];
        return { ...s, notes };
      },
      { activity: read, reason: "Note finished" },
    );
  },

  completeViz(slug: string) {
    if (getState().viz[slug]) return;
    update((s) => ({ ...s, viz: { ...s.viz, [slug]: { completedAt: Date.now() } } }), {
      activity: true,
      reason: "Visualizer watched",
    });
  },

  completeDaily(slug: string) {
    const today = dayKey();
    if (getState().daily[today]) return;
    update((s) => ({ ...s, daily: { ...s.daily, [today]: slug } }), { activity: true, reason: "Daily challenge" });
    emit({ type: "confetti" });
  },

  recordArcade(score: number, correct: number) {
    update(
      (s) => ({
        ...s,
        arcade: {
          quizBest: Math.max(s.arcade.quizBest, score),
          quizGames: s.arcade.quizGames + 1,
          quizCorrect: s.arcade.quizCorrect + correct,
        },
      }),
      { activity: correct > 0, reason: "Arcade run" },
    );
  },

  visit(entry: NonNullable<AppState["lastVisited"]>) {
    ensureLoaded();
    const prev = state.lastVisited;
    if (prev && prev.href === entry.href) return;
    state = { ...state, lastVisited: entry };
    persist();
    notify();
  },

  updateSettings(patch: Partial<Settings>) {
    update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
    applySettingsToDocument({ ...state.settings });
  },

  resetAll() {
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith(PREFIX)) window.localStorage.removeItem(key);
    }
    state = emptyState();
    persist();
    notify();
    applySettingsToDocument(state.settings);
  },
};

export function applySettingsToDocument(settings: Settings) {
  const root = document.documentElement;
  root.classList.toggle("dark", settings.theme === "dark");
  root.classList.toggle("reduce-motion", settings.reduceMotion);
  root.classList.toggle("no-scanlines", !settings.scanlines);
  window.dispatchEvent(new Event("algoquest:settings"));
}

// ---------------------------------------------------------------------------
// Saved code and personal notes (one key per problem)
// ---------------------------------------------------------------------------

export interface SavedCode {
  code: string;
  updatedAt: number;
}

export function loadCode(slug: string): SavedCode | null {
  try {
    const raw = window.localStorage.getItem(CODE_PREFIX + slug);
    return raw ? (JSON.parse(raw) as SavedCode) : null;
  } catch {
    return null;
  }
}

export function saveCode(slug: string, code: string) {
  try {
    window.localStorage.setItem(CODE_PREFIX + slug, JSON.stringify({ code, updatedAt: Date.now() }));
    return true;
  } catch {
    emit({ type: "toast", message: "Could not save code: browser storage is full.", icon: "warning" });
    return false;
  }
}

export function deleteCode(slug: string) {
  window.localStorage.removeItem(CODE_PREFIX + slug);
}

export function listSavedCode(): { slug: string; code: string; updatedAt: number }[] {
  const out: { slug: string; code: string; updatedAt: number }[] = [];
  for (const key of Object.keys(window.localStorage)) {
    if (!key.startsWith(CODE_PREFIX)) continue;
    try {
      const saved = JSON.parse(window.localStorage.getItem(key)!) as SavedCode;
      out.push({ slug: key.slice(CODE_PREFIX.length), ...saved });
    } catch {
      /* skip */
    }
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadMemo(slug: string) {
  return window.localStorage.getItem(MEMO_PREFIX + slug) ?? "";
}

export function saveMemo(slug: string, text: string) {
  if (text.trim()) window.localStorage.setItem(MEMO_PREFIX + slug, text);
  else window.localStorage.removeItem(MEMO_PREFIX + slug);
}

// ---------------------------------------------------------------------------
// Export / import
// ---------------------------------------------------------------------------

export function exportData() {
  const dump: Record<string, string> = {};
  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith(PREFIX)) dump[key] = window.localStorage.getItem(key)!;
  }
  return JSON.stringify({ app: "algoquest", exportedAt: new Date().toISOString(), data: dump }, null, 2);
}

export function importData(json: string) {
  const parsed = JSON.parse(json) as { app?: string; data?: Record<string, string> };
  if (parsed.app !== "algoquest" || !parsed.data) throw new Error("This file is not an O(n) Lab backup.");
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key.startsWith(PREFIX) && typeof value === "string") window.localStorage.setItem(key, value);
  }
  loaded = false;
  ensureLoaded();
  notify();
  applySettingsToDocument(state.settings);
}

export function storageUsageBytes() {
  let bytes = 0;
  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith(PREFIX)) bytes += (key.length + (window.localStorage.getItem(key)?.length ?? 0)) * 2;
  }
  return bytes;
}
