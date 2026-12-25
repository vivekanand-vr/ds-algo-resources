// A visualization is a pure function: inputs -> list of frames. The player only draws frames.

/** active: being looked at now · compare: weighed against it · change: just written
 *  done: final · mark: remembered (best, pivot, window) · dim: out of play */
export type Tone = 'active' | 'compare' | 'change' | 'done' | 'mark' | 'dim';
export type Val = string | number;
export type Tones = Record<string, Tone>;

export type Cell = { id: Val; v: Val; hole?: boolean };
export type TreeNode = { id: Val; v: Val; parent: Val | null; side?: 'l' | 'r'; slot?: number };

export type View =
  | { k: 'array'; label?: string; cells: Cell[]; tones?: Tones; ptr?: Record<string, number>; range?: [number, number]; bars?: boolean; index?: Val[] | false; empty?: string }
  | { k: 'stack'; label: string; items: Val[]; tone?: Tone }
  | { k: 'queue'; label: string; items: Val[]; tone?: Tone; ends?: [string, string] }
  | { k: 'map'; label: string; entries: [Val, Val][]; hot?: Val; empty?: string }
  | { k: 'list'; vals: Val[]; next: (number | null)[]; ptr: Record<string, number | null>; tones?: Tones }
  | { k: 'tree'; label?: string; nodes: TreeNode[]; shown?: number; tones?: Tones; ptr?: Record<string, Val | null>; badges?: Record<string, Val> }
  | { k: 'graph'; nodes: { id: number; x: number; y: number }[]; edges: { a: number; b: number; w?: number }[]; directed?: boolean; tones?: Tones; edgeTones?: Tones; badges?: Record<string, Val> }
  | { k: 'grid'; label?: string; rows: Val[][]; tones?: Tones; rowHead?: Val[]; colHead?: Val[] };

export type Frame = {
  /** text of the C++ line being executed; append "@2" for its second occurrence */
  at: string;
  note: string;
  vars?: Record<string, Val | boolean>;
  views: View[];
};

export type Input = {
  key: string;
  label: string;
  kind: 'ints' | 'int' | 'text' | 'tree';
  value: string;
  /** limits: number of items (ints, tree), length (text) or value (int) */
  max: number;
  min?: number;
  /** allowed range of each number in a list */
  range?: [number, number];
  pattern?: RegExp;
  hint?: string;
};

export type Args = Record<string, any>;

export type Viz = {
  id: string;
  title: string;
  /** heading in the visualizer gallery */
  group: string;
  blurb: string;
  /** the C++ file this animates: code and page link both come from it */
  file: string;
  /** which functions of that file to show, by how their first line starts */
  fns: string[];
  inputs: Input[];
  /** a rule across inputs; returns the message to show when it is broken */
  check?: (args: Args) => string | null;
  build: (args: Args) => Frame[];
};

export class Rec {
  frames: Frame[] = [];
  add(at: string, note: string, views: View[], vars?: Frame['vars']) {
    if (this.frames.length < 600) this.frames.push({ at, note, views, vars });
  }
}

export const cells = (a: Val[]): Cell[] => a.map((v, i) => ({ id: i, v }));
export const span = (from: number, to: number, tone: Tone): Tones => {
  const t: Tones = {};
  for (let i = from; i <= to; i++) t[i] = tone;
  return t;
};

export function parseInput(input: Input, raw: string): { value?: any; error?: string } {
  const s = raw.trim();
  const int = (x: string) => (/^-?\d+$/.test(x) ? Number(x) : NaN);
  if (input.kind === 'int') {
    const v = int(s);
    const min = input.min ?? 0;
    if (Number.isNaN(v) || v < min || v > input.max) return { error: `${input.label}: enter a whole number from ${min} to ${input.max}.` };
    return { value: v };
  }
  if (input.kind === 'text') {
    if (s.length < (input.min ?? 1) || s.length > input.max) return { error: `${input.label}: use ${input.min ?? 1} to ${input.max} characters.` };
    if (input.pattern && !input.pattern.test(s)) return { error: `${input.label}: ${input.hint}.` };
    return { value: s };
  }
  const parts = s.split(/[\s,]+/).filter(Boolean);
  const [lo, hi] = input.range ?? [-99, 99];
  if (parts.length < (input.min ?? 1) || parts.length > input.max) return { error: `${input.label}: enter ${input.min ?? 1} to ${input.max} values, separated by commas.` };
  const out = parts.map((p) => (input.kind === 'tree' && p === 'null' ? null : int(p)));
  if (out.some((v) => v !== null && (Number.isNaN(v) || v < lo || v > hi))) {
    return { error: `${input.label}: every value must be a whole number from ${lo} to ${hi}${input.kind === 'tree' ? ', or null' : ''}.` };
  }
  if (input.kind === 'tree' && out[0] === null) return { error: `${input.label}: the first value is the root and cannot be null.` };
  return { value: out };
}

export type BinNode = { id: number; v: number; l: BinNode | null; r: BinNode | null };

/** LeetCode-style level order, e.g. [1, 2, 3, null, 4] */
export function treeFrom(level: (number | null)[]): { root: BinNode; nodes: TreeNode[] } {
  const nodes: TreeNode[] = [];
  const make = (v: number, parent: number | null, side?: 'l' | 'r'): BinNode => {
    const n = { id: nodes.length, v, l: null, r: null };
    nodes.push({ id: n.id, v, parent, side });
    return n;
  };
  const root = make(level[0]!, null);
  const queue = [root];
  for (let i = 1; i < level.length && queue.length; ) {
    const p = queue.shift()!;
    for (const side of ['l', 'r'] as const) {
      const v = level[i++];
      if (v == null) continue;
      p[side] = make(v, p.id, side);
      queue.push(p[side]!);
    }
  }
  return { root, nodes };
}

/** Finds which displayed code line a frame's `at` text refers to. */
export function lineOf(lines: string[], at: string): number {
  const [, text, nth] = at.match(/^(.*?)(?:@(\d))?$/s)!;
  let left = Number(nth ?? 1);
  return lines.findIndex((l) => l.includes(text) && --left === 0);
}

/** Cuts the named top-level functions (or classes) out of a C++ source. */
export function pickFunctions(code: string, starts: string[]): string[] {
  const src = code.split('\n');
  const out: string[] = [];
  for (const s of starts) {
    const from = src.findIndex((l) => l.startsWith(s));
    if (from < 0) throw new Error(`No line starts with "${s}"`);
    let depth = 0;
    let opened = false;
    let to = from;
    for (; to < src.length; to++) {
      const l = src[to].replace(/\/\/.*$/, '').replace(/'[{}]'/g, '');
      for (const c of l) {
        if (c === '{') (depth++, (opened = true));
        if (c === '}') depth--;
      }
      if (opened && depth <= 0) break;
    }
    if (out.length) out.push('');
    out.push(...src.slice(from, to + 1));
  }
  return out;
}
