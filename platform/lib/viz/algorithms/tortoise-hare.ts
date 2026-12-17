import type { Frame } from "../types";

export const TORTOISE_HARE_CODE = [
  "ListNode* detectCycle(ListNode* head) {",
  "    ListNode* slow = head;",
  "    ListNode* fast = head;",
  "    while (fast != nullptr && fast->next != nullptr) {",
  "        slow = slow->next;           // 1 step",
  "        fast = fast->next->next;     // 2 steps",
  "        if (slow == fast) {          // they met inside the loop",
  "            ListNode* entry = head;",
  "            while (entry != slow) {  // phase 2",
  "                entry = entry->next;",
  "                slow = slow->next;",
  "            }",
  "            return entry;            // loop start",
  "        }",
  "    }",
  "    return nullptr;                  // fast hit the end: no loop",
  "}",
];

export interface HareState {
  values: number[];
  next: (number | null)[];
  slow: number | null;
  fast: number | null;
  entry: number | null;
  phase: 1 | 2;
  meet: number | null;
  answer: number | null | "none";
}

export function tortoiseHareFrames(values: number[], cyclePos: number): Frame<HareState>[] {
  const n = values.length;
  const next: (number | null)[] = values.map((_, i) => (i + 1 < n ? i + 1 : cyclePos >= 0 && cyclePos < n ? cyclePos : null));
  const frames: Frame<HareState>[] = [];
  const label = (i: number | null) => (i === null ? "null" : `node(${values[i]}) @${i}`);
  let slow: number | null = 0;
  let fast: number | null = 0;
  let entry: number | null = null;
  let phase: 1 | 2 = 1;
  let meet: number | null = null;

  const push = (line: number, message: string, answer: HareState["answer"] = null) =>
    frames.push({
      line,
      message,
      state: { values, next, slow, fast, entry, phase, meet, answer },
      vars: { slow: label(slow), fast: label(fast), ...(phase === 2 ? { entry: label(entry) } : {}), phase },
    });

  push(1, "Both pointers start at the head. The tortoise (slow) moves 1 node per step, the hare (fast) moves 2.");
  let guard = 0;
  while (fast !== null && next[fast] !== null && guard++ < 60) {
    push(3, `fast is at ${label(fast)} and fast->next exists, so the hare can take two more steps.`);
    slow = next[slow!];
    push(4, `slow steps once to ${label(slow)}.`);
    fast = next[next[fast]!];
    push(5, `fast steps twice to ${label(fast)}. Inside a loop the gap between them shrinks by 1 every step, so they must meet.`);
    if (slow === fast) {
      meet = slow;
      push(6, `They meet at ${label(slow)}! That proves there is a cycle. Now find where it starts.`);
      phase = 2;
      entry = 0;
      push(7, "Phase 2: put a new pointer at the head. The head-to-loop-start distance equals the meeting-point-to-loop-start distance (going round).");
      while (entry !== slow && guard++ < 120) {
        push(8, `entry (${label(entry)}) and slow (${label(slow)}) differ, so move both one step.`);
        entry = next[entry!];
        slow = next[slow!];
        push(10, `entry -> ${label(entry)}, slow -> ${label(slow)}.`);
      }
      push(12, `They meet at ${label(entry)}: this node is where the loop begins.`, entry);
      return frames;
    }
  }
  push(3, fast === null ? "fast became null: the hare ran off the end." : "fast->next is null: the hare is at the last node.");
  push(15, "A list with a loop never ends, so reaching null proves there is no cycle. Return nullptr.", "none");
  return frames;
}
