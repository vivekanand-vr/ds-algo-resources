// Pure gamification logic: XP, levels, streaks, spaced repetition and
// achievements. Everything is derived from the stored state so XP can never
// drift out of sync with what the user has actually done.

export type Difficulty = "easy" | "medium" | "hard";
export type ProblemStatus = "solved" | "attempted" | "revisit";

export interface ProblemRecord {
  status?: ProblemStatus;
  difficulty?: Difficulty;
  module?: string;
  bookmarked?: boolean;
  solvedAt?: number;
  updatedAt: number;
  /** spaced repetition */
  interval?: number; // days
  nextReview?: number; // epoch ms
  reviews?: number;
  /** complexity quiz on the problem page */
  quiz?: "correct" | "wrong";
  /** opened the reference solution before solving */
  peeked?: boolean;
}

export interface Settings {
  theme: "dark" | "light";
  editorFontSize: number;
  reduceMotion: boolean;
  confetti: boolean;
  scanlines: boolean;
}

export interface AppState {
  version: 1;
  problems: Record<string, ProblemRecord>;
  notes: Record<string, { readAt: number }>;
  viz: Record<string, { completedAt: number }>;
  /** YYYY-MM-DD -> number of actions that day */
  activity: Record<string, number>;
  achievements: Record<string, number>;
  /** YYYY-MM-DD -> slug completed as the daily challenge */
  daily: Record<string, string>;
  /** arcade high scores */
  arcade: { quizBest: number; quizGames: number; quizCorrect: number };
  lastVisited: { href: string; title: string; kind: "problem" | "note" | "viz"; at: number } | null;
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  editorFontSize: 14,
  reduceMotion: false,
  confetti: true,
  scanlines: true,
};

export function emptyState(): AppState {
  return {
    version: 1,
    problems: {},
    notes: {},
    viz: {},
    activity: {},
    achievements: {},
    daily: {},
    arcade: { quizBest: 0, quizGames: 0, quizCorrect: 0 },
    lastVisited: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

export function dayKey(date: Date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

// ---------------------------------------------------------------------------
// XP and levels
// ---------------------------------------------------------------------------

export const XP = {
  solved: { easy: 10, medium: 20, hard: 40 } as Record<Difficulty, number>,
  attempted: 2,
  noteRead: 15,
  vizCompleted: 10,
  quizCorrect: 5,
  daily: 25,
  achievement: 30,
};

export function totalXp(state: AppState) {
  let xp = 0;
  for (const record of Object.values(state.problems)) {
    if (record.status === "solved") xp += XP.solved[record.difficulty ?? "easy"];
    else if (record.status === "attempted" || record.status === "revisit") xp += XP.attempted;
    if (record.quiz === "correct") xp += XP.quizCorrect;
  }
  xp += Object.keys(state.notes).length * XP.noteRead;
  xp += Object.keys(state.viz).length * XP.vizCompleted;
  xp += Object.keys(state.daily).length * XP.daily;
  xp += Object.keys(state.achievements).length * XP.achievement;
  xp += state.arcade.quizCorrect * 1;
  return xp;
}

/** XP needed to *reach* a level: L1 = 0, L2 = 50, L3 = 150, L4 = 300 ... */
export function xpForLevel(level: number) {
  return 25 * level * (level - 1);
}

const TITLES: [number, string, string][] = [
  [1, "Hello, World", "terminal"],
  [2, "Loop Learner", "repeat"],
  [4, "Array Apprentice", "brackets"],
  [6, "Pointer Wrangler", "move-horizontal"],
  [8, "Recursion Ranger", "orbit"],
  [10, "Tree Climber", "tree"],
  [12, "Graph Navigator", "compass"],
  [14, "Algorithm Artisan", "palette"],
  [17, "Complexity Sage", "wand"],
  [20, "DSA Grandmaster", "crown"],
];

export function levelInfo(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const floor = xpForLevel(level);
  const ceil = xpForLevel(level + 1);
  let title = TITLES[0];
  for (const entry of TITLES) if (level >= entry[0]) title = entry;
  return {
    level,
    xp,
    intoLevel: xp - floor,
    levelSize: ceil - floor,
    progress: (xp - floor) / (ceil - floor),
    title: title[1],
    icon: title[2],
  };
}

// ---------------------------------------------------------------------------
// Streaks
// ---------------------------------------------------------------------------

export function currentStreak(activity: Record<string, number>, today = new Date()) {
  let cursor = today;
  // A streak survives until the end of the day after the last activity.
  if (!activity[dayKey(cursor)]) cursor = addDays(cursor, -1);
  let streak = 0;
  while (activity[dayKey(cursor)]) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(activity: Record<string, number>) {
  const days = Object.keys(activity).filter((k) => activity[k] > 0).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of days) {
    const date = new Date(`${key}T00:00:00`);
    if (prev && dayKey(addDays(prev, 1)) === key) run++;
    else run = 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

// ---------------------------------------------------------------------------
// Spaced repetition (a small SM-2 flavoured scheduler)
// ---------------------------------------------------------------------------

export type Recall = "again" | "hard" | "good" | "easy";

export function schedule(record: ProblemRecord | undefined, recall: Recall, now = Date.now()) {
  const prev = record?.interval ?? 0;
  let interval: number;
  switch (recall) {
    case "again":
      interval = 1;
      break;
    case "hard":
      interval = Math.max(1, Math.round(prev * 1.2) || 2);
      break;
    case "good":
      interval = Math.max(3, Math.round(prev * 2.2) || 3);
      break;
    case "easy":
      interval = Math.max(7, Math.round(prev * 3) || 7);
      break;
  }
  interval = Math.min(interval, 120);
  return {
    interval,
    nextReview: now + interval * 24 * 60 * 60 * 1000,
    reviews: (record?.reviews ?? 0) + 1,
  };
}

export function isDue(record: ProblemRecord, now = Date.now()) {
  return record.status === "solved" && record.nextReview !== undefined && record.nextReview <= now;
}

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

export interface CatalogLite {
  /** module slug -> problem slugs (judged problems only, not lessons) */
  modules: Record<string, { title: string; problems: string[] }>;
  vizCount: number;
  noteCount: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  /** lucide icon name */
  icon: string;
  tier: "bronze" | "silver" | "gold" | "legendary";
  check: (state: AppState, catalog: CatalogLite | null) => boolean;
}

function solvedSlugs(state: AppState) {
  return Object.entries(state.problems)
    .filter(([, r]) => r.status === "solved")
    .map(([slug]) => slug);
}

function solvedCount(state: AppState, difficulty?: Difficulty) {
  return Object.values(state.problems).filter(
    (r) => r.status === "solved" && (!difficulty || r.difficulty === difficulty),
  ).length;
}

function moduleComplete(state: AppState, catalog: CatalogLite | null, slug: string) {
  const mod = catalog?.modules[slug];
  if (!mod || mod.problems.length === 0) return false;
  return mod.problems.every((p) => state.problems[p]?.status === "solved");
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-blood", title: "First Blood", description: "Solve your first problem", icon: "droplet", tier: "bronze", check: (s) => solvedCount(s) >= 1 },
  { id: "warming-up", title: "Warming Up", description: "Solve 10 problems", icon: "flame", tier: "bronze", check: (s) => solvedCount(s) >= 10 },
  { id: "quarter-century", title: "Quarter Century", description: "Solve 25 problems", icon: "target", tier: "silver", check: (s) => solvedCount(s) >= 25 },
  { id: "half-century", title: "Half Century", description: "Solve 50 problems", icon: "medal", tier: "silver", check: (s) => solvedCount(s) >= 50 },
  { id: "centurion", title: "Centurion", description: "Solve 100 problems", icon: "award", tier: "gold", check: (s) => solvedCount(s) >= 100 },
  { id: "completionist", title: "Completionist", description: "Solve every problem on the site", icon: "trophy", tier: "legendary", check: (s, c) => !!c && Object.keys(c.modules).every((m) => (c.modules[m].problems.length === 0) || moduleComplete(s, c, m)) && solvedCount(s) > 0 },
  { id: "hard-hitter", title: "Hard Hitter", description: "Solve a hard problem", icon: "dumbbell", tier: "bronze", check: (s) => solvedCount(s, "hard") >= 1 },
  { id: "hard-crusher", title: "Hard Crusher", description: "Solve 10 hard problems", icon: "hammer", tier: "gold", check: (s) => solvedCount(s, "hard") >= 10 },
  { id: "bookworm", title: "Bookworm", description: "Read 5 concept notes", icon: "book-open", tier: "bronze", check: (s) => Object.keys(s.notes).length >= 5 },
  { id: "scholar", title: "Scholar", description: "Read 20 concept notes", icon: "graduation-cap", tier: "silver", check: (s) => Object.keys(s.notes).length >= 20 },
  { id: "librarian", title: "Librarian", description: "Read every note", icon: "library", tier: "gold", check: (s, c) => !!c && c.noteCount > 0 && Object.keys(s.notes).length >= c.noteCount },
  { id: "visual-learner", title: "Visual Learner", description: "Watch a visualizer to the end", icon: "eye", tier: "bronze", check: (s) => Object.keys(s.viz).length >= 1 },
  { id: "animator", title: "Animator", description: "Finish every visualizer", icon: "clapperboard", tier: "gold", check: (s, c) => !!c && c.vizCount > 0 && Object.keys(s.viz).length >= c.vizCount },
  { id: "streak-3", title: "On a Roll", description: "Keep a 3-day streak", icon: "sprout", tier: "bronze", check: (s) => longestStreak(s.activity) >= 3 },
  { id: "streak-7", title: "Week Warrior", description: "Keep a 7-day streak", icon: "zap", tier: "silver", check: (s) => longestStreak(s.activity) >= 7 },
  { id: "streak-30", title: "Unstoppable", description: "Keep a 30-day streak", icon: "rocket", tier: "legendary", check: (s) => longestStreak(s.activity) >= 30 },
  { id: "daily-3", title: "Daily Driver", description: "Complete 3 daily challenges", icon: "calendar-check", tier: "bronze", check: (s) => Object.keys(s.daily).length >= 3 },
  { id: "big-o", title: "Big-O Brain", description: "Answer 10 complexity questions right", icon: "brain", tier: "silver", check: (s) => Object.values(s.problems).filter((r) => r.quiz === "correct").length + s.arcade.quizCorrect >= 10 },
  { id: "arcade-10", title: "Arcade Ace", description: "Score 10+ in one Complexity Arcade run", icon: "gamepad", tier: "silver", check: (s) => s.arcade.quizBest >= 10 },
  { id: "honest", title: "No Peeking", description: "Solve 5 problems without opening the solution first", icon: "eye-off", tier: "silver", check: (s) => Object.values(s.problems).filter((r) => r.status === "solved" && !r.peeked).length >= 5 },
  { id: "reviewer", title: "Memory Palace", description: "Complete 10 spaced-repetition reviews", icon: "rotate-cw", tier: "silver", check: (s) => Object.values(s.problems).reduce((n, r) => n + (r.reviews ?? 0), 0) >= 10 },
  { id: "night-owl", title: "Night Owl", description: "Solve a problem between midnight and 4 AM", icon: "moon", tier: "bronze", check: (s) => Object.values(s.problems).some((r) => r.solvedAt !== undefined && new Date(r.solvedAt).getHours() < 4) },
  { id: "arrays-done", title: "Array Master", description: "Finish the Arrays module", icon: "brackets", tier: "gold", check: (s, c) => moduleComplete(s, c, "arrays") },
  { id: "bs-done", title: "Needle Finder", description: "Finish the Binary Search module", icon: "crosshair", tier: "gold", check: (s, c) => moduleComplete(s, c, "binary-search") },
  { id: "ll-done", title: "Chain Gang", description: "Finish the Linked List module", icon: "link", tier: "gold", check: (s, c) => moduleComplete(s, c, "linked-list") },
  { id: "rec-done", title: "Inception", description: "Finish the Recursion module", icon: "orbit", tier: "gold", check: (s, c) => moduleComplete(s, c, "recursion") },
  { id: "trees-done", title: "Arborist", description: "Finish the Binary Trees module", icon: "tree", tier: "gold", check: (s, c) => moduleComplete(s, c, "binary-trees") },
  { id: "graphs-done", title: "Cartographer", description: "Finish the Graphs module", icon: "map", tier: "gold", check: (s, c) => moduleComplete(s, c, "graphs") },
  { id: "polyglot", title: "Explorer", description: "Solve a problem in 5 different modules", icon: "compass", tier: "silver", check: (s) => new Set(Object.values(s.problems).filter((r) => r.status === "solved" && r.module).map((r) => r.module)).size >= 5 },
];

export function newlyUnlocked(state: AppState, catalog: CatalogLite | null) {
  return ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.check(state, catalog));
}

export { solvedSlugs, solvedCount };
