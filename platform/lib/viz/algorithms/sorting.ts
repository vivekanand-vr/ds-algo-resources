import type { Frame, Tone } from "../types";

export type SortAlgorithm = "bubble" | "selection" | "insertion" | "merge" | "quick";

export interface SortState {
  values: number[];
  tones: Record<number, Tone>;
}

export const SORT_LABELS: Record<SortAlgorithm, string> = {
  bubble: "Bubble",
  selection: "Selection",
  insertion: "Insertion",
  merge: "Merge",
  quick: "Quick",
};

export const SORT_COMPLEXITY: Record<SortAlgorithm, string> = {
  bubble: "O(n²) time · O(1) space · stable",
  selection: "O(n²) time · O(1) space · not stable",
  insertion: "O(n²) worst, O(n) nearly sorted · O(1) space · stable",
  merge: "O(n log n) time · O(n) space · stable",
  quick: "O(n log n) average, O(n²) worst · O(log n) space · not stable",
};

export const SORT_CODE: Record<SortAlgorithm, string[]> = {
  bubble: [
    "void bubbleSort(vector<int>& arr) {",
    "  int n = arr.size();",
    "  for (int pass = 0; pass < n - 1; pass++) {",
    "    bool swapped = false;",
    "    for (int j = 0; j < n - 1 - pass; j++) {",
    "      if (arr[j] > arr[j + 1]) {",
    "        swap(arr[j], arr[j + 1]);",
    "        swapped = true;",
    "      }",
    "    }",
    "    if (!swapped) break;  // already sorted",
    "  }",
    "}",
  ],
  selection: [
    "void selectionSort(vector<int>& arr) {",
    "  int n = arr.size();",
    "  for (int start = 0; start < n - 1; start++) {",
    "    int minIndex = start;",
    "    for (int j = start + 1; j < n; j++) {",
    "      if (arr[j] < arr[minIndex])",
    "        minIndex = j;",
    "    }",
    "    swap(arr[start], arr[minIndex]);",
    "  }",
    "}",
  ],
  insertion: [
    "void insertionSort(vector<int>& arr) {",
    "  int n = arr.size();",
    "  for (int i = 1; i < n; i++) {",
    "    int key = arr[i];",
    "    int j = i - 1;",
    "    while (j >= 0 && arr[j] > key) {",
    "      arr[j + 1] = arr[j];  // shift right",
    "      j--;",
    "    }",
    "    arr[j + 1] = key;",
    "  }",
    "}",
  ],
  merge: [
    "void mergeSort(vector<int>& arr, int left, int right) {",
    "  if (left >= right) return;",
    "  int mid = left + (right - left) / 2;",
    "  mergeSort(arr, left, mid);",
    "  mergeSort(arr, mid + 1, right);",
    "  // merge the two sorted halves",
    "  vector<int> merged;",
    "  int i = left, j = mid + 1;",
    "  while (i <= mid && j <= right)",
    "    merged.push_back(arr[i] <= arr[j] ? arr[i++] : arr[j++]);",
    "  /* copy leftovers, then write merged back */",
    "  for (int k = 0; k < merged.size(); k++)",
    "    arr[left + k] = merged[k];",
    "}",
  ],
  quick: [
    "int partition(vector<int>& arr, int low, int high) {",
    "  int pivot = arr[high];",
    "  int boundary = low - 1;  // end of the <= pivot zone",
    "  for (int j = low; j < high; j++) {",
    "    if (arr[j] <= pivot) {",
    "      boundary++;",
    "      swap(arr[boundary], arr[j]);",
    "    }",
    "  }",
    "  swap(arr[boundary + 1], arr[high]);",
    "  return boundary + 1;",
    "}",
    "void quickSort(vector<int>& arr, int low, int high) {",
    "  if (low >= high) return;",
    "  int pivotIndex = partition(arr, low, high);",
    "  quickSort(arr, low, pivotIndex - 1);",
    "  quickSort(arr, pivotIndex + 1, high);",
    "}",
  ],
};

class Recorder {
  frames: Frame<SortState>[] = [];
  comparisons = 0;
  swaps = 0;
  done = new Set<number>();
  constructor(public values: number[]) {}

  push(line: number, message: string, highlight: Record<number, Tone> = {}, extra: Record<string, string | number> = {}) {
    const tones: Record<number, Tone> = {};
    for (const i of this.done) tones[i] = "done";
    Object.assign(tones, highlight);
    this.frames.push({
      state: { values: [...this.values], tones },
      line,
      message,
      vars: { comparisons: this.comparisons, swaps: this.swaps, ...extra },
    });
  }
}

function bubble(rec: Recorder) {
  const arr = rec.values;
  const n = arr.length;
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    rec.push(2, `Pass ${pass + 1}: bubble the largest remaining value to the right end.`, {}, { pass });
    for (let j = 0; j < n - 1 - pass; j++) {
      rec.comparisons++;
      rec.push(5, `Compare ${arr[j]} and ${arr[j + 1]}.`, { [j]: "compare", [j + 1]: "compare" }, { pass, j });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        rec.swaps++;
        swapped = true;
        rec.push(6, `${arr[j + 1]} > ${arr[j]}, so swap them: the bigger one keeps moving right.`, { [j]: "swap", [j + 1]: "swap" }, { pass, j });
      }
    }
    rec.done.add(n - 1 - pass);
    rec.push(9, `${arr[n - 1 - pass]} has reached its final spot.`, {}, { pass });
    if (!swapped) {
      for (let k = 0; k < n; k++) rec.done.add(k);
      rec.push(10, "No swaps in this pass, so the array is already sorted. Stop early.", {}, { pass });
      return;
    }
  }
  for (let k = 0; k < n; k++) rec.done.add(k);
}

function selection(rec: Recorder) {
  const arr = rec.values;
  const n = arr.length;
  for (let start = 0; start < n - 1; start++) {
    let minIndex = start;
    rec.push(3, `Find the smallest value in positions ${start}..${n - 1}. Start by assuming it is ${arr[start]}.`, { [start]: "active" }, { start, minIndex });
    for (let j = start + 1; j < n; j++) {
      rec.comparisons++;
      rec.push(5, `Is ${arr[j]} smaller than the current minimum ${arr[minIndex]}?`, { [minIndex]: "active", [j]: "compare" }, { start, minIndex, j });
      if (arr[j] < arr[minIndex]) {
        minIndex = j;
        rec.push(6, `Yes: ${arr[j]} is the new minimum.`, { [minIndex]: "active" }, { start, minIndex, j });
      }
    }
    if (minIndex !== start) {
      [arr[start], arr[minIndex]] = [arr[minIndex], arr[start]];
      rec.swaps++;
      rec.push(8, `Swap the minimum into position ${start}.`, { [start]: "swap", [minIndex]: "swap" }, { start, minIndex });
    }
    rec.done.add(start);
    rec.push(8, `${arr[start]} is now locked in place.`, {}, { start, minIndex });
  }
  for (let k = 0; k < n; k++) rec.done.add(k);
}

function insertion(rec: Recorder) {
  const arr = rec.values;
  const n = arr.length;
  rec.done.add(0);
  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    rec.push(3, `Pick up key = ${key} and insert it into the sorted prefix on its left.`, { [i]: "active" }, { i, key, j });
    while (j >= 0) {
      rec.comparisons++;
      rec.push(5, `Is ${arr[j]} > ${key}? If so it must shift right to make room.`, { [j]: "compare", [j + 1]: "active" }, { i, key, j });
      if (arr[j] <= key) break;
      arr[j + 1] = arr[j];
      rec.swaps++;
      rec.push(6, `Shift ${arr[j]} one step right.`, { [j + 1]: "swap" }, { i, key, j });
      j--;
    }
    arr[j + 1] = key;
    for (let k = 0; k <= i; k++) rec.done.add(k);
    rec.push(9, `Drop ${key} into position ${j + 1}. The first ${i + 1} values are sorted.`, { [j + 1]: "found" }, { i, key, j });
  }
}

function merge(rec: Recorder) {
  const arr = rec.values;
  const n = arr.length;
  const range = (a: number, b: number, tone: Tone) => {
    const out: Record<number, Tone> = {};
    for (let k = a; k <= b; k++) out[k] = tone;
    return out;
  };
  const sort = (left: number, right: number) => {
    if (left >= right) return;
    const mid = left + Math.floor((right - left) / 2);
    rec.push(2, `Split [${left}..${right}] at mid = ${mid}.`, { ...range(left, mid, "window"), ...range(mid + 1, right, "compare") }, { left, mid, right });
    sort(left, mid);
    sort(mid + 1, right);
    const merged: number[] = [];
    let i = left;
    let j = mid + 1;
    while (i <= mid && j <= right) {
      rec.comparisons++;
      rec.push(9, `Merge: take the smaller of ${arr[i]} and ${arr[j]}.`, { ...range(left, right, "window"), [i]: "compare", [j]: "compare" }, { left, mid, right, i, j });
      if (arr[i] <= arr[j]) merged.push(arr[i++]);
      else merged.push(arr[j++]);
    }
    while (i <= mid) merged.push(arr[i++]);
    while (j <= right) merged.push(arr[j++]);
    for (let k = 0; k < merged.length; k++) {
      arr[left + k] = merged[k];
      rec.swaps++;
    }
    rec.push(12, `[${left}..${right}] is now one sorted run: ${merged.join(", ")}.`, range(left, right, "found"), { left, mid, right });
  };
  sort(0, n - 1);
  for (let k = 0; k < n; k++) rec.done.add(k);
}

function quick(rec: Recorder) {
  const arr = rec.values;
  const n = arr.length;
  const sort = (low: number, high: number) => {
    if (low > high) return;
    if (low === high) {
      rec.done.add(low);
      return;
    }
    const pivot = arr[high];
    let boundary = low - 1;
    rec.push(1, `Partition [${low}..${high}] around pivot ${pivot} (the last element).`, { [high]: "active" }, { low, high, pivot, boundary });
    for (let j = low; j < high; j++) {
      rec.comparisons++;
      rec.push(4, `Is ${arr[j]} <= pivot ${pivot}?`, { [high]: "active", [j]: "compare" }, { low, high, pivot, boundary, j });
      if (arr[j] <= pivot) {
        boundary++;
        [arr[boundary], arr[j]] = [arr[j], arr[boundary]];
        rec.swaps++;
        rec.push(6, `Yes: grow the "small" zone and swap ${arr[boundary]} into it.`, { [high]: "active", [boundary]: "swap", [j]: "swap" }, { low, high, pivot, boundary, j });
      }
    }
    [arr[boundary + 1], arr[high]] = [arr[high], arr[boundary + 1]];
    rec.swaps++;
    const pivotIndex = boundary + 1;
    rec.done.add(pivotIndex);
    rec.push(9, `Put the pivot between the zones: ${pivot} is now at its final index ${pivotIndex}.`, { [pivotIndex]: "found" }, { low, high, pivot, pivotIndex });
    sort(low, pivotIndex - 1);
    sort(pivotIndex + 1, high);
  };
  sort(0, n - 1);
  for (let k = 0; k < n; k++) rec.done.add(k);
}

export function sortingFrames(input: number[], algorithm: SortAlgorithm): Frame<SortState>[] {
  const rec = new Recorder([...input]);
  rec.push(0, `Start ${SORT_LABELS[algorithm].toLowerCase()} sort on ${input.length} values.`);
  ({ bubble, selection, insertion, merge, quick })[algorithm](rec);
  rec.push(SORT_CODE[algorithm].length - 1, `Sorted! ${rec.comparisons} comparisons and ${rec.swaps} ${algorithm === "merge" || algorithm === "insertion" ? "writes" : "swaps"}.`);
  return rec.frames;
}
