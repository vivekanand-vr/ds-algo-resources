import type { Frame } from "../types";

export const FIB_CODE = [
  "int fib(int n) {",
  "    if (n <= 1) return n;          // base case",
  "    int left = fib(n - 1);",
  "    int right = fib(n - 2);",
  "    return left + right;",
  "}",
];

export const FIB_MEMO_CODE = [
  "int fib(int n, vector<int>& memo) {",
  "    if (n <= 1) return n;            // base case",
  "    if (memo[n] != -1) return memo[n]; // already solved",
  "    int left = fib(n - 1, memo);",
  "    int right = fib(n - 2, memo);",
  "    return memo[n] = left + right;   // remember it",
  "}",
];

export const SUBSETS_CODE = [
  "void subsets(int index, vector<int>& nums,",
  "             vector<int>& current, vector<vector<int>>& result) {",
  "    if (index == nums.size()) {",
  "        result.push_back(current);   // a leaf = one subset",
  "        return;",
  "    }",
  "    current.push_back(nums[index]);  // take nums[index]",
  "    subsets(index + 1, nums, current, result);",
  "    current.pop_back();              // undo the choice",
  "    subsets(index + 1, nums, current, result); // skip it",
  "}",
];

export type CallStatus = "active" | "waiting" | "done" | "memo";

export interface CallNode {
  id: number;
  parent: number | null;
  label: string;
  /** text on the edge from the parent (e.g. "take 2") */
  edge?: string;
  depth: number;
  x: number;
  children: number[];
}

export interface RecursionState {
  /** every call of the whole run, with a fixed layout */
  nodes: CallNode[];
  /** calls created so far (ids < visible are drawn) */
  visible: number;
  status: Record<number, CallStatus>;
  results: Record<number, string>;
  active: number | null;
  stack: number[];
  output: string[];
}

interface Builder {
  nodes: CallNode[];
  frames: Frame<RecursionState>[];
  status: Record<number, CallStatus>;
  results: Record<number, string>;
  stack: number[];
  output: string[];
}

function newBuilder(): Builder {
  return { nodes: [], frames: [], status: {}, results: {}, stack: [], output: [] };
}

function call(b: Builder, parent: number | null, label: string, edge?: string) {
  const node: CallNode = {
    id: b.nodes.length,
    parent,
    label,
    edge,
    depth: parent === null ? 0 : b.nodes[parent].depth + 1,
    x: 0,
    children: [],
  };
  b.nodes.push(node);
  if (parent !== null) {
    b.nodes[parent].children.push(node.id);
    b.status[parent] = "waiting";
  }
  b.status[node.id] = "active";
  b.stack.push(node.id);
  return node.id;
}

function finish(b: Builder, id: number, result: string, status: CallStatus = "done") {
  b.status[id] = status;
  b.results[id] = result;
  b.stack.pop();
  const parent = b.nodes[id].parent;
  if (parent !== null) b.status[parent] = "active";
}

function snap(b: Builder, line: number, message: string, vars: Frame<RecursionState>["vars"] = {}) {
  const active = b.stack.length ? b.stack[b.stack.length - 1] : null;
  b.frames.push({
    line,
    message,
    vars: { depth: b.stack.length, calls: b.nodes.length, ...vars },
    state: {
      nodes: b.nodes, // same array; layout is filled in at the end
      visible: b.nodes.length,
      status: { ...b.status },
      results: { ...b.results },
      active,
      stack: [...b.stack],
      output: [...b.output],
    },
  });
}

/** leaves get consecutive x; parents sit over the middle of their children */
function layout(nodes: CallNode[]) {
  let next = 0;
  const place = (id: number): number => {
    const node = nodes[id];
    if (node.children.length === 0) {
      node.x = next++;
      return node.x;
    }
    const xs = node.children.map(place);
    node.x = (xs[0] + xs[xs.length - 1]) / 2;
    return node.x;
  };
  if (nodes.length) place(0);
}

export function fibFrames(n: number, memoized: boolean): Frame<RecursionState>[] {
  const b = newBuilder();
  const memo = new Map<number, number>();
  const fib = (k: number, parent: number | null, edge?: string): number => {
    const id = call(b, parent, `fib(${k})`, edge);
    snap(b, 0, `Call fib(${k}). It goes on top of the call stack and waits for its own answer.`, { n: k });
    if (k <= 1) {
      finish(b, id, String(k));
      snap(b, 1, `fib(${k}) is a base case: return ${k} immediately, no more calls.`, { n: k, returns: k });
      return k;
    }
    if (memoized && memo.has(k)) {
      const value = memo.get(k)!;
      finish(b, id, String(value), "memo");
      snap(b, 2, `fib(${k}) was solved before. The memo returns ${value} instantly and a whole subtree is skipped.`, { n: k, returns: value });
      return value;
    }
    const left = fib(k - 1, id, "n-1");
    snap(b, memoized ? 3 : 2, `Back in fib(${k}): left = fib(${k - 1}) = ${left}. Now the right branch.`, { n: k, left });
    const right = fib(k - 2, id, "n-2");
    const value = left + right;
    if (memoized) memo.set(k, value);
    finish(b, id, String(value));
    snap(b, memoized ? 5 : 4, `fib(${k}) = ${left} + ${right} = ${value}. Pop it and hand the value to the caller.`, { n: k, left, right, returns: value });
    return value;
  };
  const answer = fib(n, null);
  layout(b.nodes);
  b.frames.push({
    ...b.frames[b.frames.length - 1],
    line: memoized ? 5 : 4,
    message: memoized
      ? `fib(${n}) = ${answer} using only ${b.nodes.length} calls: memoization makes it O(n).`
      : `fib(${n}) = ${answer} took ${b.nodes.length} calls. The same subproblems repeat, which is why plain recursion is O(2^n).`,
  });
  return b.frames;
}

export function subsetFrames(nums: number[]): Frame<RecursionState>[] {
  const b = newBuilder();
  const current: number[] = [];
  const show = (arr: number[]) => `{${arr.join(",")}}`;
  const rec = (index: number, parent: number | null, edge?: string) => {
    const id = call(b, parent, `i=${index} ${show(current)}`, edge);
    snap(b, 0, `subsets(index = ${index}) with current = ${show(current)}.`, { index, current: show(current) });
    if (index === nums.length) {
      b.output.push(show(current));
      snap(b, 3, `index == n: every element has been decided. ${show(current)} is one subset.`, { index, current: show(current) });
      finish(b, id, show(current));
      snap(b, 4, "Return to the caller so it can try its other choice.", { index });
      return;
    }
    current.push(nums[index]);
    snap(b, 6, `Choice 1: take ${nums[index]}. current = ${show(current)}.`, { index, current: show(current) });
    rec(index + 1, id, `take ${nums[index]}`);
    current.pop();
    snap(b, 8, `Undo: pop ${nums[index]} so the second branch starts from the same state.`, { index, current: show(current) });
    rec(index + 1, id, `skip ${nums[index]}`);
    finish(b, id, "done");
    snap(b, 9, `Both choices for ${nums[index]} are explored. Return.`, { index, current: show(current) });
  };
  rec(0, null);
  layout(b.nodes);
  b.frames.push({
    ...b.frames[b.frames.length - 1],
    line: 9,
    message: `Done: 2^${nums.length} = ${b.output.length} subsets, one per leaf of the recursion tree.`,
  });
  return b.frames;
}
