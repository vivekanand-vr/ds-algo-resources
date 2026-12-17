import type { Frame } from "../types";

export const N_QUEENS_CODE = [
  "bool isSafe(int row, int col, vector<int>& queenCol) {",
  "    for (int r = 0; r < row; r++) {",
  "        if (queenCol[r] == col) return false;              // same column",
  "        if (abs(queenCol[r] - col) == row - r) return false; // diagonal",
  "    }",
  "    return true;",
  "}",
  "",
  "void solve(int row, int n, vector<int>& queenCol) {",
  "    if (row == n) { saveBoard(queenCol); return; }  // all placed",
  "    for (int col = 0; col < n; col++) {",
  "        if (isSafe(row, col, queenCol)) {",
  "            queenCol[row] = col;          // place",
  "            solve(row + 1, n, queenCol);",
  "            queenCol[row] = -1;           // backtrack",
  "        }",
  "    }",
  "}",
];

export interface QueensState {
  n: number;
  /** queenCol[row] = column of the queen in that row, or -1 */
  queens: number[];
  /** cell being tried */
  trying: [number, number] | null;
  /** queen that attacks the tried cell */
  attacker: [number, number] | null;
  /** cells on the attack line between attacker and tried cell */
  attackLine: [number, number][];
  /** cell just vacated by backtracking */
  removed: [number, number] | null;
  solutions: number[][];
  justSolved: boolean;
}

const MAX_FRAMES = 1400;

export function nQueensFrames(n: number, firstOnly: boolean): Frame<QueensState>[] {
  const frames: Frame<QueensState>[] = [];
  const queens = Array<number>(n).fill(-1);
  const solutions: number[][] = [];
  let stop = false;

  const push = (line: number, message: string, extra: Partial<QueensState> = {}, vars: Frame<QueensState>["vars"] = {}) => {
    frames.push({
      line,
      message,
      state: {
        n,
        queens: [...queens],
        trying: null,
        attacker: null,
        attackLine: [],
        removed: null,
        solutions: solutions.map((s) => [...s]),
        justSolved: false,
        ...extra,
      },
      vars: { solutions: solutions.length, ...vars },
    });
    if (frames.length >= MAX_FRAMES) stop = true;
  };

  const lineBetween = (from: [number, number], to: [number, number]) => {
    const cells: [number, number][] = [];
    const dr = Math.sign(to[0] - from[0]);
    const dc = Math.sign(to[1] - from[1]);
    let r = from[0] + dr;
    let c = from[1] + dc;
    while (r !== to[0] || c !== to[1]) {
      cells.push([r, c]);
      r += dr;
      c += dc;
    }
    return cells;
  };

  const solve = (row: number) => {
    if (stop) return;
    if (row === n) {
      solutions.push([...queens]);
      push(9, `All ${n} queens are placed with no attacks: solution #${solutions.length}!`, { justSolved: true }, { row });
      if (firstOnly) stop = true;
      return;
    }
    for (let col = 0; col < n && !stop; col++) {
      let attacker: [number, number] | null = null;
      let reason = "";
      for (let r = 0; r < row; r++) {
        if (queens[r] === col) {
          attacker = [r, queens[r]];
          reason = "same column";
          break;
        }
        if (Math.abs(queens[r] - col) === row - r) {
          attacker = [r, queens[r]];
          reason = "same diagonal";
          break;
        }
      }
      if (attacker) {
        push(
          reason === "same column" ? 2 : 3,
          `Try row ${row}, col ${col}: the queen at (${attacker[0]}, ${attacker[1]}) attacks it (${reason}). Skip this column.`,
          { trying: [row, col], attacker, attackLine: lineBetween(attacker, [row, col]) },
          { row, col },
        );
        continue;
      }
      push(5, `Try row ${row}, col ${col}: no queen above attacks it. Safe!`, { trying: [row, col] }, { row, col });
      queens[row] = col;
      push(12, `Place a queen at (${row}, ${col}) and move on to row ${row + 1}.`, {}, { row, col });
      solve(row + 1);
      if (stop) return;
      queens[row] = -1;
      push(14, `Back in row ${row}: remove the queen from col ${col} and try the next column.`, { removed: [row, col] }, { row, col });
    }
    if (!stop && row > 0) push(16, `Row ${row} has no safe column left: dead end, backtrack to row ${row - 1}.`, {}, { row });
  };

  push(8, `Place ${n} queens on a ${n}×${n} board, one per row, so that no two attack each other.`, {}, { row: 0 });
  solve(0);
  const last = frames[frames.length - 1];
  frames.push({
    ...last,
    line: last.line,
    message:
      frames.length >= MAX_FRAMES
        ? `Stopped after ${MAX_FRAMES} steps to keep things snappy. ${solutions.length} solution(s) found so far.`
        : firstOnly
          ? `First solution found. Backtracking only explores rows that are still consistent, so most of the ${n ** n} boards are never visited.`
          : `Search complete: ${solutions.length} solution(s) for n = ${n}.`,
    state: { ...last.state, trying: null, attacker: null, attackLine: [], removed: null, justSolved: solutions.length > 0 },
  });
  return frames;
}
