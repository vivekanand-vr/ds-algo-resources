# DSA Practice Platform: Plan

Goal: turn this repository into a LeetCode-style site that runs entirely in the browser:

- **Learn**: the `notes/` folders and the C++ references, rendered as MDX with runnable code blocks.
- **Practice**: every problem as a challenge with a statement, examples, an editor, **Run** (sample tests) and **Submit** (full hidden suite).
- **Verdicts** like a real judge: Accepted, Wrong Answer, Compilation Error (with line numbers), Runtime Error, Time Limit Exceeded, Memory Limit Exceeded.
- **No backend.** Progress, drafts and submission history are stored on the device.

The short answer to "can this run in the browser?" is **yes, but compiling C++ in the browser is the hard part of the project**. Everything else is standard frontend work. Sections 3 and 8 cover the hard part.

---

## 1. What the repo gives us today

| Asset | Count (approx.) | Becomes |
| --- | --- | --- |
| Problem `.cpp` files in the house format (Q, Example, Approach, Steps, Complexity, code, `main`, dry run) | ~200 | Challenges + editorial |
| `notes/*.md` per module | ~35 | Learn guides (MDX) |
| `Analysis of algorithms/` (6 parts) | 6 | Theory track |
| `C++ Data Structures/` references | 7 | STL reference track |
| Fundamentals files (patterns, math, recursion basics, sorting) | ~21 | "Playground" lessons, not judged problems (they hold many functions and print output, with no single `// Q:`) |

The problem files are consistent enough to **extract automatically**. The `// Q:` comment, the `Example:` lines, the `/* Approach ... */` block, the solution function and the `DRY RUN` block are all at predictable places. That is the main thing that makes this project feasible.

What the files **do not** have, and what has to be written:

1. **Constraints** (`1 <= n <= 1e5`). TLE limits and test generation depend on them.
2. **A machine-readable signature**: name, parameter types, return type.
3. **Test cases**: each file has one hand-written example in `main`.
4. **A starter stub**: the empty function the user fills in.
5. **Metadata**: difficulty (folder names give most of it), tags, LeetCode/GFG link.

---

## 2. Recommended tech stack

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js (App Router) with `output: 'export'`** | Fully static site, no server to run. Hosts free on Vercel, Netlify, Cloudflare Pages or GitHub Pages. |
| Language | TypeScript | The problem schema, test format and storage need types. |
| Content | **MDX** via `@next/mdx` or `next-mdx-remote`, plus `gray-matter` for frontmatter | Notes become MDX. Custom components (`<RunnableCode>`, `<Callout>`, `<ProblemLink>`) are dropped into the markdown. |
| Code highlighting (static) | **Shiki** at build time | Zero runtime JS for read-only code blocks. |
| Editor | **CodeMirror 6** (`@codemirror/lang-cpp`) | About 150–300 KB vs Monaco's 2–5 MB. Supports lint markers for compiler errors. Monaco is the fallback if you want the VS Code feel and accept the weight. |
| C++ execution | **Clang/LLVM compiled to WebAssembly, running in a Web Worker** (see §3) | The only way to compile real C++ (with STL) offline in a browser. |
| Styling | Tailwind CSS | Fast to build, no runtime cost. |
| UI pieces | A few headless primitives (Radix or plain) + `react-resizable-panels` for the split editor | Keep the dependency count low. |
| State | React context + `useSyncExternalStore` over a small storage module | No Redux or Zustand needed at this size. |
| Persistence | `localStorage` for progress and settings, **IndexedDB** (via `idb-keyval`, ~1 KB) for drafts and submission history, **Cache API** for the compiler binaries | `localStorage` caps at ~5 MB and blocks the main thread. Submissions with code will exceed that over time. |
| Search | MiniSearch or Fuse.js over a build-time index | Client-side search across problems and notes. |
| Tests | Vitest (schema, serializers, checkers) + Playwright (one end-to-end Run/Submit) | |

"No heavy dependencies" holds for the app code. **The compiler is the exception**: it is a 20–60 MB download (once, then cached). That cost cannot be avoided if C++ is compiled locally. §3 lists the alternatives.

---

## 3. Running C++ in the browser: the core decision

### Options

| Option | How | Pros | Cons |
| --- | --- | --- | --- |
| **A. Clang → WASM in the browser** (recommended) | Run a WASI build of `clang` + `wasm-ld` in a Web Worker, compile the user code with libc++, run the output with a small WASI shim. Starting points: binji's `wasm-clang` demo, the `@yowasp/clang` package, or a custom build. | Real C++17/20 and real STL. Works offline. No server. No cost per run. | First load is 20–60 MB. Compiling `bits/stdc++.h` takes 1–4 s. Some features are missing (see §8). |
| B. Remote judge API (Judge0, Piston, Wandbox) | Send code with `fetch`, get stdout and verdict back. | Native GCC with exact TLE/MLE. Tiny frontend. | Needs network and API keys or self-hosting. Rate limits. Not "browser only". Sends your code to a third party. |
| C. C++ interpreter in JS (JSCPP and similar) | Interpret the source. | Small. | Partial language support and no real STL. Unusable for this repo's code. |

**Recommendation:** build on **A**, behind a `Runner` interface so **B** can be added later as an optional "Judge online (exact timings)" toggle:

```ts
interface Runner {
  compile(files: Record<string, string>, flags: string[]): Promise<CompileResult>;
  run(binary: Uint8Array, stdin: string, limits: Limits): Promise<RunResult>;
}
```

### Execution pipeline (option A)

```
Main thread                         Compile worker                      Run worker (fresh per submit)
───────────                         ──────────────                      ─────────────────────────────
user code ──┐
            ├─ wrap with driver ──► clang++ -O1 -std=c++17 ...
problem.json┘   (generated main)    ├─ errors? → parse "file:line:col: error: msg"
                                    │            → CE verdict + editor markers
                                    └─ wasm-ld → user.wasm ──────────────► instantiate with WASI shim
                                                                           for each test:
                                                                             feed stdin, capture stdout
                                                                             trap → RE (with signal-like name)
◄──────────── results stream back ◄──────────────────────────────────────── stdout → JS checker → AC / WA
watchdog: worker.terminate() if wall time > limit → TLE
```

Key design points:

- **One compile, many tests.** Compile once. Then either instantiate the module per test, or (faster) have the driver loop over all tests in one process and print delimited results. Per-test instantiation isolates crashes. The batched driver is faster. Use per-test isolation for **Run** (few tests, readable errors). For **Submit**, use batched with a fallback to per-test on a crash, to find which test failed.
- **TLE** = a wall-clock watchdog on the main thread that calls `worker.terminate()`. WASM cannot be interrupted any other way. Also record CPU time per test from inside the driver (`std::chrono`) for display.
- **MLE** = cap the WASM linear memory with `-Wl,--max-memory=<bytes>`. Exceeding it makes `malloc` fail, which becomes `std::bad_alloc` or a trap. Map that to MLE.
- **Precompiled header.** Build a `.pch` for `bits/stdc++.h` once at build time and ship it. This cuts compile time from seconds to well under one second. It is the single biggest UX improvement available.
- **Cache everything.** Store the clang/lld/sysroot blobs in the Cache API (or a service worker) after the first load. Show a one-time "Downloading compiler (35 MB)…" progress bar. Read-only pages (notes, statements) must never trigger the download.

---

## 4. Problem model

Each problem becomes a folder of plain files, generated by a script and then **hand-curated**:

```
content/problems/arrays/two-sum/
├── problem.mdx          # statement, examples, constraints (from // Q: + Example:)
├── editorial.mdx        # approach + steps + complexity + dry run (from the comment blocks)
├── solution.cpp         # the reference solution (your existing function, unchanged)
├── meta.json            # signature, difficulty, tags, limits, checker type
└── tests/
    ├── samples.json     # shown on Run (2–3 cases)
    └── hidden.json      # used on Submit (20–60 cases)
```

`meta.json`:

```json
{
  "id": "two-sum",
  "title": "Two Sum",
  "module": "arrays",
  "difficulty": "medium",
  "tags": ["hash-map"],
  "source": "https://leetcode.com/problems/two-sum/",
  "kind": "function",
  "signature": {
    "name": "twoSum",
    "params": [{ "name": "arr", "type": "vector<int>&" }, { "name": "k", "type": "int" }],
    "returns": "vector<int>"
  },
  "limits": { "timeMs": 2000, "memoryMb": 256 },
  "checker": "exact",
  "constraints": ["2 <= n <= 1e4", "-1e9 <= arr[i], k <= 1e9", "exactly one answer exists"]
}
```

### Problem kinds (from what is in the repo)

| Kind | Examples in repo | How it is judged |
| --- | --- | --- |
| `function` | Most of Arrays, Binary Search, Strings, Recursion, Bit Manipulation, Sliding Window, Greedy | A generated driver parses the input, calls the function, prints the result. |
| `linked-list` | Module 06 | The same, plus `ListNode` build/serialize helpers in the driver. Cycle problems take a `pos` argument, like LeetCode. |
| `design` | Module 09 stack/queue implementations, Min Stack | LeetCode's design format: `["MinStack","push","getMin"]`, `[[],[3],[]]`. The driver dispatches the calls. |
| `stdout` | Patterns | Compare printed output (whitespace-normalized). |
| `playground` | Math/recursion fundamentals, sorting | Not judged. Rendered as lessons with a runnable sandbox. |

### Generated driver

The user only edits the function or class. The platform concatenates:

```
[prelude: #include <bits/stdc++.h>, using namespace std, ListNode, ...]
[user code]
[driver: generated from meta.signature]
```

The driver reads one JSON-ish line per argument from stdin (a ~150-line hand-written parser for `int`, `long long`, `double`, `bool`, `string`, `char`, `vector<T>`, `vector<vector<T>>`, `ListNode*`). It calls the function and writes the result in the same format. **Generate the driver in TypeScript from the signature.** Do not write one per problem.

Compile errors must point at the user's lines, not the prelude's. Emit `#line 1 "solution.cpp"` before the user code, and `#line 1 "driver.cpp"` before the driver.

### Checkers (JS, run on the main thread)

| Checker | Used for |
| --- | --- |
| `exact` | Most problems |
| `unordered` | "Return all subsets / permutations / combinations in any order" (sort outer and inner lists before comparing) |
| `float:1e-6` | Median of two sorted arrays and similar |
| `custom:<name>` | Problems with several valid answers: Two Sum (validate the indices, do not compare them), N-Queens, rearrange array, next permutation in-place. A small JS function gets `(input, expected, actual)`. |
| `in-place` | Functions returning `void` that modify an argument (Sort Colors, Set Zeros, Rotate). The driver prints the mutated argument. |

---

## 5. Test case strategy

Target: **samples (2–3) + 20–60 hidden tests per problem**, covering:

1. The examples from the file (free, already written).
2. Edge cases: empty or single element, all equal, negatives, `INT_MIN`/`INT_MAX`, already sorted or reverse sorted, no answer.
3. Random small cases (catch logic bugs).
4. A few **max-constraint** cases (catch O(n²) where O(n) is expected; this is what makes TLE meaningful).

How to produce them:

- **Generators in TypeScript** per problem (or per input shape: "random int array of size n in [lo, hi]") with a seeded RNG, so suites are reproducible.
- **Expected outputs come from your reference `solution.cpp`**, run through the same driver. Your existing solutions become the oracle.
- **No compiler on this machine.** Do the generation either
  - in **GitHub Actions** with native `g++` (fast, exact), or
  - with the **same WASM clang under Node** (one toolchain everywhere, slower).
  GitHub Actions is the better choice. It also lets CI re-verify every reference solution against every suite on each commit.
- **Size budget.** Max-constraint inputs (1e5 ints) are ~600 KB each. Do not ship them as JSON. Ship the **generator seed + parameters**, and generate the input in the browser at submit time. Compute the expected output by also running the reference solution in the browser, or ship only a hash of the expected output.

---

## 6. Content pipeline (repo → site)

```
repo (.cpp + .md)  ──►  scripts/extract.ts  ──►  content/  ──►  Next.js build  ──►  static site
                         (one-off + re-runnable)   (curated)      (MDX → pages)
```

`scripts/extract.ts`:

1. Walk `Module */0x-*/**.cpp`. Map module and folder to category and difficulty (`01-Easy` → easy, and so on).
2. Parse the blocks: `// Q:` … the first blank line → statement. `// Example:` lines → examples. `/* Approach … */` → editorial. The function body → `solution.cpp`. `/* DRY RUN … */` → editorial appendix (rendered as a monospace block).
3. Guess the signature from the first top-level function before `main` (regex plus manual review). Write `meta.json` with `"needsReview": true`.
4. Copy `notes/*.md` → `content/learn/<module>/*.mdx`. Rewrite relative links (`notes/03-Tortoise-and-Hare.md §3`) to site routes. Turn fenced ```cpp blocks into `<RunnableCode>` when they have a `main`, and keep them static otherwise.

After the first extraction, treat `content/` as the source of truth for the site. Keep the `.cpp` files as the source of truth for solutions, and re-sync `solution.cpp` and `editorial.mdx` from them on demand. The house format stays useful, and new problems flow in by adding a `.cpp` file and running the script.

---

## 7. App structure

### Routes

```
/                              dashboard: streak, solved per module, continue where you left off
/learn                         modules → notes (MDX, runnable snippets, links to related problems)
/learn/[module]/[note]
/problems                      table: filter by module / difficulty / tag / status, search
/problems/[slug]               split view: statement | editor + console
/problems/[slug]/editorial     approach, steps, complexity, dry run (locked until solved or opened deliberately)
/playground                    free-form C++ sandbox with stdin
/settings                      theme, editor keymap (vim/emacs), font size, export/import progress, clear data
```

### Problem page

```
┌──────────────── Statement ────────────────┬──────────────── Editor ─────────────────┐
│ Two Sum                Medium · Hash Map   │ [C++17 ▾]   [Reset] [⚙]                 │
│                                            │ vector<int> twoSum(vector<int>& arr,    │
│ Given an array arr and a target k ...      │                    int k) {             │
│                                            │     // your code                        │
│ Example 1                                  │ }                                       │
│ Constraints                                ├──────────────── Console ────────────────┤
│                                            │ [Testcases] [Result]                    │
│ [Description] [Editorial] [Submissions]    │ ✔ Case 1  ✘ Case 2  ✔ Case 3           │
│                                            │ Input / Expected / Output / stdout       │
│                                            │                     [Run]  [Submit]      │
└────────────────────────────────────────────┴─────────────────────────────────────────┘
```

Console behaviour:

- **CE**: show the compiler output, and put red squiggles at `line:col` in the editor.
- **RE**: show the trap reason in plain words ("out of bounds memory access", "stack overflow", "abort() called / uncaught exception"), the test that caused it, and the user's `cout`/`cerr` up to that point.
- **WA**: show the first failing hidden test (LeetCode style), with a diff of expected vs actual.
- **TLE / MLE**: show the test number and the limit. Add a note that browser timing is approximate (see §8).
- **Custom input** box for Run.

### Storage schema

```ts
// localStorage  (small, synchronous, read on every page)
"dsa:v1:progress"  → { [problemId]: { status: "solved" | "attempted", solvedAt?: number, attempts: number } }
"dsa:v1:settings"  → { theme, keymap, fontSize, ... }
"dsa:v1:learn"     → { [noteId]: { readAt: number } }

// IndexedDB  (large, async)
drafts       key = problemId           → { code, updatedAt }
submissions  key = [problemId, ts]     → { code, verdict, failedTest?, timeMs, memoryKb }
```

Version the keys (`v1`) so the schema can migrate. Add **Export / Import JSON**: browser storage is lost when site data is cleared, and this is the only backup without a backend. Save drafts with a 500 ms debounce.

---

## 8. Challenges and how to handle them

### C++ toolchain (the hard part)

| Challenge | Impact | Mitigation |
| --- | --- | --- |
| **Compiler download size** (20–60 MB) | Slow first visit, painful on mobile | Lazy-load only when the user opens an editor. Show a progress bar. Cache API + service worker. Prefetch in the background after the first problem page loads. Serve Brotli-compressed (clang compresses well, often 3–4×). |
| **Compile time** (`bits/stdc++.h` is huge) | 2–4 s per Run feels slow | Ship a **precompiled header**. Keep the compile worker alive between runs. Use `-O1` (faster to compile than `-O2`, still fast enough to run). |
| **Building the toolchain** | Expensive. A custom LLVM WASI build is a multi-hour job | Start from an existing prebuilt (`@yowasp/clang`, the `wasm-clang` demo binaries). Only build your own if they lack something you need. **Spike this first (Phase 0)** before building any UI. |
| **No exceptions in WASI by default** | `throw` / `try` may not compile, or `throw` aborts | Very few solutions here use exceptions. Compile with `-fno-exceptions` and report `abort` as RE. Check the chosen toolchain. Newer ones support WASM exception handling. |
| **No threads, no signals, no `fork`** | Irrelevant for DSA | None needed. |
| **Null-pointer dereference does not crash in WASM** (address 0 is valid linear memory) | Linked-list bugs that segfault natively give **wrong output instead of RE** here | Wrap `ListNode` field access in the prelude with a debug check, or compile with `-fsanitize=undefined` / a null-check pass if the toolchain supports it. At minimum, document it in the UI. |
| **Out-of-bounds `vector[i]`** does not trap if it lands inside linear memory | The same silent behaviour as native, but users expect LeetCode's AddressSanitizer messages | Compile **Run** with `-D_LIBCPP_ENABLE_ASSERTIONS=1` (libc++ hardening): `operator[]` bounds-checks and aborts with a clear message. Keep **Submit** unchecked for speed. |
| **Stack overflow** (deep recursion) silently corrupts memory by default | Infinite recursion shows as WA or garbage instead of RE | Link with `-Wl,--stack-first` and a set `-z stack-size=8MB`, so overflow traps. Map that trap to "Runtime Error: stack overflow". |
| **TLE accuracy** | WASM runs ~1.2–2× slower than native, and timing varies with the device and other tabs | Limits are **per-problem and calibrated**: run the reference solution in the browser at max constraints, and set the limit to ~5–10× its time (at least 1 s). The real goal is to separate O(n) from O(n²), which this margin does. Label the timing "approximate". The optional remote judge (option B) gives exact timings. |
| **MLE accuracy** | WASM memory grows in 64 KB pages and only reports the peak | Report the peak linear memory, and cap it with `--max-memory`. That is good enough for 256 MB-style limits. |
| **Infinite output** (`cout` in a loop) | Hangs the tab or eats memory | Cap captured stdout at ~1 MB in the WASI `fd_write` shim, then kill the run with "Output Limit Exceeded". |
| **Hosting headers** | Some toolchains need `SharedArrayBuffer` (COOP/COEP headers) | Prefer a toolchain that does not. If it does: Vercel/Netlify/Cloudflare can set the headers. GitHub Pages cannot, so use the `coi-serviceworker` workaround there. |

### Content and judging

| Challenge | Mitigation |
| --- | --- |
| Statements are short (a one-line `// Q:`) and there are no constraints | Extraction gets ~70% of the way. Plan a manual pass per module to add constraints and clarify the statement. This is the largest manual cost (about 5–10 min per problem). |
| Writing ~200 test suites | Reusable generators per input shape. Reference solutions as the oracle. Do one module at a time. |
| Multiple valid answers | Custom JS checkers (§4). Mark them in `meta.json` so it is clear which problems need one. |
| Problems that print instead of return (patterns, fundamentals) | The `stdout` kind or `playground` kind (§4). Do not force them into the function format. |
| Linked-list cycle and intersection inputs | A LeetCode-style encoding (`list` + `pos`, `listA`/`listB`/`skipA`/`skipB`) handled in the driver. |
| Hidden tests and solutions are visible in a static site | Accept it. This is a personal learning tool, not a contest. Optionally only ship a hash of the expected outputs. |
| Repo layout differs per module (fundamentals vs numbered folders) | The extraction script treats non-conforming folders as `playground` and logs them for review. |

### Product

| Challenge | Mitigation |
| --- | --- |
| Losing progress when browser data is cleared | Export/Import JSON in Settings. Call `navigator.storage.persist()` to ask the browser not to evict the data. |
| Mobile | Read-only on small screens (statement, notes, editorial). The editor and compiler are desktop-first. |
| Large bundle from MDX pages | Static export renders MDX to HTML at build time. Runnable blocks hydrate as islands and pull the compiler only on click. |

---

## 9. Phased roadmap

| Phase | Scope | Exit criterion |
| --- | --- | --- |
| **0. Compiler spike** (do this first) | Plain HTML page + worker: compile and run `two_sum` with `bits/stdc++.h` from the WASM toolchain. Measure download size, cold and warm compile time, runtime. Test traps for null deref, OOB with libc++ assertions, stack overflow, `--max-memory`, and the `terminate()` watchdog. | Numbers recorded. Go or no-go on option A. If no-go, use option B as the primary runner. |
| **1. Skeleton** | Next.js static export, Tailwind, layout, routing. `extract.ts` for **one module (Arrays)**. Problem list + problem page (statement + editorial, no editor yet). Learn pages for Arrays notes. | All 37 Arrays problems and 6 notes browsable. |
| **2. Judge MVP** | CodeMirror editor, driver generator for `function` kind with `int`/`string`/`vector` types, `exact` + `unordered` checkers, Run with samples, CE/RE/WA/TLE verdicts, drafts in IndexedDB, progress in localStorage. | Solve 10 Arrays problems end to end with correct verdicts. |
| **3. Test suites** | Generator library + GitHub Actions job that runs reference solutions to produce and verify the suites. Submit with hidden tests. Calibrated per-problem time limits. | Every Arrays problem has 20+ tests, and all reference solutions pass in CI. |
| **4. Breadth** | Linked-list kind, design kind, stdout kind, custom checkers. Extract the remaining modules. Manual curation pass per module. | All modules live. |
| **5. Learn polish** | `<RunnableCode>` in notes, Playground page, search, "related problems" links between notes and problems, dashboard stats, export/import. | Notes and problems are cross-linked. Progress survives export/import. |
| **6. Optional** | Remote judge toggle (Judge0/Piston), PWA offline mode, keyboard shortcuts, spaced-repetition "review queue" from solved problems, dark/light themes for code. | — |

Phases 0–2 prove the whole idea. Most of the remaining effort is content (Phase 3–4 curation and tests), not code.

---

## 10. Proposed repo layout

Keep the DSA content where it is, and add the app alongside it:

```
ds-algo-resources/
├── Module 0x-.../                 # unchanged: source of truth for solutions and notes
├── Analysis of algorithms/
├── C++ Data Structures/
└── platform/
    ├── app/                       # Next.js routes
    ├── components/                # Editor, Console, ProblemTable, RunnableCode, MDX components
    ├── lib/
    │   ├── runner/                # Runner interface, wasm-clang worker, WASI shim, watchdog
    │   ├── judge/                 # driver generator, serializers, checkers, verdict mapping
    │   └── storage/               # localStorage + IndexedDB wrappers, export/import
    ├── content/                   # generated + curated problems/ and learn/
    ├── public/toolchain/          # clang.wasm, lld.wasm, sysroot.tar, stdc++.pch
    ├── scripts/                   # extract.ts, gen-tests.ts, verify-solutions.ts
    └── .github/workflows/         # build site + verify every reference solution against its tests
```

---

## 11. Open decisions

1. **Toolchain source**: an off-the-shelf WASM clang (faster start), or a custom build (control over libc++ hardening, exceptions, PCH)? Decide after the Phase 0 spike.
2. **Remote judge fallback**: never, optional toggle, or primary? This changes the "fully offline" promise.
3. **Editorial access**: always visible, or locked until solved or the user clicks "reveal"?
4. **Languages**: C++ only (matches the repo), or leave room for Python (Pyodide) and JavaScript later? The `Runner` interface allows it, but test drivers would be needed per language.
