import type { Frame, Pointer, Tone } from "../types";

export interface SlidingWindowState {
  chars: string[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  range: [number, number] | null;
  inWindow: string[];
  best: [number, number] | null;
}

export const SLIDING_WINDOW_CODE = [
  "int lengthOfLongestSubstring(string s) {",
  "  unordered_set<char> inWindow;",
  "  int left = 0, bestLength = 0;",
  "  for (int right = 0; right < s.size(); right++) {",
  "    while (inWindow.count(s[right])) {",
  "      inWindow.erase(s[left]);  // shrink from the left",
  "      left++;",
  "    }",
  "    inWindow.insert(s[right]);",
  "    bestLength = max(bestLength, right - left + 1);",
  "  }",
  "  return bestLength;",
  "}",
];

export function slidingWindowFrames(text: string): Frame<SlidingWindowState>[] {
  const chars = [...text];
  const frames: Frame<SlidingWindowState>[] = [];
  const inWindow = new Set<string>();
  let left = 0;
  let bestLength = 0;
  let best: [number, number] | null = null;

  const push = (right: number, line: number, message: string, highlight: Record<number, Tone> = {}) => {
    const tones: Record<number, Tone> = {};
    chars.forEach((_, i) => {
      if (right >= 0 && i >= left && i <= right) tones[i] = "window";
      else if (i < left) tones[i] = "dim";
    });
    Object.assign(tones, highlight);
    const pointers: Pointer[] = [{ label: "L", index: left, tone: "active" }];
    if (right >= 0) pointers.push({ label: "R", index: Math.min(right, chars.length - 1), tone: "swap" });
    frames.push({
      state: {
        chars,
        tones,
        pointers,
        range: right >= left ? [left, right] : null,
        inWindow: [...inWindow],
        best,
      },
      line,
      message,
      vars: { left, right: right < 0 ? null : right, windowSize: right >= left ? right - left + 1 : 0, bestLength },
    });
  };

  push(-1, 2, `Find the longest stretch of "${text}" with no repeated character. The window starts empty.`);
  for (let right = 0; right < chars.length; right++) {
    const c = chars[right];
    push(right, 3, `Try to extend the window with s[${right}] = '${c}'.`, { [right]: "compare" });
    while (inWindow.has(c)) {
      push(right, 4, `'${c}' is already inside the window, so it would repeat. Shrink from the left.`, { [right]: "bad", [chars.indexOf(c, left)]: "bad" });
      inWindow.delete(chars[left]);
      left++;
      push(right, 6, `Dropped s[${left - 1}] = '${chars[left - 1]}'. Window is now [${left}..${right - 1}].`, { [right]: "compare" });
    }
    inWindow.add(c);
    const length = right - left + 1;
    if (length > bestLength) {
      bestLength = length;
      best = [left, right];
      push(right, 9, `Window "${chars.slice(left, right + 1).join("")}" has length ${length}: a new best!`, { [right]: "found" });
    } else {
      push(right, 8, `Add '${c}'. Window "${chars.slice(left, right + 1).join("")}" (length ${length}) does not beat ${bestLength}.`);
    }
  }
  const tones: Record<number, Tone> = {};
  if (best) for (let i = best[0]; i <= best[1]; i++) tones[i] = "found";
  frames.push({
    state: { chars, tones, pointers: [], range: best, inWindow: [...inWindow], best },
    line: 11,
    message: best
      ? `Done. The longest substring without repeats is "${chars.slice(best[0], best[1] + 1).join("")}" with length ${bestLength}. Each character entered and left the window at most once: O(n).`
      : "Empty string: the answer is 0.",
    vars: { bestLength },
  });
  return frames;
}
