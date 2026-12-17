import type { Frame, Pointer, Tone } from "../types";

export interface KadaneState {
  values: number[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  range: [number, number] | null;
  /** best sum of a subarray ending at each index (filled as we go) */
  endingHere: (number | null)[];
}

export const KADANE_CODE = [
  "int maxSubArray(vector<int>& arr) {",
  "  int currentSum = arr[0], bestSum = arr[0];",
  "  for (int i = 1; i < arr.size(); i++) {",
  "    // extend the previous subarray, or start fresh here",
  "    currentSum = max(arr[i], currentSum + arr[i]);",
  "    bestSum = max(bestSum, currentSum);",
  "  }",
  "  return bestSum;",
  "}",
];

export function kadaneFrames(values: number[]): Frame<KadaneState>[] {
  const frames: Frame<KadaneState>[] = [];
  const endingHere: (number | null)[] = values.map(() => null);
  let currentSum = values[0];
  let bestSum = values[0];
  let start = 0;
  let best: [number, number] = [0, 0];
  endingHere[0] = currentSum;

  const push = (i: number, line: number, message: string, highlight: Record<number, Tone> = {}) => {
    const tones: Record<number, Tone> = {};
    for (let k = best[0]; k <= best[1]; k++) tones[k] = "done";
    Object.assign(tones, highlight);
    frames.push({
      state: {
        values,
        tones,
        pointers: [
          { label: "start", index: start, tone: "window" },
          { label: "i", index: i, tone: "active" },
        ],
        range: [start, i],
        endingHere: [...endingHere],
      },
      line,
      message,
      vars: { i, currentSum, bestSum, bestRange: `[${best[0]}..${best[1]}]` },
    });
  };

  push(0, 1, `The best subarray ending at index 0 is just [${values[0]}], so currentSum = bestSum = ${values[0]}.`, { 0: "active" });
  for (let i = 1; i < values.length; i++) {
    const extend = currentSum + values[i];
    const restart = values[i];
    if (restart > extend) {
      push(i, 4, `Extend gives ${currentSum} + ${values[i]} = ${extend}, starting fresh gives ${restart}. The old run only hurts, so drop it and restart here.`, { [i]: "swap" });
      currentSum = restart;
      start = i;
    } else {
      push(i, 4, `Extend gives ${currentSum} + ${values[i]} = ${extend}, starting fresh gives ${restart}. Keep extending.`, { [i]: "compare" });
      currentSum = extend;
    }
    endingHere[i] = currentSum;
    if (currentSum > bestSum) {
      bestSum = currentSum;
      best = [start, i];
      push(i, 5, `currentSum = ${currentSum} beats the best. New best subarray is [${start}..${i}].`, { [i]: "found" });
    } else {
      push(i, 5, `currentSum = ${currentSum} does not beat bestSum = ${bestSum}.`, { [i]: "active" });
    }
  }
  const tones: Record<number, Tone> = {};
  for (let k = best[0]; k <= best[1]; k++) tones[k] = "found";
  frames.push({
    state: { values, tones, pointers: [], range: best, endingHere: [...endingHere] },
    line: 7,
    message: `Maximum subarray sum is ${bestSum}, from [${values.slice(best[0], best[1] + 1).join(", ")}]. One pass, O(n) time, O(1) space.`,
    vars: { currentSum, bestSum, bestRange: `[${best[0]}..${best[1]}]` },
  });
  return frames;
}
