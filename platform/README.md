# O(n) Lab: the learning site

An interactive site built from this repository's problems and notes. It is a fully static Next.js export: no server, no database, no account. Progress, streaks, achievements, saved code and personal notes are stored in the browser's `localStorage`.

## Run it

```bash
cd platform
npm install
npm run dev          # http://localhost:3000, live reload (also when you edit a .cpp or .md file and refresh)
npm run build        # static site in platform/out/
npm run serve        # serve out/ on http://localhost:4173
```

Requires Node 20 or later.

## Where the content comes from

Nothing is copied. At build time `lib/content/load.ts` reads the repository one level up:

| Repo | Site |
| --- | --- |
| `Module NN-Name/<section>/*.cpp` with a `// Q:` header | A problem page with statement, examples, hints, solution, dry run, editor and self-check |
| `.cpp` files without `// Q:` (Fundamentals, Sorting) | Lessons: code plus a sandbox editor |
| `Module NN-Name/notes/*.md` and `.md` files in a module folder | Concept notes under `/learn/<module>/` |
| `Analysis of algorithms/`, `C++ Data Structures/` | Reference shelves under `/learn/analysis/` and `/learn/cpp-stl/` |
| Rows in each `notes/README.md` technique index | The technique tag and the "learn the technique" links on each problem |

To add a problem, add a `.cpp` file in the house format and rebuild. A new `Module 16-Name` folder shows up automatically. To give it its own emoji and colour, add an entry to `lib/content/modules.ts`.

The parser (`lib/content/parse-cpp.ts`) splits each file into:

- **Statement and examples** from the `// Q:` comment block.
- **Approaches** from every `/* Approach ... */` block: intuition, algorithm steps, time and space complexity, and the code that follows the block.
- **Dry run** from the `/* DRY RUN ... */` block, split into steps at the `-----` separator lines. Markdown-style tables become real tables.
- **Starter code**: node structs are kept, the entry function's body is emptied. For design problems (a class with methods) every public method is stubbed.

## Features

- **Learn**: a roadmap of modules, concept notes with a table of contents, reading progress and "mark as read", plus cross-links to the problems each note uses.
- **Problems**: filter by module, difficulty or status, search, and a "Surprise me" button. Each problem has a resizable split view with:
  - Description, progressive **hints** (technique, then target complexity, then the key insight, then the steps), the full **solution** behind a "try it yourself first" gate, and a step-by-step **dry run** player.
  - A **CodeMirror C++ editor** that autosaves your code per problem, with download, reset, and a side-by-side compare with the reference solution.
  - A **self-check** panel: status, a complexity quiz, and "I solved it" (XP, confetti and a spaced-repetition slot).
- **Visualizers**: 18 animated, step-through algorithms (sorting, binary search, two pointers, sliding window, Kadane, Dutch flag, monotonic stack, brackets, heap, bits, linked-list reversal, tortoise and hare, recursion tree, N-Queens, tree traversals, BST, graph BFS/DFS, rotting oranges / flood fill). You can type your own input, and the current code line is highlighted.
- **Review deck**: solved problems become flashcards on a spaced-repetition schedule.
- **Complexity Arcade**: a timed quiz with lives and combos: guess the Big-O, or name the technique.
- **Progress**: XP and levels, daily streak, an activity heatmap, 29 achievements, a daily challenge, saved solutions and bookmarks.
- **Settings**: Midnight (dark) or Daylight (light) theme, editor font size, confetti, CRT scanlines, reduced motion, export and import a JSON backup, reset.
- **Search** with `Ctrl K` or `/` from anywhere.

## Look and feel

An 80s synthwave theme: a starfield sky with a scrolling neon perspective grid, a striped retro sun on the home page, neon glow, and faint CRT scanlines. Fonts: Audiowide (logo and headings), Monoton (the 404 page), Chakra Petch (body) and Space Mono (code and labels), all loaded through `next/font`. Every icon comes from `lucide-react` via `components/ui/Icon.tsx`; the site uses no emoji. Scrolling is smoothed with Lenis, and cards fade in as they scroll into view. "Reduce motion" in Settings (or the OS setting) turns all of that off.

Colours are CSS variables in `app/globals.css`, including the `--tone-*` palette the visualizers use, so both themes stay consistent.

There is no code runner yet. See `../PLATFORM_PLAN.md` §3 for the in-browser C++ (Clang/WASM) plan.

## Deploying

`out/` is plain static files, so any static host works: Vercel, Netlify, Cloudflare Pages or GitHub Pages. For a sub-path such as GitHub Pages project sites, build with:

```bash
NEXT_PUBLIC_BASE_PATH=/ds-algo-resources npm run build
```

## Layout

```
app/                    routes (all statically generated)
components/
  code/                 Shiki-highlighted code blocks
  content/              notes, problem lists, progress islands
  problems/             workspace, editor, dry-run player, problem browser
  viz/                  player + 18 visualizers (each lazy-loaded)
  dashboard/ review/ arcade/ progress/ settings/ shell/
lib/
  content/              repo loader, .cpp parser, markdown renderer, quiz, catalog JSON
  viz/                  visualizer registry and pure frame generators
  game.ts               XP, levels, streaks, spaced repetition, achievements
  store.ts              localStorage store (useSyncExternalStore)
scripts/
  fix-export-segments.mjs  post-build fix for a Next.js static-export bug on Windows
```

## Notes

- `scripts/fix-export-segments.mjs` runs after `next build`. On Windows, Next 16.5 writes the prefetch segment files of a static export into nested folders instead of flat `__next.*.txt` names, so every link prefetch 404s. The script flattens them. On macOS and Linux it does nothing.
- Everything a user does stays on their device. Clearing site data erases it, which is why Settings has Export and Import.
