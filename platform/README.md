# DSA Handbook

A static site built from the C++ files and notes in this repository. The repo stays the only source: nothing is copied by hand.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm test           # parser and visualization tests
npm run check      # types
npm run check:links   # after a build: every internal link and anchor
```

To host under a sub-path: `BASE=/some-path npm run build`.

## Publish

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds and checks the site on every push that touches the solutions, the notes or this folder. Pushes to the default branch are also published to GitHub Pages, under a path named after the repo.

One setting has to be made once: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Add a problem

1. Add the `.cpp` file to its module folder in the usual format (`// Q:`, `Approach:`, `Algorithm Steps`, complexity, code, `DRY RUN`).
2. Run `npm run outputs` to record what the program prints. This needs `g++`; set `GXX` to choose a compiler. Skipping it only leaves out the output section.
3. Run `npm run dev` or `npm run build`. The page, sidebar, search and links appear by themselves. While `dev` is already running, `npm run extract` picks up changes.

In a dry run, each `-----` line starts a new slide and a `=====` banner starts a new section.

## Add a visualization

A visualization is a function that turns inputs into a list of frames. Add one to a file in `src/viz/`:

- `file` names the C++ file, and the player then appears on that problem's page.
- `fns` says which functions to show, by how their first line starts.
- In `r.add(at, note, views, vars)`, `at` is a piece of the C++ line being run. `npm test` fails if no line matches, so an animation cannot drift from the code unnoticed.

Views available: `array` (cells or bars), `stack`, `queue`, `map`, `list`, `tree`, `graph`, `grid`.

## Layout

| Path | What it does |
| --- | --- |
| `scripts/catalog.ts` | folders and file names to modules, titles and URLs |
| `scripts/parse.ts` | one C++ file to structured content |
| `scripts/extract.ts` | writes `src/generated/content.json` (not committed) |
| `scripts/run-outputs.ts` | compiles and runs every file into `src/data/outputs.json` (committed) |
| `scripts/links.ts` | relative links in notes to site pages |
| `src/viz/` | visualizations |
| `src/components/Player.tsx`, `views.tsx` | the player and how each structure is drawn |
