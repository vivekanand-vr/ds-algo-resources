import type { Frame, Pointer, Tone } from "../types";

export type SearchMode = "exact" | "lower-bound";

export interface BinarySearchState {
  values: number[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  range: [number, number] | null;
}

export const BINARY_SEARCH_CODE: Record<SearchMode, string[]> = {
  exact: [
    "int binarySearch(vector<int>& arr, int target) {",
    "  int low = 0, high = arr.size() - 1;",
    "  while (low <= high) {",
    "    int mid = low + (high - low) / 2;",
    "    if (arr[mid] == target) return mid;",
    "    if (arr[mid] < target) low = mid + 1;",
    "    else high = mid - 1;",
    "  }",
    "  return -1;  // not present",
    "}",
  ],
  "lower-bound": [
    "int lowerBound(vector<int>& arr, int target) {",
    "  int low = 0, high = arr.size() - 1;",
    "  int answer = arr.size();  // default: past the end",
    "  while (low <= high) {",
    "    int mid = low + (high - low) / 2;",
    "    if (arr[mid] >= target) {",
    "      answer = mid;      // candidate, look further left",
    "      high = mid - 1;",
    "    } else {",
    "      low = mid + 1;",
    "    }",
    "  }",
    "  return answer;",
    "}",
  ],
};

function snapshot(
  values: number[],
  low: number,
  high: number,
  mid: number | null,
  extra: { found?: number; answer?: number } = {},
): BinarySearchState {
  const tones: Record<number, Tone> = {};
  values.forEach((_, i) => {
    if (i < low || i > high) tones[i] = "dim";
  });
  if (mid !== null && mid >= 0 && mid < values.length) tones[mid] = "compare";
  if (extra.answer !== undefined && extra.answer < values.length) tones[extra.answer] = tones[extra.answer] === "compare" ? "compare" : "active";
  if (extra.found !== undefined) tones[extra.found] = "found";
  const pointers: Pointer[] = [];
  if (low <= values.length) pointers.push({ label: "low", index: Math.min(low, values.length), tone: "window" });
  if (high >= 0) pointers.push({ label: "high", index: high, tone: "bad" });
  if (mid !== null) pointers.push({ label: "mid", index: mid, tone: "compare" });
  return { values, tones, pointers, range: low <= high ? [low, high] : null };
}

export function binarySearchFrames(values: number[], target: number, mode: SearchMode): Frame<BinarySearchState>[] {
  const frames: Frame<BinarySearchState>[] = [];
  let low = 0;
  let high = values.length - 1;
  let steps = 0;

  if (mode === "exact") {
    frames.push({ state: snapshot(values, low, high, null), line: 1, message: `Search for ${target}. The whole array [${low}..${high}] is still possible.`, vars: { low, high, mid: null, target, steps } });
    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      steps++;
      frames.push({ state: snapshot(values, low, high, mid), line: 3, message: `Look at the middle: arr[${mid}] = ${values[mid]}.`, vars: { low, high, mid, target, steps } });
      if (values[mid] === target) {
        frames.push({ state: snapshot(values, low, high, mid, { found: mid }), line: 4, message: `arr[${mid}] equals ${target}. Found it in ${steps} step${steps === 1 ? "" : "s"}!`, vars: { low, high, mid, target, steps } });
        return frames;
      }
      if (values[mid] < target) {
        low = mid + 1;
        frames.push({ state: snapshot(values, low, high, mid), line: 5, message: `${values[mid]} < ${target}, so the target can only be to the right. Throw away the left half.`, vars: { low, high, mid, target, steps } });
      } else {
        high = mid - 1;
        frames.push({ state: snapshot(values, low, high, mid), line: 6, message: `${values[mid]} > ${target}, so the target can only be to the left. Throw away the right half.`, vars: { low, high, mid, target, steps } });
      }
    }
    frames.push({ state: snapshot(values, low, high, null), line: 8, message: `low (${low}) passed high (${high}): the search space is empty, so ${target} is not in the array.`, vars: { low, high, mid: null, target, steps } });
    return frames;
  }

  let answer = values.length;
  frames.push({ state: snapshot(values, low, high, null), line: 2, message: `Find the first index whose value is >= ${target}. Default answer is n = ${values.length} (past the end).`, vars: { low, high, mid: null, answer, target } });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    steps++;
    frames.push({ state: snapshot(values, low, high, mid, { answer }), line: 4, message: `Check the middle: arr[${mid}] = ${values[mid]}.`, vars: { low, high, mid, answer, target } });
    if (values[mid] >= target) {
      answer = mid;
      high = mid - 1;
      frames.push({ state: snapshot(values, low, high, mid, { answer }), line: 6, message: `${values[mid]} >= ${target}: index ${mid} works. Remember it, then look left for an earlier one.`, vars: { low, high, mid, answer, target } });
    } else {
      low = mid + 1;
      frames.push({ state: snapshot(values, low, high, mid, { answer }), line: 9, message: `${values[mid]} < ${target}: too small, the answer is to the right.`, vars: { low, high, mid, answer, target } });
    }
  }
  const final = snapshot(values, low, high, null, answer < values.length ? { found: answer } : {});
  frames.push({
    state: final,
    line: 12,
    message:
      answer < values.length
        ? `Done in ${steps} steps: the lower bound of ${target} is index ${answer} (value ${values[answer]}).`
        : `Every value is smaller than ${target}, so the lower bound is n = ${values.length}.`,
    vars: { low, high, mid: null, answer, target },
  });
  return frames;
}
