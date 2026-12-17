import type { Frame } from "../types";

export const EMPTY = 0;
export const FRESH = 1;
export const ROTTEN = 2;

export const ROTTING_CODE = [
  "int orangesRotting(vector<vector<int>>& grid) {",
  "    queue<pair<int, int>> rotten;  int fresh = 0;",
  "    for each cell: if rotten, push it; if fresh, fresh++;",
  "    int minutes = 0;",
  "    while (!rotten.empty() && fresh > 0) {",
  "        int layer = rotten.size();      // everything rotten NOW",
  "        for (int k = 0; k < layer; k++) {",
  "            auto [row, col] = rotten.front(); rotten.pop();",
  "            for (auto [dr, dc] : directions) {",
  "                if (grid[row + dr][col + dc] == 1) {",
  "                    grid[row + dr][col + dc] = 2;  fresh--;",
  "                    rotten.push({row + dr, col + dc});",
  "                }",
  "            }",
  "        }",
  "        minutes++;                     // one layer = one minute",
  "    }",
  "    return fresh == 0 ? minutes : -1;",
  "}",
];

export const FLOOD_CODE = [
  "vector<vector<int>> floodFill(vector<vector<int>>& image,",
  "                              int sr, int sc, int color) {",
  "    int original = image[sr][sc];",
  "    if (original == color) return image;",
  "    queue<pair<int, int>> pending;",
  "    image[sr][sc] = color;  pending.push({sr, sc});",
  "    while (!pending.empty()) {",
  "        auto [row, col] = pending.front(); pending.pop();",
  "        for (auto [dr, dc] : directions) {",
  "            if (inside && image[row + dr][col + dc] == original) {",
  "                image[row + dr][col + dc] = color;",
  "                pending.push({row + dr, col + dc});",
  "            }",
  "        }",
  "    }",
  "    return image;",
  "}",
];

const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export interface GridState {
  grid: number[][];
  /** cell being expanded */
  active: [number, number] | null;
  /** cells changed in this step */
  changed: [number, number][];
  /** cells in the queue */
  queued: [number, number][];
  /** for rotting: minute each cell rotted at */
  rotMinute: Record<string, number>;
  minutes: number;
  answer: number | null;
}

const copy = (grid: number[][]) => grid.map((row) => [...row]);
const key = (r: number, c: number) => `${r},${c}`;

export function rottingFrames(input: number[][]): Frame<GridState>[] {
  const grid = copy(input);
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const frames: Frame<GridState>[] = [];
  const queue: [number, number][] = [];
  const rotMinute: Record<string, number> = {};
  let fresh = 0;
  let minutes = 0;

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === ROTTEN) {
        queue.push([r, c]);
        rotMinute[key(r, c)] = 0;
      } else if (grid[r][c] === FRESH) fresh++;
    }

  const push = (line: number, message: string, active: [number, number] | null, changed: [number, number][] = [], answer: number | null = null) =>
    frames.push({
      line,
      message,
      state: { grid: copy(grid), active, changed, queued: [...queue], rotMinute: { ...rotMinute }, minutes, answer },
      vars: { minutes, fresh, queue: queue.length },
    });

  push(2, `Start: all ${queue.length} rotten orange(s) go into the queue at once (multi-source BFS). ${fresh} fresh orange(s) to rot.`, null);

  while (queue.length && fresh > 0) {
    const layer = queue.length;
    push(5, `Minute ${minutes + 1}: the ${layer} orange(s) rotten right now each infect their neighbours.`, null);
    for (let k = 0; k < layer; k++) {
      const [row, col] = queue.shift()!;
      const changed: [number, number][] = [];
      for (const [dr, dc] of DIRECTIONS) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== FRESH) continue;
        grid[nr][nc] = ROTTEN;
        fresh--;
        queue.push([nr, nc]);
        rotMinute[key(nr, nc)] = minutes + 1;
        changed.push([nr, nc]);
      }
      push(
        changed.length ? 10 : 9,
        changed.length
          ? `(${row}, ${col}) rots ${changed.length} fresh neighbour(s): ${changed.map(([r, c]) => `(${r}, ${c})`).join(", ")}.`
          : `(${row}, ${col}) has no fresh neighbours left to infect.`,
        [row, col],
        changed,
      );
    }
    minutes++;
    push(15, `End of minute ${minutes}. ${fresh} fresh orange(s) remain.`, null);
  }

  const answer = fresh === 0 ? minutes : -1;
  push(
    17,
    answer === -1
      ? `${fresh} fresh orange(s) can never be reached (walled off by empty cells), so the answer is -1.`
      : `Every orange is rotten after ${answer} minute(s). Each cell entered the queue at most once: O(rows × cols).`,
    null,
    [],
    answer,
  );
  return frames;
}

export function floodFrames(input: number[][], sr: number, sc: number, color: number): Frame<GridState>[] {
  const grid = copy(input);
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const frames: Frame<GridState>[] = [];
  const queue: [number, number][] = [];
  const original = grid[sr][sc];
  let filled = 0;

  const push = (line: number, message: string, active: [number, number] | null, changed: [number, number][] = [], answer: number | null = null) =>
    frames.push({
      line,
      message,
      state: { grid: copy(grid), active, changed, queued: [...queue], rotMinute: {}, minutes: 0, answer },
      vars: { original, color, filled, queue: queue.length },
    });

  push(2, `The start cell (${sr}, ${sc}) has colour ${original}. Every cell of that colour connected to it gets repainted.`, [sr, sc]);
  if (original === color) {
    push(3, "The new colour equals the old one, so there is nothing to do (and no infinite loop).", null, [], 0);
    return frames;
  }
  grid[sr][sc] = color;
  filled++;
  queue.push([sr, sc]);
  push(5, "Paint the start cell immediately and enqueue it. Painting on enqueue doubles as the visited mark.", [sr, sc], [[sr, sc]]);
  while (queue.length) {
    const [row, col] = queue.shift()!;
    const changed: [number, number][] = [];
    for (const [dr, dc] of DIRECTIONS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== original) continue;
      grid[nr][nc] = color;
      filled++;
      queue.push([nr, nc]);
      changed.push([nr, nc]);
    }
    push(
      changed.length ? 10 : 8,
      changed.length
        ? `From (${row}, ${col}), paint ${changed.length} same-colour neighbour(s) and enqueue them.`
        : `(${row}, ${col}) has no neighbours of colour ${original} left.`,
      [row, col],
      changed,
    );
  }
  push(15, `Done: ${filled} cell(s) repainted. Diagonal cells do not count as connected.`, null, [], filled);
  return frames;
}

export function randomOrangeGrid(rows: number, cols: number) {
  const grid = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => {
      const roll = Math.random();
      return roll < 0.18 ? EMPTY : roll < 0.9 ? FRESH : ROTTEN;
    }),
  );
  if (!grid.flat().includes(ROTTEN)) grid[Math.floor(Math.random() * rows)][Math.floor(Math.random() * cols)] = ROTTEN;
  return grid;
}

export function randomColorGrid(rows: number, cols: number) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => Math.floor(Math.random() * 3)));
}

export function randomCell(rows: number, cols: number): [number, number] {
  return [Math.floor(Math.random() * rows), Math.floor(Math.random() * cols)];
}
