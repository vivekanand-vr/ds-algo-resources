import type { VizMeta } from "./types";

// Metadata for every visualizer. The matching component lives in
// components/viz/algorithms/<slug>.tsx and is wired up in
// components/viz/VizLoader.tsx.

export const VISUALIZERS: VizMeta[] = [
  {
    slug: "sorting",
    title: "Sorting Race",
    icon: "chart-column",
    module: "sorting",
    description: "Watch bubble, selection, insertion, merge and quick sort compare and swap, one step at a time.",
    tags: ["bubble", "selection", "insertion", "merge", "quick"],
    relatedProblems: "sort",
    difficulty: "easy",
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    icon: "crosshair",
    module: "binary-search",
    description: "Halve the search space with low, mid and high until the target is found (or proven missing).",
    tags: ["divide", "sorted", "lower bound"],
    relatedProblems: "^(binary-search|search-insert|find-floor|find-ceil|first-last|lower|upper)",
    relatedNotes: ["binary-search/binary-search-fundamentals", "binary-search/bounds-floor-and-ceil"],
    difficulty: "easy",
  },
  {
    slug: "two-pointers",
    title: "Two Pointers",
    icon: "move-horizontal",
    module: "arrays",
    description: "Find a pair with a target sum in a sorted array by squeezing pointers from both ends.",
    tags: ["opposite ends", "sorted", "pair sum"],
    relatedProblems: "(two-sum|three-sum|four-sum|pair-sum)",
    relatedNotes: ["arrays/two-pointers", "sliding-window/two-pointers"],
    difficulty: "easy",
  },
  {
    slug: "sliding-window",
    title: "Sliding Window",
    icon: "scan",
    module: "sliding-window",
    description: "Grow the window on the right, shrink it on the left: the longest substring without repeating characters.",
    tags: ["variable window", "hash set", "strings"],
    relatedProblems: "(longest-substring|window|max-consecutive-ones|fruits)",
    relatedNotes: ["sliding-window/sliding-window"],
    difficulty: "medium",
  },
  {
    slug: "kadane",
    title: "Kadane's Algorithm",
    icon: "trending-up",
    module: "arrays",
    description: "Extend or restart: the running sum that finds the maximum subarray in one pass.",
    tags: ["dp", "max subarray", "running sum"],
    relatedProblems: "(max-subarray|maximum-product)",
    relatedNotes: ["arrays/kadanes-algorithm"],
    difficulty: "easy",
  },
  {
    slug: "dutch-flag",
    title: "Dutch National Flag",
    icon: "flag",
    module: "arrays",
    description: "Sort 0s, 1s and 2s in a single pass with three pointers: low, mid and high.",
    tags: ["three pointers", "partition", "in-place"],
    relatedProblems: "(sort-colors|sort-linked-list-with-0)",
    relatedNotes: ["arrays/two-pointers"],
    difficulty: "medium",
  },
  {
    slug: "monotonic-stack",
    title: "Monotonic Stack",
    icon: "layers",
    module: "stacks-queues",
    description: "Next greater element: pop everything smaller, the survivor on top is the answer.",
    tags: ["stack", "next greater", "monotonic"],
    relatedProblems: "(next-greater|next-smaller|stock-span|histogram|trapping)",
    relatedNotes: ["stacks-queues/monotonic-stack"],
    difficulty: "medium",
  },
  {
    slug: "balanced-parentheses",
    title: "Balanced Brackets",
    icon: "parentheses",
    module: "stacks-queues",
    description: "Push openers, pop on closers: watch a stack check whether brackets match.",
    tags: ["stack", "matching"],
    relatedProblems: "(balanced-paren|valid-paren|min-add-brackets)",
    relatedNotes: ["stacks-queues/stack-matching-and-auxiliary-stacks"],
    difficulty: "easy",
  },
  {
    slug: "heap",
    title: "Heap Playground",
    icon: "triangle",
    module: "heaps",
    description: "Push and pop on a min-heap and watch values bubble up and sift down, as a tree and as an array.",
    tags: ["priority queue", "heapify", "sift"],
    relatedProblems: "(kth-largest|kth-smallest)",
    difficulty: "medium",
  },
  {
    slug: "bit-playground",
    title: "Bit Playground",
    icon: "binary",
    module: "bit-manipulation",
    description: "Flip bits by hand and see AND, OR, XOR, shifts and classic tricks like n & (n - 1) light up.",
    tags: ["and", "or", "xor", "shift", "masks"],
    relatedProblems: ".",
    relatedNotes: ["bit-manipulation/bitwise-operators-basics", "bit-manipulation/bit-masking-techniques"],
    difficulty: "easy",
  },
  {
    slug: "linked-list-reverse",
    title: "Reverse a Linked List",
    icon: "link",
    module: "linked-list",
    description: "prev, curr, next: rewire one arrow at a time until the whole list points backwards.",
    tags: ["pointers", "in-place", "iterative"],
    relatedProblems: "(reverse-a-linked-list|reverse-nodes|palindrome-linked-list|reverse-a-dll)",
    relatedNotes: ["linked-list/singly-linked-list"],
    difficulty: "easy",
  },
  {
    slug: "tortoise-hare",
    title: "Tortoise & Hare",
    icon: "turtle",
    module: "linked-list",
    description: "Floyd's cycle detection: slow moves one, fast moves two. If there is a loop, they meet.",
    tags: ["cycle", "fast & slow", "floyd"],
    relatedProblems: "(cycle|loop|middle-of-linked-list)",
    relatedNotes: ["linked-list/tortoise-and-hare"],
    difficulty: "medium",
  },
  {
    slug: "recursion-tree",
    title: "Recursion Tree",
    icon: "git-fork",
    module: "recursion",
    description: "See the call tree of Fibonacci or subset generation grow and unwind, frame by frame.",
    tags: ["call stack", "subsets", "fibonacci"],
    relatedProblems: "(subset|subsequence|combination|fibonacci|binary-strings|parenthesis)",
    relatedNotes: ["recursion/recursion-fundamentals", "recursion/subsequence-patterns"],
    difficulty: "medium",
  },
  {
    slug: "n-queens",
    title: "N-Queens Backtracking",
    icon: "crown",
    module: "recursion",
    description: "Place a queen, check for attacks, backtrack on a dead end: the classic backtracking search.",
    tags: ["backtracking", "pruning", "board"],
    relatedProblems: "(n-queens|rat-in-a-maze|word-search)",
    relatedNotes: ["recursion/backtracking"],
    difficulty: "hard",
  },
  {
    slug: "tree-traversals",
    title: "Tree Traversals",
    icon: "network",
    module: "binary-trees",
    description: "Preorder, inorder, postorder and level order on a tree you type in, with the visit order building up.",
    tags: ["dfs", "bfs", "preorder", "inorder", "postorder"],
    relatedProblems: "(traversal|level-order|zigzag|right-side|view)",
    difficulty: "easy",
  },
  {
    slug: "bst",
    title: "BST Insert & Search",
    icon: "git-branch",
    module: "bst",
    description: "Go left if smaller, right if bigger: insert keys and search a binary search tree.",
    tags: ["bst", "insert", "search"],
    relatedProblems: "(bst|ceil-in|floor-in)",
    difficulty: "easy",
  },
  {
    slug: "graph-traversal",
    title: "Graph BFS & DFS",
    icon: "waypoints",
    module: "graphs",
    description: "Explore a graph level by level with a queue, or deep first with a stack, and compare the orders.",
    tags: ["bfs", "dfs", "queue", "visited"],
    relatedProblems: "(bfs|dfs|provinces|connected-components|cycle)",
    difficulty: "medium",
  },
  {
    slug: "grid-bfs",
    title: "Rotting Oranges",
    icon: "grid",
    module: "graphs",
    description: "Multi-source BFS on a grid: rot spreads one minute per layer. Click cells to design your own grid.",
    tags: ["multi-source bfs", "grid", "flood fill"],
    relatedProblems: "(rotting|flood-fill)",
    difficulty: "medium",
  },
];

export function getViz(slug: string) {
  return VISUALIZERS.find((v) => v.slug === slug);
}

export function vizForProblem(problemSlug: string, moduleSlug: string) {
  return VISUALIZERS.filter(
    (v) => v.module === moduleSlug && v.relatedProblems && new RegExp(v.relatedProblems).test(problemSlug),
  );
}

export function vizForModule(moduleSlug: string) {
  return VISUALIZERS.filter((v) => v.module === moduleSlug);
}

export function vizForNote(noteKey: string) {
  return VISUALIZERS.filter((v) => v.relatedNotes?.includes(noteKey));
}
