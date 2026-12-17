import type { Frame } from "../types";

export const REVERSE_LIST_CODE = [
  "ListNode* reverseList(ListNode* head) {",
  "    ListNode* prev = nullptr;",
  "    ListNode* curr = head;",
  "    while (curr != nullptr) {",
  "        ListNode* nextNode = curr->next;  // remember the rest",
  "        curr->next = prev;               // flip the arrow",
  "        prev = curr;                     // step prev forward",
  "        curr = nextNode;                 // step curr forward",
  "    }",
  "    return prev;                         // new head",
  "}",
];

export interface ReverseState {
  values: number[];
  next: (number | null)[];
  prev: number | null;
  curr: number | null;
  nextNode: number | null;
  head: number | null;
  /** node whose arrow was just rewired */
  flipped: number | null;
  done: boolean;
}

function name(values: number[], index: number | null) {
  return index === null ? "null" : `node(${values[index]})`;
}

export function reverseListFrames(values: number[]): Frame<ReverseState>[] {
  const frames: Frame<ReverseState>[] = [];
  const next: (number | null)[] = values.map((_, i) => (i + 1 < values.length ? i + 1 : null));
  let prev: number | null = null;
  let curr: number | null = values.length ? 0 : null;
  let nextNode: number | null = null;

  const push = (line: number, message: string, extra: Partial<ReverseState> = {}) => {
    frames.push({
      line,
      message,
      state: {
        values,
        next: [...next],
        prev,
        curr,
        nextNode,
        head: values.length ? 0 : null,
        flipped: null,
        done: false,
        ...extra,
      },
      vars: { prev: name(values, prev), curr: name(values, curr), nextNode: name(values, nextNode) },
    });
  };

  push(1, "prev starts at null: the reversed part is empty, and the old head will end up pointing to null.");
  push(2, "curr starts at the head. Everything from curr onwards is still in the original order.");

  while (curr !== null) {
    push(3, `curr is ${name(values, curr)}, not null, so there is still an arrow to flip.`);
    nextNode = next[curr];
    push(4, `Save curr->next (${name(values, nextNode)}) first. Once the arrow flips, this is the only way back to the rest of the list.`);
    next[curr] = prev;
    push(5, `Flip the arrow: ${name(values, curr)} now points to ${name(values, prev)} instead of forwards.`, { flipped: curr });
    prev = curr;
    push(6, `prev moves to ${name(values, prev)}. The reversed part now ends here.`);
    curr = nextNode;
    push(7, curr === null ? "curr moves to the saved next, which is null: we have fallen off the end." : `curr moves to the saved ${name(values, curr)}, the first node not yet reversed.`);
  }

  push(3, "curr is null, so the loop stops. Every arrow has been flipped.");
  frames.push({
    line: 9,
    message: `Return prev: ${name(values, prev)} is the new head. O(n) time, O(1) extra space.`,
    state: { values, next: [...next], prev, curr, nextNode, head: prev, flipped: null, done: true },
    vars: { prev: name(values, prev), curr: "null", nextNode: "null" },
  });
  return frames;
}
