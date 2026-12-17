import type { Frame, Pointer, Tone } from "../types";

export interface BracketState {
  chars: string[];
  tones: Record<number, Tone>;
  pointers: Pointer[];
  /** indices of open brackets on the stack, bottom first */
  stack: number[];
  focus: number | null;
  verdict: "valid" | "invalid" | null;
}

export const BALANCED_CODE = [
  "bool isBalanced(string s) {",
  "  stack<char> openers;",
  "  for (char c : s) {",
  "    if (c == '(' || c == '[' || c == '{') {",
  "      openers.push(c);",
  "    } else {",
  "      if (openers.empty()) return false;  // nothing to close",
  "      if (!matches(openers.top(), c)) return false;",
  "      openers.pop();",
  "    }",
  "  }",
  "  return openers.empty();  // leftovers were never closed",
  "}",
];

const PAIR: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

export function bracketFrames(text: string): Frame<BracketState>[] {
  const chars = [...text];
  const frames: Frame<BracketState>[] = [];
  const stack: number[] = [];
  const matched = new Set<number>();

  const push = (
    i: number,
    line: number,
    message: string,
    extra: { tones?: Record<number, Tone>; focus?: number | null; verdict?: BracketState["verdict"] } = {},
  ) => {
    const tones: Record<number, Tone> = {};
    for (const m of matched) tones[m] = "done";
    for (const s of stack) tones[s] = "window";
    if (i >= 0 && i < chars.length && !extra.tones?.[i]) tones[i] = "active";
    Object.assign(tones, extra.tones ?? {});
    frames.push({
      state: {
        chars,
        tones,
        pointers: i >= 0 && i < chars.length ? [{ label: "c", index: i, tone: "active" }] : [],
        stack: [...stack],
        focus: extra.focus ?? null,
        verdict: extra.verdict ?? null,
      },
      line,
      message,
      vars: { i: i >= 0 && i < chars.length ? i : null, c: i >= 0 && i < chars.length ? chars[i] : null, "stack size": stack.length },
    });
  };

  push(-1, 1, "Every closer must match the most recent unmatched opener: that is exactly what a stack's top gives us.");
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === "(" || c === "[" || c === "{") {
      stack.push(i);
      push(i, 4, `'${c}' opens something. Push it and wait for its partner.`);
      continue;
    }
    if (!PAIR[c]) {
      push(i, 2, `'${c}' is not a bracket. Skip it.`, { tones: { [i]: "dim" } });
      continue;
    }
    if (stack.length === 0) {
      push(i, 6, `'${c}' tries to close, but the stack is empty. Unbalanced!`, { tones: { [i]: "bad" }, verdict: "invalid" });
      return frames;
    }
    const top = stack[stack.length - 1];
    if (chars[top] !== PAIR[c]) {
      push(i, 7, `'${c}' does not match the top '${chars[top]}'. Unbalanced!`, { tones: { [i]: "bad", [top]: "bad" }, focus: top, verdict: "invalid" });
      return frames;
    }
    push(i, 7, `'${c}' matches the top '${chars[top]}'.`, { tones: { [i]: "found", [top]: "found" }, focus: top });
    stack.pop();
    matched.add(i);
    matched.add(top);
    push(i, 8, `Pop '${chars[top]}': that pair is closed.`);
  }
  if (stack.length) {
    const tones: Record<number, Tone> = {};
    for (const s of stack) tones[s] = "bad";
    push(-1, 11, `The string ended with ${stack.length} opener${stack.length > 1 ? "s" : ""} never closed. Unbalanced!`, { tones, verdict: "invalid" });
  } else {
    push(-1, 11, "The stack is empty at the end: every bracket found its partner. Balanced!", { verdict: "valid" });
  }
  return frames;
}
