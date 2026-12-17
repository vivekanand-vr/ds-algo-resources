// Presentation metadata for each repo module, keyed by module number.
// Folders are discovered from disk (lib/content/load.ts); a new
// "Module 16-Something" folder shows up automatically with fallback styling.

import type { Difficulty } from "../game";

export interface ModuleStyle {
  slug: string;
  emoji: string;
  /** tailwind gradient stops used on cards and headers */
  gradient: string;
  /** hex color for rings / charts */
  color: string;
  blurb: string;
}

export const MODULE_STYLES: Record<number, ModuleStyle> = {
  1: { slug: "fundamentals", emoji: "🧱", gradient: "from-slate-400 to-zinc-600", color: "#94a3b8", blurb: "Patterns, math building blocks and your first recursive functions." },
  2: { slug: "sorting", emoji: "🔀", gradient: "from-sky-400 to-blue-600", color: "#38bdf8", blurb: "Bubble, selection, insertion, merge and quick sort, and why each behaves as it does." },
  3: { slug: "arrays", emoji: "📦", gradient: "from-violet-400 to-purple-600", color: "#a78bfa", blurb: "Prefix sums, Kadane, two pointers, Boyer–Moore: the toolkit every other topic builds on." },
  4: { slug: "binary-search", emoji: "🎯", gradient: "from-amber-300 to-orange-500", color: "#fbbf24", blurb: "Halve the search space: on arrays, on rotated arrays, on 2D grids and on the answer itself." },
  5: { slug: "strings", emoji: "🔤", gradient: "from-teal-300 to-emerald-600", color: "#2dd4bf", blurb: "Character counting, palindromes, parsing and KMP pattern matching." },
  6: { slug: "linked-list", emoji: "🔗", gradient: "from-pink-400 to-rose-600", color: "#f472b6", blurb: "Pointer rewiring, dummy nodes, doubly linked lists and the tortoise & hare." },
  7: { slug: "recursion", emoji: "🌀", gradient: "from-fuchsia-400 to-purple-700", color: "#e879f9", blurb: "Trust the recursion: subsequences, backtracking and pruning the search tree." },
  8: { slug: "bit-manipulation", emoji: "💡", gradient: "from-yellow-300 to-amber-600", color: "#facc15", blurb: "AND, OR, XOR and shifts: masks, set-bit tricks, sieves and fast power." },
  9: { slug: "stacks-queues", emoji: "🥞", gradient: "from-orange-400 to-red-600", color: "#fb923c", blurb: "Build them from scratch, convert expressions, and master the monotonic stack." },
  10: { slug: "sliding-window", emoji: "🪟", gradient: "from-cyan-300 to-sky-600", color: "#22d3ee", blurb: "Grow right, shrink left: windows that turn O(n²) scans into O(n)." },
  11: { slug: "heaps", emoji: "⛰️", gradient: "from-lime-300 to-green-600", color: "#a3e635", blurb: "Priority queues and the k-th largest / smallest family." },
  12: { slug: "greedy", emoji: "🤑", gradient: "from-emerald-300 to-green-700", color: "#34d399", blurb: "Take the locally best choice, and learn when that is provably enough." },
  13: { slug: "binary-trees", emoji: "🌳", gradient: "from-green-400 to-emerald-700", color: "#4ade80", blurb: "Traversals, views, heights, paths and building trees back from their traversals." },
  14: { slug: "bst", emoji: "🌲", gradient: "from-emerald-400 to-teal-700", color: "#10b981", blurb: "Ordered trees: search, insert, delete, validate and iterate in sorted order." },
  15: { slug: "graphs", emoji: "🕸️", gradient: "from-indigo-400 to-violet-700", color: "#818cf8", blurb: "Representations, BFS and DFS, components, grids and cycle detection." },
};

export const REFERENCE_COLLECTIONS = [
  {
    slug: "analysis",
    folder: "Analysis of algorithms",
    title: "Analysis of Algorithms",
    emoji: "📐",
    gradient: "from-blue-400 to-indigo-700",
    color: "#60a5fa",
    blurb: "Asymptotic notation, recurrences, the master theorem and complexity classes: the theory track.",
  },
  {
    slug: "cpp-stl",
    folder: "C++ Data Structures",
    title: "C++ STL Reference",
    emoji: "🧰",
    gradient: "from-rose-400 to-pink-700",
    color: "#fb7185",
    blurb: "vector, string, map, set, stack, queue, deque, priority_queue: member functions, complexities and pitfalls.",
  },
];

export function fallbackStyle(number: number, name: string): ModuleStyle {
  return {
    slug: kebab(name),
    emoji: "🧩",
    gradient: "from-violet-400 to-fuchsia-600",
    color: "#c084fc",
    blurb: `Module ${number}: ${name}.`,
  };
}

/** Section folder -> difficulty. Explicit names first, then keywords. */
const SECTION_DIFFICULTY: Record<string, Difficulty> = {
  "bs on 1d arrays": "easy",
  "bs on 2d arrays": "medium",
  "bs on answers": "hard",
  "subsequences pattern": "medium",
  "try all combos": "hard",
  conversions: "medium",
  "monotonic stack & queue": "medium",
  "advanced math": "medium",
  "singly linked list": "easy",
  "doubly linked list": "easy",
  "bfs & dfs traversals": "medium",
  traversals: "easy",
  learning: "easy",
  concepts: "easy",
  patterns: "easy",
  math: "easy",
  recursion: "easy",
};

export function sectionDifficulty(sectionName: string): Difficulty {
  const key = sectionName.toLowerCase();
  if (SECTION_DIFFICULTY[key]) return SECTION_DIFFICULTY[key];
  if (/hard/.test(key)) return "hard";
  if (/medium/.test(key)) return "medium";
  if (/easy|basic/.test(key)) return "easy";
  return "medium";
}

export function kebab(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\+\+/g, "pp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function titleCase(snake: string) {
  const small = new Set(["a", "an", "and", "of", "in", "to", "the", "on", "with", "from", "by", "for", "at", "or"]);
  const upper = new Set(["ll", "dll", "bst", "lca", "lru", "ii", "iii", "iv", "bfs", "dfs", "2d", "xor", "gcd", "lcm", "lps", "kmp"]);
  return snake
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (upper.has(lower)) return lower.toUpperCase();
      if (i > 0 && small.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
