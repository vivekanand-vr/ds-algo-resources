import type { Frame, Pointer, Tone } from "../types";

export interface MonotonicStackState {
  values: number[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  /** indices on the stack, bottom first */
  stack: number[];
  /** the stack entry being popped / compared (index into values) */
  stackFocus: number | null;
  result: (number | null)[];
}

export const MONOTONIC_STACK_CODE = [
  "vector<int> nextGreaterElement(vector<int>& arr) {",
  "  int n = arr.size();",
  "  vector<int> result(n, -1);",
  "  stack<int> candidates;  // values, decreasing from bottom to top",
  "  for (int i = n - 1; i >= 0; i--) {",
  "    // anything <= arr[i] can never be an answer for the left side",
  "    while (!candidates.empty() && candidates.top() <= arr[i])",
  "      candidates.pop();",
  "    if (!candidates.empty()) result[i] = candidates.top();",
  "    candidates.push(arr[i]);",
  "  }",
  "  return result;",
  "}",
];

export function monotonicStackFrames(values: number[]): Frame<MonotonicStackState>[] {
  const frames: Frame<MonotonicStackState>[] = [];
  const stack: number[] = [];
  const result: (number | null)[] = values.map(() => null);
  const n = values.length;

  const push = (i: number, line: number, message: string, focus: number | null = null, tone: Tone = "active") => {
    const tones: Record<number, Tone> = {};
    for (let k = i + 1; k < n; k++) tones[k] = stack.includes(k) ? "window" : "dim";
    if (i >= 0 && i < n) tones[i] = tone;
    if (focus !== null) tones[focus] = "compare";
    frames.push({
      state: {
        values,
        tones,
        pointers: i >= 0 && i < n ? [{ label: "i", index: i, tone: "active" }] : [],
        stack: [...stack],
        stackFocus: focus,
        result: [...result],
      },
      line,
      message,
      vars: { i: i >= 0 && i < n ? i : null, "arr[i]": i >= 0 && i < n ? values[i] : null, "stack top": stack.length ? values[stack[stack.length - 1]] : null },
    });
  };

  push(n, 4, "Walk from right to left. The stack holds the values that could still be a 'next greater' for something on the left.");
  for (let i = n - 1; i >= 0; i--) {
    push(i, 4, `Look at arr[${i}] = ${values[i]}.`);
    while (stack.length && values[stack[stack.length - 1]] <= values[i]) {
      const top = stack[stack.length - 1];
      push(i, 6, `Top ${values[top]} <= ${values[i]}: it is hidden behind ${values[i]} forever, so pop it.`, top);
      stack.pop();
    }
    if (stack.length) {
      const top = stack[stack.length - 1];
      result[i] = values[top];
      push(i, 8, `The top ${values[top]} is the first greater value to the right of ${values[i]}.`, top, "found");
    } else {
      result[i] = -1;
      push(i, 8, `The stack is empty: nothing to the right is greater than ${values[i]}, so the answer is -1.`, null, "bad");
    }
    stack.push(i);
    push(i, 9, `Push ${values[i]}: it may be the next greater element for values further left.`);
  }
  push(-1, 11, `Done. Each value is pushed once and popped at most once, so the whole scan is O(n).`);
  return frames;
}
