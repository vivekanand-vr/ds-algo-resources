import type { Frame, Pointer, Tone } from "../types";

export interface TwoPointerState {
  values: number[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  range: [number, number] | null;
}

export const TWO_POINTERS_CODE = [
  "vector<int> pairWithSum(vector<int>& arr, int target) {",
  "  int left = 0, right = arr.size() - 1;",
  "  while (left < right) {",
  "    int sum = arr[left] + arr[right];",
  "    if (sum == target) return {left, right};",
  "    if (sum < target) left++;   // need a bigger sum",
  "    else right--;               // need a smaller sum",
  "  }",
  "  return {-1, -1};",
  "}",
];

function snap(values: number[], left: number, right: number, highlight: Tone | null, found = false): TwoPointerState {
  const tones: Record<number, Tone> = {};
  values.forEach((_, i) => {
    if (i < left || i > right) tones[i] = "dim";
  });
  if (left <= right && highlight) {
    tones[left] = found ? "found" : highlight;
    tones[right] = found ? "found" : highlight;
  }
  const pointers: Pointer[] = [];
  if (left < values.length) pointers.push({ label: "left", index: left, tone: "active" });
  if (right >= 0) pointers.push({ label: "right", index: right, tone: "swap" });
  return { values, tones, pointers, range: left <= right ? [left, right] : null };
}

export function twoPointerFrames(values: number[], target: number): Frame<TwoPointerState>[] {
  const frames: Frame<TwoPointerState>[] = [];
  let left = 0;
  let right = values.length - 1;
  frames.push({
    state: snap(values, left, right, null),
    line: 1,
    message: `Start with the smallest value on the left and the largest on the right. Target sum = ${target}.`,
    vars: { left, right, sum: null, target },
  });
  while (left < right) {
    const sum = values[left] + values[right];
    frames.push({
      state: snap(values, left, right, "compare"),
      line: 3,
      message: `${values[left]} + ${values[right]} = ${sum}.`,
      vars: { left, right, sum, target },
    });
    if (sum === target) {
      frames.push({
        state: snap(values, left, right, "compare", true),
        line: 4,
        message: `${sum} equals the target. Pair found at indices (${left}, ${right})!`,
        vars: { left, right, sum, target },
      });
      return frames;
    }
    if (sum < target) {
      left++;
      frames.push({
        state: snap(values, left, right, null),
        line: 5,
        message: `${sum} < ${target}. Moving right inward can only shrink the sum, so move left forward to grow it.`,
        vars: { left, right, sum, target },
      });
    } else {
      right--;
      frames.push({
        state: snap(values, left, right, null),
        line: 6,
        message: `${sum} > ${target}. Moving left forward can only grow the sum, so move right inward to shrink it.`,
        vars: { left, right, sum, target },
      });
    }
  }
  frames.push({
    state: snap(values, left, right, null),
    line: 8,
    message: `The pointers met. No pair adds up to ${target}.`,
    vars: { left, right, sum: null, target },
  });
  return frames;
}
