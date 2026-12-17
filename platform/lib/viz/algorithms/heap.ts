import type { Frame, Tone } from "../types";

export type HeapOperation = { type: "push"; value: number } | { type: "pop" } | { type: "heapify"; values: number[] };

export interface HeapState {
  heap: number[];
  tones: Record<number, Tone>;
  /** value most recently removed by pop */
  popped: number | null;
}

export const HEAP_CODE: Record<HeapOperation["type"], string[]> = {
  push: [
    "void push(vector<int>& heap, int value) {",
    "  heap.push_back(value);  // new leaf at the end",
    "  int child = heap.size() - 1;",
    "  while (child > 0) {",
    "    int parent = (child - 1) / 2;",
    "    if (heap[parent] <= heap[child]) break;",
    "    swap(heap[parent], heap[child]);  // sift up",
    "    child = parent;",
    "  }",
    "}",
  ],
  pop: [
    "int pop(vector<int>& heap) {",
    "  int smallest = heap[0];",
    "  heap[0] = heap.back();  // last leaf becomes the root",
    "  heap.pop_back();",
    "  siftDown(heap, 0);",
    "  return smallest;",
    "}",
    "void siftDown(vector<int>& heap, int parent) {",
    "  while (true) {",
    "    int left = 2 * parent + 1, right = left + 1;",
    "    int smallest = parent;",
    "    if (left < heap.size() && heap[left] < heap[smallest]) smallest = left;",
    "    if (right < heap.size() && heap[right] < heap[smallest]) smallest = right;",
    "    if (smallest == parent) return;",
    "    swap(heap[parent], heap[smallest]);",
    "    parent = smallest;",
    "  }",
    "}",
  ],
  heapify: [
    "void heapify(vector<int>& heap) {",
    "  // leaves are already heaps; fix every parent bottom-up",
    "  for (int i = heap.size() / 2 - 1; i >= 0; i--)",
    "    siftDown(heap, i);",
    "}",
    "void siftDown(vector<int>& heap, int parent) {",
    "  while (true) {",
    "    int left = 2 * parent + 1, right = left + 1;",
    "    int smallest = parent;",
    "    if (left < heap.size() && heap[left] < heap[smallest]) smallest = left;",
    "    if (right < heap.size() && heap[right] < heap[smallest]) smallest = right;",
    "    if (smallest == parent) return;",
    "    swap(heap[parent], heap[smallest]);",
    "    parent = smallest;",
    "  }",
    "}",
  ],
};

export function heapFrames(base: number[], op: HeapOperation | null): Frame<HeapState>[] {
  const frames: Frame<HeapState>[] = [];
  let heap = [...base];
  let popped: number | null = null;
  const push = (line: number, message: string, tones: Record<number, Tone> = {}) => {
    frames.push({ state: { heap: [...heap], tones, popped }, line, message, vars: { size: heap.length, min: heap.length ? heap[0] : null } });
  };

  // siftDown shared by pop and heapify. `offset` maps to the code line numbers.
  const siftDown = (start: number, offset: number) => {
    let parent = start;
    for (;;) {
      const left = 2 * parent + 1;
      const right = left + 1;
      let smallest = parent;
      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
      const children: Record<number, Tone> = { [parent]: "active" };
      if (left < heap.length) children[left] = "compare";
      if (right < heap.length) children[right] = "compare";
      if (smallest === parent) {
        push(offset + 6, left < heap.length ? `${heap[parent]} is no bigger than its children, so it has settled.` : `${heap[parent]} is a leaf, nothing to compare.`, { [parent]: "done" });
        return;
      }
      push(offset + 4, `Compare ${heap[parent]} with its children: the smallest is ${heap[smallest]}.`, children);
      [heap[parent], heap[smallest]] = [heap[smallest], heap[parent]];
      push(offset + 7, `Swap so the smaller value moves up. ${heap[smallest]} keeps sinking.`, { [parent]: "swap", [smallest]: "swap" });
      parent = smallest;
    }
  };

  if (!op) {
    push(0, heap.length ? "This is a min-heap: every parent is <= its children, so the minimum sits at the root." : "The heap is empty. Push some values!");
    return frames;
  }

  if (op.type === "push") {
    heap.push(op.value);
    let child = heap.length - 1;
    push(1, `Add ${op.value} as the next leaf, keeping the tree complete.`, { [child]: "active" });
    while (child > 0) {
      const parent = Math.floor((child - 1) / 2);
      push(5, `Compare with parent ${heap[parent]}.`, { [child]: "active", [parent]: "compare" });
      if (heap[parent] <= heap[child]) {
        push(5, `${heap[parent]} <= ${heap[child]}: heap order holds. Done.`, { [child]: "done" });
        return frames;
      }
      [heap[parent], heap[child]] = [heap[child], heap[parent]];
      push(6, `${heap[parent]} is smaller than its parent, so swap them (sift up).`, { [parent]: "swap", [child]: "swap" });
      child = parent;
    }
    push(8, `${heap[0]} reached the root: it is the new minimum.`, { 0: "found" });
    return frames;
  }

  if (op.type === "pop") {
    if (!heap.length) {
      push(0, "The heap is empty: nothing to pop.");
      return frames;
    }
    popped = heap[0];
    push(1, `The minimum is always at the root: ${popped}.`, { 0: "found" });
    const last = heap[heap.length - 1];
    heap[0] = last;
    heap.pop();
    if (!heap.length) {
      push(5, `Popped ${popped}. The heap is now empty.`);
      return frames;
    }
    push(2, `Move the last leaf (${last}) to the root to keep the tree complete. Now it is probably too big.`, { 0: "bad" });
    siftDown(0, 7);
    push(5, `Returned ${popped}. The new minimum is ${heap[0]}.`, { 0: "found" });
    return frames;
  }

  heap = [...op.values];
  push(0, `Start from the raw array [${heap.join(", ")}]. It is a complete tree but not yet a heap.`);
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    push(3, `Sift down index ${i} (${heap[i]}). Everything below it is already a valid heap.`, { [i]: "active" });
    siftDown(i, 5);
  }
  push(4, `Heap built in O(n): most nodes are near the bottom and barely move. Minimum = ${heap[0]}.`, { 0: "found" });
  return frames;
}
