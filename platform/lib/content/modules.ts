// Presentation metadata for each repo module, keyed by module number.
// Folders are discovered from disk (lib/content/load.ts); a new
// "Module 16-Something" folder shows up automatically with fallback styling.

import type { Difficulty } from "../game";

export interface ModuleStyle {
  slug: string;
  /** lucide icon name, see components/ui/Icon.tsx */
  icon: string;
  /** tailwind gradient stops used on cards and headers */
  gradient: string;
  /** hex color for rings / charts */
  color: string;
  blurb: string;
}

export const MODULE_STYLES: Record<number, ModuleStyle> = {
  1: { slug: "fundamentals", icon: "blocks", gradient: "from-[#9d8cff] to-[#4d7cff]", color: "#9d8cff", blurb: "Patterns, math building blocks and your first recursive functions." },
  2: { slug: "sorting", icon: "chart-column", gradient: "from-[#05d9e8] to-[#4d7cff]", color: "#05d9e8", blurb: "Bubble, selection, insertion, merge and quick sort, and why each behaves as it does." },
  3: { slug: "arrays", icon: "brackets", gradient: "from-[#ff2a6d] to-[#b967ff]", color: "#ff2a6d", blurb: "Prefix sums, Kadane, two pointers, Boyer–Moore: the toolkit every other topic builds on." },
  4: { slug: "binary-search", icon: "crosshair", gradient: "from-[#ffd319] to-[#ff901f]", color: "#ffd319", blurb: "Halve the search space: on arrays, on rotated arrays, on 2D grids and on the answer itself." },
  5: { slug: "strings", icon: "type", gradient: "from-[#2de2a6] to-[#05d9e8]", color: "#2de2a6", blurb: "Character counting, palindromes, parsing and KMP pattern matching." },
  6: { slug: "linked-list", icon: "link", gradient: "from-[#ff3df5] to-[#ff2a6d]", color: "#ff3df5", blurb: "Pointer rewiring, dummy nodes, doubly linked lists and the tortoise & hare." },
  7: { slug: "recursion", icon: "orbit", gradient: "from-[#b967ff] to-[#ff3df5]", color: "#b967ff", blurb: "Trust the recursion: subsequences, backtracking and pruning the search tree." },
  8: { slug: "bit-manipulation", icon: "binary", gradient: "from-[#ffd319] to-[#2de2a6]", color: "#ffd319", blurb: "AND, OR, XOR and shifts: masks, set-bit tricks, sieves and fast power." },
  9: { slug: "stacks-queues", icon: "layers", gradient: "from-[#ff901f] to-[#ff2a6d]", color: "#ff901f", blurb: "Build them from scratch, convert expressions, and master the monotonic stack." },
  10: { slug: "sliding-window", icon: "scan", gradient: "from-[#05d9e8] to-[#b967ff]", color: "#05d9e8", blurb: "Grow right, shrink left: windows that turn O(n²) scans into O(n)." },
  11: { slug: "heaps", icon: "triangle", gradient: "from-[#2de2a6] to-[#ffd319]", color: "#2de2a6", blurb: "Priority queues and the k-th largest / smallest family." },
  12: { slug: "greedy", icon: "coins", gradient: "from-[#ffd319] to-[#ff3df5]", color: "#ffd319", blurb: "Take the locally best choice, and learn when that is provably enough." },
  13: { slug: "binary-trees", icon: "network", gradient: "from-[#2de2a6] to-[#4d7cff]", color: "#2de2a6", blurb: "Traversals, views, heights, paths and building trees back from their traversals." },
  14: { slug: "bst", icon: "git-branch", gradient: "from-[#05d9e8] to-[#2de2a6]", color: "#05d9e8", blurb: "Ordered trees: search, insert, delete, validate and iterate in sorted order." },
  15: { slug: "graphs", icon: "waypoints", gradient: "from-[#b967ff] to-[#05d9e8]", color: "#b967ff", blurb: "Representations, BFS and DFS, components, grids and cycle detection." },
};

export const REFERENCE_COLLECTIONS = [
  {
    slug: "analysis",
    folder: "Analysis of algorithms",
    title: "Analysis of Algorithms",
    icon: "sigma",
    gradient: "from-[#4d7cff] to-[#b967ff]",
    color: "#4d7cff",
    blurb: "Asymptotic notation, recurrences, the master theorem and complexity classes: the theory track.",
  },
  {
    slug: "cpp-stl",
    folder: "C++ Data Structures",
    title: "C++ STL Reference",
    icon: "boxes",
    gradient: "from-[#ff2a6d] to-[#ff901f]",
    color: "#ff2a6d",
    blurb: "vector, string, map, set, stack, queue, deque, priority_queue: member functions, complexities and pitfalls.",
  },
];

export function fallbackStyle(number: number, name: string): ModuleStyle {
  return {
    slug: kebab(name),
    icon: "puzzle",
    gradient: "from-[#b967ff] to-[#ff2a6d]",
    color: "#b967ff",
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
