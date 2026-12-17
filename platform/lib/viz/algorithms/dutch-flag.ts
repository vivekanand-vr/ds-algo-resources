import type { Frame, Pointer } from "../types";

export interface DutchFlagState {
  values: number[];
  pointers: Pointer[];
  /** indices being swapped in this frame */
  swapping: number[];
  low: number;
  mid: number;
  high: number;
}

export const DUTCH_FLAG_CODE = [
  "void sortColors(vector<int>& arr) {",
  "  int low = 0, mid = 0, high = arr.size() - 1;",
  "  // [0..low-1] = 0s, [low..mid-1] = 1s, [high+1..] = 2s",
  "  while (mid <= high) {",
  "    if (arr[mid] == 0) {",
  "      swap(arr[low], arr[mid]);",
  "      low++; mid++;",
  "    } else if (arr[mid] == 1) {",
  "      mid++;",
  "    } else {",
  "      swap(arr[mid], arr[high]);",
  "      high--;  // don't move mid: the swapped-in value is unchecked",
  "    }",
  "  }",
  "}",
];

export function dutchFlagFrames(input: number[]): Frame<DutchFlagState>[] {
  const values = [...input];
  const frames: Frame<DutchFlagState>[] = [];
  let low = 0;
  let mid = 0;
  let high = values.length - 1;

  const push = (line: number, message: string, swapping: number[] = []) => {
    const pointers: Pointer[] = [
      { label: "low", index: low, tone: "bad" },
      { label: "mid", index: mid, tone: "active" },
    ];
    if (high >= 0) pointers.push({ label: "high", index: high, tone: "window" });
    frames.push({
      state: { values: [...values], pointers, swapping, low, mid, high },
      line,
      message,
      vars: { low, mid, high, "arr[mid]": mid < values.length ? values[mid] : null },
    });
  };

  push(1, "Three zones grow inward: 0s on the left, 2s on the right, 1s in the middle. Everything from mid to high is still unknown.");
  while (mid <= high) {
    const value = values[mid];
    if (value === 0) {
      push(4, `arr[mid] = 0 belongs in the left zone.`, [mid]);
      [values[low], values[mid]] = [values[mid], values[low]];
      push(5, `Swap it with arr[low]. The value coming back from low is a 1 (already checked), so both pointers advance.`, [low, mid]);
      low++;
      mid++;
      push(6, `Left zone of 0s now covers [0..${low - 1}].`);
    } else if (value === 1) {
      mid++;
      push(8, `arr[mid] = 1 is already in the middle zone. Just move mid forward.`);
    } else {
      push(9, `arr[mid] = 2 belongs in the right zone.`, [mid]);
      [values[mid], values[high]] = [values[high], values[mid]];
      push(10, `Swap it with arr[high].`, [mid, high]);
      high--;
      push(11, `Shrink the right zone. mid stays put: the value we just swapped in has not been checked yet.`);
    }
  }
  push(14, `mid passed high, so the unknown zone is empty. Sorted in one pass with O(1) extra space.`);
  return frames;
}
