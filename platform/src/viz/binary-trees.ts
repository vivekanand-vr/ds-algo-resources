// Binary Trees module. Recursive pre/in/postorder and level order live in trees.ts.
import { type Args, type BinNode, type Example, flat, type Input, out, plural, Rec, row, span, type Tones, treeFrom, type TreeNode, type Val, type View, type Viz } from './core.ts';

const T = 'Module 13-Binary Trees/01-Traversals/';
const M = 'Module 13-Binary Trees/02-Medium/';
const H = 'Module 13-Binary Trees/03-Hard/';
const G = 'Binary trees';
type Maybe = BinNode | null;
const tree = (value: string, over: Partial<Input> = {}): Input => ({ key: 'level', label: 'Tree, level by level', kind: 'tree', value, min: 1, max: 15, ...over });
const num = (key: string, label: string, value: string, min = -99, max = 99): Input => ({ key, label, kind: 'int', value, min, max });
/** Examples: a label, the tree, then the other inputs in order. */
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(['level', ...keys].flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const all = (n: Maybe): BinNode[] => (n ? [n, ...all(n.l), ...all(n.r)] : []);
const tint = (list: Maybe[], tone: Tones[string]): Tones => Object.fromEntries(list.flatMap((n) => (n ? [[n.id, tone]] : [])));
const bracket = (a: Val[]) => `[${a.join(', ')}]`;
const csv = (a: Val[]) => (a.length ? a.join(', ') : 'none');
/** Level order with null for gaps, the way the inputs are written. */
export const levelText = (root: Maybe) => {
  const res: Val[] = [];
  const q: Maybe[] = [root];
  while (q.length) {
    const n = q.shift()!;
    res.push(n ? n.v : 'null');
    if (n) q.push(n.l, n.r);
  }
  while (res.at(-1) === 'null') res.pop();
  return res.join(', ');
};
const tv = (nodes: TreeNode[], tones: Tones, extra: Partial<Extract<View, { k: 'tree' }>> = {}): View => ({ k: 'tree', nodes, tones, ...extra });
const unique = ({ level }: Args) => {
  const vals = (level as (number | null)[]).filter((x) => x !== null);
  return new Set(vals).size === vals.length ? null : 'Tree: every value must be different.';
};
const holds = (level: (number | null)[], v: number) => level.includes(v);

// ---------- traversals ----------

const represent = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const lines: string[] = [];
  const done: Tones = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra }), out('printed', lines)];
  r.add('void printNodes', 'Each node holds a value and two pointers, left and right. A missing child is nullptr. Print every node with its children, starting at the root.', view({ [root.id]: 'active' }));
  const go = (n: BinNode) => {
    const line = `${n.v}: ${n.l?.v ?? '-'}, ${n.r?.v ?? '-'}`;
    lines.push(line);
    done[n.id] = 'done';
    r.add('cout << "node " << node->val << ": left = ";', `node ${n.v}: left = ${n.l ? n.l.v : '- (nullptr)'}, right = ${n.r ? n.r.v : '- (nullptr)'}.`, view({ [n.id]: 'active', ...tint([n.l, n.r], 'compare') }));
    if (n.l) go(n.l);
    if (n.r) go(n.r);
  };
  go(root);
  r.add('void printNodes', `Every node is printed: ${plural(lines.length, 'node')}.`, view(), { ans: lines.join('; ') });
  return r.frames;
};

const iterPre = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const stk: BinNode[] = [root];
  const res: number[] = [];
  const done: Tones = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...tint(stk, 'mark'), ...done, ...extra }), { k: 'stack', label: 'stk', items: stk.map((n) => n.v) }, out('result', res)];
  r.add('stk.push(root);', `Push the root, ${root.v}. The top of the stack is always the next node to visit.`, view());
  while (stk.length) {
    const n = stk.pop()!;
    res.push(n.v);
    done[n.id] = 'done';
    r.add('result.push_back(node->val);', `Pop ${n.v} and record it.`, view({ [n.id]: 'active' }));
    if (n.r) {
      stk.push(n.r);
      r.add('if (node->right) stk.push(node->right);', `Push the right child ${n.r.v} first, so it waits under the left one.`, view({ [n.id]: 'active', [n.r.id]: 'change' }));
    }
    if (n.l) {
      stk.push(n.l);
      r.add('if (node->left) stk.push(node->left);', `Push the left child ${n.l.v}: it is on top, so it comes next.`, view({ [n.id]: 'active', [n.l.id]: 'change' }));
    }
  }
  r.add('return result;@2', `The stack is empty. Preorder: ${res.join(', ')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

const iterIn = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const stk: BinNode[] = [];
  const res: number[] = [];
  const done: Tones = {};
  let curr: Maybe = root;
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...tint(stk, 'mark'), ...done, ...extra }, { ptr: { curr: curr?.id ?? null } }), { k: 'stack', label: 'stk', items: stk.map((n) => n.v) }, out('result', res)];
  r.add('TreeNode* curr = root;', 'Go left as far as possible, stacking every node passed: each one waits until its left side is finished.', view());
  while (curr || stk.length) {
    while (curr) {
      stk.push(curr);
      const c: BinNode = curr;
      curr = curr.l;
      r.add('stk.push(curr);', `Push ${c.v} and go left${c.l ? ` to ${c.l.v}` : ': there is nothing there'}.`, view({ [c.id]: 'change' }));
    }
    const n = stk.pop()!;
    res.push(n.v);
    done[n.id] = 'done';
    curr = n;
    r.add('result.push_back(curr->val);', `Pop ${n.v}: everything on its left is recorded. Record ${n.v}.`, view({ [n.id]: 'active' }));
    curr = n.r;
    r.add('curr = curr->right;', n.r ? `Now handle its right subtree, starting at ${n.r.v}.` : `${n.v} has no right child.${stk.length ? ` The next node waiting is ${stk.at(-1)!.v}.` : ''}`, view(n.r ? { [n.r.id]: 'active' } : {}));
  }
  r.add('return result;', `Nothing is left. Inorder: ${res.join(', ')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

const iterPost = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const stk: BinNode[] = [root];
  const res: number[] = [];
  const done: Tones = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...tint(stk, 'mark'), ...done, ...extra }), { k: 'stack', label: 'stk', items: stk.map((n) => n.v) }, out('result', res)];
  r.add('stk.push(root);', 'Collect node, right, left with a stack (the mirror of preorder), then reverse it to get left, right, node.', view());
  while (stk.length) {
    const n = stk.pop()!;
    res.push(n.v);
    done[n.id] = 'done';
    r.add('result.push_back(node->val);', `Pop ${n.v} and record it.`, view({ [n.id]: 'active' }));
    if (n.l) {
      stk.push(n.l);
      r.add('if (node->left) stk.push(node->left);', `Push the left child ${n.l.v} first, so the right one comes out before it.`, view({ [n.id]: 'active', [n.l.id]: 'change' }));
    }
    if (n.r) {
      stk.push(n.r);
      r.add('if (node->right) stk.push(node->right);', `Push the right child ${n.r.v}: it is on top.`, view({ [n.id]: 'active', [n.r.id]: 'change' }));
    }
  }
  r.add('reverse(result.begin(), result.end());', `Node, right, left order: ${res.join(', ')}. Reverse it.`, view());
  res.reverse();
  r.add('return result;@2', `Postorder: ${res.join(', ')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

const morris = (mode: 'in' | 'pre') => ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const thread = new Map<number, BinNode>(); // pred id -> the node its right pointer leads back to
  const res: number[] = [];
  const done: Tones = {};
  let curr: Maybe = root;
  let pred: Maybe = null;
  const right = (n: BinNode) => n.r ?? thread.get(n.id) ?? null;
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra }, { ptr: { curr: curr?.id ?? null, pred: pred?.id ?? null }, badges: Object.fromEntries([...thread].map(([id, to]) => [id, `→${to.v}`])) }), out('result', res)];
  const record = (n: BinNode) => {
    res.push(n.v);
    done[n.id] = 'done';
  };
  r.add('TreeNode* curr = root;', `No stack: before going into a left subtree, make its last ${mode === 'in' ? 'inorder' : 'preorder'} node point back to the current one (a thread, shown as →). The thread is the way back up, and it is removed on the second visit.`, view());
  while (curr) {
    const c: BinNode = curr;
    if (!c.l) {
      record(c);
      const next = right(c);
      r.add('result.push_back(curr->val);', `${c.v} has no left child: record it, then go right${next ? ` to ${next.v}${thread.get(c.id) ? ' along the thread' : ''}` : ''}.`, view({ [c.id]: 'active' }));
      curr = next;
      continue;
    }
    let p: BinNode = c.l;
    while (right(p) && right(p) !== c) p = right(p)!;
    pred = p;
    r.add('while (pred->right && pred->right != curr) pred = pred->right;', `The rightmost node of ${c.v}'s left subtree is ${p.v}.`, view({ [c.id]: 'active', [p.id]: 'compare' }));
    if (!right(p)) {
      thread.set(p.id, c);
      if (mode === 'pre') {
        record(c);
        r.add('result.push_back(curr->val);@2', `First visit to ${c.v}: thread ${p.v} back to it, record ${c.v}, then go left.`, view({ [c.id]: 'active', [p.id]: 'change' }));
      } else r.add('pred->right = curr;', `First visit to ${c.v}: thread ${p.v} back to it, then go left to ${c.l.v}.`, view({ [c.id]: 'active', [p.id]: 'change' }));
      curr = c.l;
    } else {
      thread.delete(p.id);
      if (mode === 'in') {
        record(c);
        r.add('result.push_back(curr->val);@2', `Back at ${c.v} through the thread: its left subtree is done. Remove the thread and record ${c.v}.`, view({ [c.id]: 'active', [p.id]: 'change' }));
      } else r.add('pred->right = nullptr;', `Back at ${c.v} through the thread: its left subtree is done. Remove the thread and go right.`, view({ [c.id]: 'active', [p.id]: 'change' }));
      curr = right(c);
    }
    pred = null;
  }
  r.add('return result;', `Every thread is gone again. ${mode === 'in' ? 'Inorder' : 'Preorder'}: ${res.join(', ')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

// ---------- heights and paths ----------

/** Postorder walks that give each node a number, shown as a badge. */
const heights = (kind: 'depth' | 'balanced' | 'diameter' | 'gain') => ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const badges: Record<string, Val> = {};
  const done: Tones = {};
  let best = kind === 'gain' ? -Infinity : 0;
  let bestAt: Maybe = null;
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...(bestAt ? { [bestAt.id]: 'mark' } : {}), ...extra }, { badges: { ...badges } })];
  const intro = { depth: 'The depth of a node is 1 more than the deeper of its two subtrees. An empty subtree has depth 0.', balanced: 'Work out heights from the bottom. A node whose subtrees differ by more than 1 reports -1, and -1 is passed all the way up.', diameter: 'At every node, the longest path that turns there is left height + right height. Only one side can continue upward, so return the taller side + 1.', gain: 'Each node returns the best downward sum starting at it. A negative side is not worth taking, so it counts as 0. The best path that bends at the node is value + left + right.' }[kind];
  r.add({ depth: 'int maxDepth', balanced: 'int height', diameter: 'int diameterOfBinaryTree', gain: 'int maxPathSum' }[kind], intro, view());
  const go = (n: Maybe): number => {
    if (!n) return 0;
    const a = go(n.l);
    const b = go(n.r);
    done[n.id] = 'done';
    if (kind === 'depth') {
      const d = Math.max(a, b) + 1;
      badges[n.id] = d;
      r.add('return max(leftDepth, rightDepth) + 1;', `${n.v}: left depth ${a}, right depth ${b}. Depth ${d}.`, view({ [n.id]: 'change' }), { leftDepth: a, rightDepth: b });
      return d;
    }
    if (kind === 'balanced') {
      const bad = a === -1 || b === -1 || Math.abs(a - b) > 1;
      const h = bad ? -1 : Math.max(a, b) + 1;
      badges[n.id] = h;
      r.add(bad ? 'if (leftHeight == -1 || rightHeight == -1 || abs(leftHeight - rightHeight) > 1) return -1;' : 'return max(leftHeight, rightHeight) + 1;', bad ? (a === -1 || b === -1 ? `${n.v}: a subtree below is already unbalanced. Pass -1 up.` : `${n.v}: heights ${a} and ${b} differ by more than 1. Unbalanced: -1.`) : `${n.v}: heights ${a} and ${b} differ by at most 1. Height ${h}.`, view({ [n.id]: bad ? 'compare' : 'change' }), { leftHeight: a, rightHeight: b });
      return h;
    }
    if (kind === 'diameter') {
      if (a + b > best) [best, bestAt] = [a + b, n];
      badges[n.id] = Math.max(a, b) + 1;
      r.add('diameter = max(diameter, leftHeight + rightHeight);', `${n.v}: heights ${a} + ${b} = ${a + b} edges through it. Longest so far ${best}.`, view({ [n.id]: 'change' }), { leftHeight: a, rightHeight: b, diameter: best });
      return Math.max(a, b) + 1;
    }
    const [lg, rg] = [Math.max(0, a), Math.max(0, b)];
    if (n.v + lg + rg > best) [best, bestAt] = [n.v + lg + rg, n];
    badges[n.id] = n.v + Math.max(lg, rg);
    r.add('best = max(best, node->val + leftGain + rightGain);', `${n.v}: left gain ${lg}${a < 0 ? ` (${a} dropped)` : ''}, right gain ${rg}${b < 0 ? ` (${b} dropped)` : ''}. A path bending here sums to ${n.v + lg + rg}. Best so far ${best}. Upward it offers ${badges[n.id]}.`, view({ [n.id]: 'change' }), { leftGain: lg, rightGain: rg, best });
    return n.v + Math.max(lg, rg);
  };
  const top = go(root);
  if (kind === 'depth') r.add('int maxDepth', `The tree is ${top} levels deep.`, view(), { ans: top });
  if (kind === 'balanced') r.add('return height(root) != -1;', top === -1 ? 'Some node is out of balance: false.' : `Every node is in balance (height ${top}): true.`, view(), { ans: top !== -1 });
  if (kind === 'diameter') r.add('return diameter;', `The longest path has ${plural(best, 'edge')}.`, view(), { ans: best });
  if (kind === 'gain') r.add('return best;', `The best path sum is ${best}.`, view(), { ans: best });
  return r.frames;
};

const sameTree = ({ level, other }: Args) => {
  const r = new Rec();
  const A = treeFrom(level);
  const B = treeFrom(other);
  const ta: Tones = {};
  const tb: Tones = {};
  const view = (x: Maybe = null, y: Maybe = null, tone: Tones[string] = 'active'): View[] => [tv(A.nodes, { ...ta, ...tint([x], tone) }, { label: 'p' }), tv(B.nodes, { ...tb, ...tint([y], tone) }, { label: 'q' })];
  r.add('bool isSameTree', 'Walk both trees together. At every position both must be empty, or both hold the same value.', view(A.root, B.root));
  const go = (p: Maybe, q: Maybe): boolean => {
    if (!p && !q) return true;
    if (!p || !q) {
      r.add('if (!p || !q) return false;', `${p ? `p has ${p.v}` : `q has ${q!.v}`} where the other tree has nothing: the shapes differ.`, view(p, q, 'compare'));
      return false;
    }
    if (p.v !== q.v) {
      r.add('return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);', `${p.v} ≠ ${q.v}.`, view(p, q, 'compare'));
      return false;
    }
    ta[p.id] = 'done';
    tb[q.id] = 'done';
    r.add('return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);', `Both hold ${p.v}. Compare the left children, then the right ones.`, view(p, q));
    return go(p.l, q.l) && go(p.r, q.r);
  };
  const ok = go(A.root, B.root);
  r.add('bool isSameTree', ok ? 'Every position matches: true.' : 'The trees differ: false.', view(), { ans: ok });
  return r.frames;
};

const symmetric = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const done: Tones = {};
  const view = (x: Maybe = null, y: Maybe = null, tone: Tones[string] = 'active'): View[] => [tv(nodes, { ...done, ...tint([x, y], tone) })];
  r.add('return isMirror(root->left, root->right);', 'The tree is symmetric when its left subtree mirrors its right one: compare outer pairs and inner pairs.', view(root.l, root.r));
  const go = (a: Maybe, b: Maybe): boolean => {
    if (!a && !b) {
      if (a === root.l && b === root.r) r.add('if (!a && !b) return true;', 'Both sides of the root are empty: a mirror of each other.', view());
      return true;
    }
    if (!a || !b) {
      r.add('if (!a || !b) return false;', `${(a ?? b)!.v} has no partner on the other side.`, view(a, b, 'compare'));
      return false;
    }
    if (a.v !== b.v) {
      r.add('return a->val == b->val && isMirror(a->left, b->right) && isMirror(a->right, b->left);', `${a.v} and ${b.v} sit in mirrored places but differ.`, view(a, b, 'compare'));
      return false;
    }
    done[a.id] = done[b.id] = 'done';
    r.add('return a->val == b->val && isMirror(a->left, b->right) && isMirror(a->right, b->left);', a === b ? `${a.v}.` : `${a.v} and ${b.v} match. Next: the outer pair, then the inner pair.`, view(a, b));
    return go(a.l, b.r) && go(a.r, b.l);
  };
  done[root.id] = 'done';
  const ok = go(root.l, root.r);
  r.add('bool isSymmetric', ok ? 'Every pair matched: true.' : 'The tree is not a mirror image of itself: false.', view(), { ans: ok });
  return r.frames;
};

const paths = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const res: string[] = [];
  const on: BinNode[] = [];
  const done: Tones = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...tint(on, 'mark'), ...extra }), out('result', res)];
  r.add('collect(root, to_string(root->val), result);', `Start the path with the root, ${root.v}. Extend it one child at a time; at a leaf it is complete.`, view({ [root.id]: 'active' }));
  const go = (n: BinNode, path: string) => {
    on.push(n);
    if (!n.l && !n.r) {
      res.push(path);
      done[n.id] = 'done';
      r.add('result.push_back(path);', `${n.v} is a leaf: record ${path}.`, view({ [n.id]: 'change' }));
    }
    if (n.l) {
      r.add('if (node->left) collect(', `Go left: ${path}->${n.l.v}.`, view({ [n.l.id]: 'active' }));
      go(n.l, `${path}->${n.l.v}`);
    }
    if (n.r) {
      r.add('if (node->right) collect(', `Go right: ${path}->${n.r.v}.`, view({ [n.r.id]: 'active' }));
      go(n.r, `${path}->${n.r.v}`);
    }
    on.pop();
  };
  go(root, String(root.v));
  r.add('return result;@2', `${plural(res.length, 'root-to-leaf path')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

// ---------- level by level ----------

const levels = (kind: 'zigzag' | 'right') => ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const q: BinNode[] = [root];
  const res: Val[][] = [];
  const done: Tones = {};
  let cur: Val[] = [];
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...tint(q, 'mark'), ...done, ...extra }), { k: 'queue', label: 'q', items: q.map((n) => n.v), ends: ['front', 'back'] }, ...(kind === 'zigzag' ? [out('level', cur), out('result', res.map(bracket))] : [out('result', res.map((x) => x[0]))])];
  r.add('q.push(root);', kind === 'zigzag' ? 'Read the tree level by level with a queue. The queue always runs left to right; only the place each value is written flips on every other level.' : 'Read the tree level by level. The last node of each level is the one seen from the right.', view());
  let ltr = true;
  while (q.length) {
    const size = q.length;
    cur = Array(size).fill('');
    for (let i = 0; i < size; i++) {
      const n = q.shift()!;
      done[n.id] = 'done';
      if (kind === 'zigzag') {
        const index = ltr ? i : size - 1 - i;
        cur[index] = n.v;
        r.add('level[index] = node->val;', `${n.v} goes to position ${index} of this level (${ltr ? 'left to right' : 'right to left'}).`, view({ [n.id]: 'active' }), { levelSize: size, i, index });
      } else if (i === size - 1) {
        res.push([n.v]);
        r.add('if (i == levelSize - 1) result.push_back(node->val);', `${n.v} is the last of its level: it is what you see from the right.`, view({ [n.id]: 'change' }), { levelSize: size, i });
      }
      if (n.l) q.push(n.l);
      if (n.r) q.push(n.r);
    }
    if (kind === 'zigzag') {
      res.push(cur);
      r.add('result.push_back(level);', `Level ${res.length}: ${bracket(cur)}. Flip the direction.`, view());
      ltr = !ltr;
    }
  }
  const ans = kind === 'zigzag' ? res.map(bracket).join(' ') : res.map((x) => x[0]).join(', ');
  r.add('return result;@2', kind === 'zigzag' ? `Zigzag order: ${ans}.` : `The right side view is ${ans}.`, view(), { ans });
  return r.frames;
};

const width = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  let q: [BinNode, number][] = [[root, 0]];
  const badges: Record<string, Val> = {};
  const done: Tones = {};
  let best = 0;
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra }, { badges: { ...badges } })];
  r.add('q.push({root, 0});', 'Number the positions in each level as in a full tree: children of position i are 2i + 1 and 2i + 2. The width of a level is last - first + 1, gaps included. Indices are re-based each level so they stay small.', view());
  while (q.length) {
    const first = q[0][1];
    const next: [BinNode, number][] = [];
    for (const [n, idx] of q) {
      badges[n.id] = idx - first;
      done[n.id] = 'done';
      const off = idx - first;
      if (n.l) next.push([n.l, 2 * off + 1]);
      if (n.r) next.push([n.r, 2 * off + 2]);
    }
    const w = q.at(-1)![1] - first + 1;
    best = Math.max(best, w);
    r.add('maxWidth = max(maxWidth, lastIndex - firstIndex + 1);', `This level runs from position ${badges[q[0][0].id]} to ${q.at(-1)![1] - first}: width ${w}. Widest so far ${best}.`, view(tint(q.map((x) => x[0]), 'change')), { width: w, maxWidth: best });
    q = next;
  }
  r.add('return (int)maxWidth;', `The widest level has width ${best}.`, view(), { ans: best });
  return r.frames;
};

const views = (kind: 'top' | 'bottom') => ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const q: [BinNode, number][] = [[root, 0]];
  const mp = new Map<number, number>();
  const badges: Record<string, Val> = {};
  const done: Tones = {};
  const name = kind === 'top' ? 'topNodeAt' : 'bottomNodeAt';
  const view = (extra: Tones = {}, hot?: number): View[] => [tv(nodes, { ...done, ...extra }, { badges: { ...badges } }), { k: 'map', label: `${name} (column → value)`, entries: [...mp].sort(([a], [b]) => a - b), hot, empty: 'empty' }];
  r.add('q.push({root, 0});', `Walk level by level and give every node a column: left child -1, right child +1. ${kind === 'top' ? 'The first node seen in a column is the one on top.' : 'A later node in a column is lower (or further right), so it overwrites the earlier one.'}`, view());
  while (q.length) {
    const [n, hd] = q.shift()!;
    badges[n.id] = hd;
    done[n.id] = 'done';
    if (kind === 'top') {
      const fresh = !mp.has(hd);
      if (fresh) mp.set(hd, n.v);
      r.add('topNodeAt.insert({hd, node->data});', fresh ? `${n.v} is the first node in column ${hd}: it is seen from above.` : `Column ${hd} already has ${mp.get(hd)}, which is higher. ${n.v} is hidden.`, view({ [n.id]: fresh ? 'change' : 'compare' }, hd));
    } else {
      const old = mp.get(hd);
      mp.set(hd, n.v);
      r.add('bottomNodeAt[hd] = node->data;', old === undefined ? `${n.v} is the first node in column ${hd}.` : `${n.v} is below ${old} in column ${hd}: it replaces it.`, view({ [n.id]: 'change' }, hd));
    }
    if (n.l) q.push([n.l, hd - 1]);
    if (n.r) q.push([n.r, hd + 1]);
  }
  const ans = [...mp].sort(([a], [b]) => a - b).map(([, v]) => v);
  r.add(`for (const auto& entry : ${name}) result.push_back(entry.second);`, `Read the columns from left to right: ${ans.join(', ')}.`, view(), { ans: ans.join(', ') });
  return r.frames;
};

const vertical = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const list: [number, number, number][] = [];
  const badges: Record<string, Val> = {};
  const done: Tones = {};
  const view = (extra: Tones = {}, label = 'nodes (column, row, value)'): View[] => [tv(nodes, { ...done, ...extra }, { badges: { ...badges } }), out(label, list.map((t) => `(${t.join(', ')})`))];
  r.add('collect(root, 0, 0, nodes);', 'Give every node a row (its depth) and a column (left -1, right +1). Then sort by column, row and value.', view());
  const go = (n: Maybe, rw: number, col: number) => {
    if (!n) return;
    list.push([col, rw, n.v]);
    badges[n.id] = col;
    done[n.id] = 'done';
    r.add('nodes.push_back(make_tuple(col, row, node->val));', `${n.v} is at row ${rw}, column ${col}.`, view({ [n.id]: 'change' }));
    go(n.l, rw + 1, col - 1);
    go(n.r, rw + 1, col + 1);
  };
  go(root, 0, 0);
  list.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  r.add('sort(nodes.begin(), nodes.end());', 'Sorted: column first, then row, then value for nodes in the same place.', view({}, 'nodes, sorted'));
  const res: number[][] = [];
  list.forEach((t, i) => {
    if (!i || t[0] !== list[i - 1][0]) res.push([]);
    res.at(-1)!.push(t[2]);
  });
  r.add('return result;', `Group the sorted nodes by column: ${res.map(bracket).join(' ')}.`, [tv(nodes, done, { badges }), out('result', res.map(bracket))], { ans: res.map(bracket).join(' ') });
  return r.frames;
};

const boundary = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const res: number[] = [];
  const done: Tones = {};
  const leaf = (n: BinNode) => !n.l && !n.r;
  const view = (extra: Tones = {}, more: View[] = []): View[] => [tv(nodes, { ...done, ...extra }), out('result', res), ...more];
  if (leaf(root)) {
    r.add('vector<int> boundaryTraversal', 'The boundary is: the root, the left edge, the leaves, then the right edge from the bottom up.', view());
    r.add('if (isLeaf(root)) return {root->val};', `The root is the only node: list it once.`, view({ [root.id]: 'done' }), { ans: String(root.v) });
    return r.frames;
  }
  res.push(root.v);
  done[root.id] = 'done';
  r.add('result.push_back(root->val);', 'The boundary is: the root, the left edge without leaves, all leaves left to right, then the right edge without leaves from the bottom up. Start with the root.', view({ [root.id]: 'change' }));
  for (let c = root.l; c; c = c.l ?? c.r) {
    if (leaf(c)) {
      r.add('if (!isLeaf(curr)) result.push_back(curr->val);', `${c.v} is a leaf: the leaf pass will add it.`, view({ [c.id]: 'compare' }));
      continue;
    }
    res.push(c.v);
    done[c.id] = 'done';
    r.add('if (!isLeaf(curr)) result.push_back(curr->val);', `Left edge: ${c.v}. Go left if possible, otherwise right.`, view({ [c.id]: 'change' }));
  }
  const leaves = (n: Maybe) => {
    if (!n) return;
    if (leaf(n)) {
      res.push(n.v);
      done[n.id] = 'done';
      r.add('result.push_back(node->val);', `Leaf ${n.v}.`, view({ [n.id]: 'change' }));
      return;
    }
    leaves(n.l);
    leaves(n.r);
  };
  leaves(root);
  const edge: BinNode[] = [];
  for (let c = root.r; c; c = c.r ?? c.l) {
    if (leaf(c)) continue;
    edge.push(c);
    r.add('if (!isLeaf(curr)) boundary.push_back(curr->val);', `Right edge: ${c.v}. It is held back so it can be added from the bottom up.`, view({ [c.id]: 'mark' }, [out('boundary', edge.map((n) => n.v))]));
  }
  for (const n of [...edge].reverse()) {
    res.push(n.v);
    done[n.id] = 'done';
  }
  r.add('result.insert(result.end(), boundary.rbegin(), boundary.rend());', edge.length ? `Add the right edge in reverse: ${[...edge].reverse().map((n) => n.v).join(', ')}.` : 'The root has no right edge above the leaves.', view());
  r.add('return result;@2', `The boundary, anticlockwise: ${res.join(', ')}.`, view(), { ans: res.join(', ') });
  return r.frames;
};

// ---------- hard ----------

const lca = ({ level, p, q }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const done: Tones = {};
  const badges: Record<string, Val> = {};
  const targets = new Set([p, q]);
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...Object.fromEntries(all(root).filter((n) => targets.has(n.v)).map((n) => [n.id, 'mark'])), ...extra }, { badges: { ...badges } })];
  r.add('TreeNode* lowestCommonAncestor', `Search for ${p} and ${q}. Each call returns the one it found below it, or nothing. The first node that gets something from both sides is the answer.`, view());
  const go = (n: Maybe): Maybe => {
    if (!n) return null;
    if (targets.has(n.v)) {
      badges[n.id] = '↑ self';
      r.add('if (root == p || root == q) return root;', `${n.v} is one of the two: return it without looking below.`, view({ [n.id]: 'change' }));
      return n;
    }
    const a = go(n.l);
    const b = go(n.r);
    done[n.id] = 'dim';
    if (a && b) {
      badges[n.id] = '↑ self';
      r.add('if (leftResult && rightResult) return root;', `${n.v} got ${a.v} from the left and ${b.v} from the right: they split here.`, view({ [n.id]: 'done' }));
      return n;
    }
    const up = a ?? b;
    if (up) {
      badges[n.id] = `↑ ${up.v}`;
      r.add('return leftResult ? leftResult : rightResult;', `${n.v} found only ${up.v} below it: pass it up.`, view({ [n.id]: 'active' }));
    }
    return up;
  };
  const ans = go(root)!;
  r.add('TreeNode* lowestCommonAncestor', `The lowest common ancestor of ${p} and ${q} is ${ans.v}.`, view({ [ans.id]: 'done' }), { ans: ans.v });
  return r.frames;
};
const lcaCheck = (args: Args) => unique(args) ?? (holds(args.level, args.p) && holds(args.level, args.q) ? null : 'p and q: both must be values in the tree.');

const childrenSum = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const done: Tones = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra })];
  r.add('bool isSumProperty', 'Every node with a child must equal the sum of its children (a missing child counts as 0). Leaves have nothing to check.', view());
  const go = (n: Maybe): boolean => {
    if (!n) return true;
    if (!n.l && !n.r) {
      done[n.id] = 'done';
      r.add('if (!root->left && !root->right) return true;', `${n.v} is a leaf: fine.`, view({ [n.id]: 'change' }));
      return true;
    }
    const s = (n.l?.v ?? 0) + (n.r?.v ?? 0);
    if (s !== n.v) {
      r.add('if (leftValue + rightValue != root->data) return false;', `${n.v}: children add up to ${n.l?.v ?? 0} + ${n.r?.v ?? 0} = ${s}, not ${n.v}.`, view({ [n.id]: 'compare', ...tint([n.l, n.r], 'mark') }));
      return false;
    }
    done[n.id] = 'done';
    r.add('return isSumProperty(root->left) && isSumProperty(root->right);', `${n.v} = ${n.l?.v ?? 0} + ${n.r?.v ?? 0}. Check both subtrees.`, view({ [n.id]: 'change', ...tint([n.l, n.r], 'mark') }));
    return go(n.l) && go(n.r);
  };
  const ok = go(root);
  r.add('bool isSumProperty', ok ? 'Every node passes: true.' : 'One node fails, so the tree fails: false.', view(), { ans: ok });
  return r.frames;
};

/** Distance k and burning tree: a BFS that may also step up to the parent. */
const spread = (kind: 'distance' | 'burn') => ({ level, target, k }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const parent = new Map<number, BinNode>();
  for (const n of all(root)) for (const c of [n.l, n.r]) if (c) parent.set(c.id, n);
  const start = all(root).find((n) => n.v === target)!;
  const seen = new Set([start.id]);
  let q: BinNode[] = [start];
  const badges: Record<string, Val> = { [start.id]: 0 };
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...Object.fromEntries([...seen].map((id) => [id, kind === 'burn' ? 'compare' : 'dim'])), ...tint(q, 'mark'), ...extra }, { badges: { ...badges } }), { k: 'queue', label: 'q', items: q.map((n) => n.v), ends: ['front', 'back'] }];
  r.add(kind === 'distance' ? 'markParents(root, parent);' : 'TreeNode* startNode = markParents(root, parent, start);', `First record every node's parent, so the search can also move up. Then spread out from ${target} one step at a time: children and parent.`, view({ [start.id]: 'active' }));
  let step = 0;
  while (q.length && (kind === 'burn' || step < k)) {
    const next: BinNode[] = [];
    for (const n of q)
      for (const c of [n.l, n.r, parent.get(n.id) ?? null])
        if (c && !seen.has(c.id)) {
          seen.add(c.id);
          next.push(c);
          badges[c.id] = step + 1;
        }
    if (kind === 'burn' && !next.length) {
      r.add('minutes++;', `Minute ${step}: nothing new catches fire. The whole tree has burned.`, view());
      q = next;
      break;
    }
    q = next;
    step++;
    r.add(kind === 'distance' ? 'TreeNode* up = parent[node];' : 'minutes++;', kind === 'distance' ? `Round ${step}: the nodes ${step} ${step === 1 ? 'edge' : 'edges'} away are ${csv(q.map((n) => n.v))}.` : `Minute ${step}: ${q.map((n) => n.v).join(', ')} catch fire.`, view(tint(q, 'change')), { [kind === 'distance' ? 'distance' : 'minutes']: step });
  }
  if (kind === 'distance') {
    const res = q.map((n) => n.v);
    r.add('return result;', res.length ? `After ${k} rounds the queue holds the answer: ${res.join(', ')}.` : `No node is ${k} edges from ${target}.`, view(tint(q, 'done')), { ans: csv(res) });
  } else r.add('return minutes;', `The tree burns in ${plural(step, 'minute')}.`, view(), { ans: step });
  return r.frames;
};
const startCheck = (key: string, label: string) => (args: Args) => unique(args) ?? (holds(args.level, args[key]) ? null : `${label}: it must be a value in the tree.`);

const countComplete = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const done: Tones = {};
  const badges: Record<string, Val> = {};
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra }, { badges: { ...badges } })];
  const edge = (n: Maybe, side: 'l' | 'r') => {
    const list: BinNode[] = [];
    for (let c = n; c; c = c[side]) list.push(c);
    return list;
  };
  r.add('int countNodes', 'If the leftmost and rightmost paths from a node are equally long, its subtree is perfect and has 2^h - 1 nodes. Otherwise count the two subtrees: one of them is always perfect.', view());
  const go = (n: Maybe): number => {
    if (!n) return 0;
    const [L, R] = [edge(n, 'l'), edge(n, 'r')];
    r.add('int rh = rightHeight(root);', `At ${n.v}: the left edge has ${L.length} nodes, the right edge ${R.length}.`, view({ ...tint(L, 'mark'), ...tint(R, 'mark'), [n.id]: 'active' }), { lh: L.length, rh: R.length });
    if (L.length === R.length) {
      const c = 2 ** L.length - 1;
      badges[n.id] = c;
      for (const x of all(n)) done[x.id] = 'done';
      r.add('if (lh == rh) return (1 << lh) - 1;', `Equal: the subtree of ${n.v} is perfect, 2^${L.length} - 1 = ${c} nodes, without visiting them.`, view({ [n.id]: 'change' }), { lh: L.length, rh: R.length });
      return c;
    }
    r.add('return 1 + countNodes(root->left) + countNodes(root->right);', `Different: the last level is partly filled. Count ${n.v}, plus both subtrees.`, view({ [n.id]: 'active' }), { lh: L.length, rh: R.length });
    const c = 1 + go(n.l) + go(n.r);
    badges[n.id] = c;
    done[n.id] = 'done';
    return c;
  };
  const ans = go(root);
  r.add('int countNodes', `The tree has ${plural(ans, 'node')}.`, view(), { ans });
  return r.frames;
};
const completeCheck = ({ level }: Args) => {
  const gap = (level as (number | null)[]).indexOf(null);
  return gap < 0 || level.slice(gap).every((x: number | null) => x === null) ? null : 'Tree: it must be complete, with no gap before the last value.';
};

/** Rebuild a tree from inorder and preorder or postorder. */
const build = (kind: 'pre' | 'post') => ({ order, inorder }: Args) => {
  const r = new Rec();
  const n = inorder.length;
  const at = new Map<number, number>((inorder as number[]).map((v, i) => [v, i]));
  const nodes: TreeNode[] = [];
  let root: Maybe = null;
  const label = kind === 'pre' ? 'preorder' : 'postorder';
  const view = (lo: number, hi: number, pi: number, extra: Tones = {}): View[] => [{ k: 'tree', nodes: root ? flat(root) : [], shown: nodes.length, tones: extra }, row(order, { [pi]: 'active' }, pi >= 0 && pi < n ? { i: pi } : {}, undefined, label), row(inorder, lo <= hi ? span(lo, hi, 'mark') : {}, {}, lo <= hi ? [lo, hi] : undefined, 'inorder')];
  r.add(kind === 'pre' ? 'int preIndex = 0;' : 'unordered_map<int, int> inMap;', `The ${kind === 'pre' ? 'first' : 'last'} value of ${label} is the root. Its position in inorder splits the rest: everything before it is the left subtree, everything after it the right one.`, view(0, n - 1, kind === 'pre' ? 0 : n - 1));
  let pi = 0;
  // the two recursions read different ends of the order, so each is written out
  const goPre = (lo: number, hi: number, hang: (x: BinNode) => void) => {
    if (lo > hi) return;
    const idx = pi++;
    const v = order[idx];
    const node: BinNode = { id: nodes.length, v, l: null, r: null };
    nodes.push({ id: node.id, v, parent: null });
    hang(node);
    const mid = at.get(v)!;
    r.add('TreeNode* node = new TreeNode(preorder[preIndex]);', `preorder[${idx}] = ${v} is the root of inorder[${lo}..${hi}]. It sits at ${mid}: ${plural(mid - lo, 'value')} on its left, ${plural(hi - mid, 'value')} on its right.`, view(lo, hi, idx, { [node.id]: 'change' }));
    goPre(lo, mid - 1, (x) => (node.l = x));
    goPre(mid + 1, hi, (x) => (node.r = x));
  };
  const goPost = (lo: number, hi: number, ps: number, pe: number, hang: (x: BinNode) => void) => {
    if (ps > pe || lo > hi) return;
    const v = order[pe];
    const node: BinNode = { id: nodes.length, v, l: null, r: null };
    nodes.push({ id: node.id, v, parent: null });
    hang(node);
    const mid = at.get(v)!;
    const size = mid - lo;
    r.add('TreeNode* root = new TreeNode(postorder[postEnd]);', `postorder[${pe}] = ${v}, the last of postorder[${ps}..${pe}], is the root of inorder[${lo}..${hi}]. The left subtree has ${plural(size, 'value')}, the right ${plural(hi - mid, 'value')}.`, view(lo, hi, pe, { [node.id]: 'change' }));
    goPost(lo, mid - 1, ps, ps + size - 1, (x) => (node.l = x));
    goPost(mid + 1, hi, ps + size, pe - 1, (x) => (node.r = x));
  };
  if (kind === 'pre') goPre(0, n - 1, (x) => (root = x));
  else goPost(0, n - 1, 0, n - 1, (x) => (root = x));
  const text = levelText(root);
  r.add(kind === 'pre' ? 'return build(preorder, preIndex, inIndex, 0, n - 1);' : 'return helper(0, n - 1, inorder, 0, n - 1, postorder, inMap);', 'Rebuilt. Every value has its place; the level-by-level form is the answer.', view(n, -1, -1), { ans: text });
  return r.frames;
};
/** The pair must be the traversals of one tree with distinct values. */
const buildCheck = (kind: 'pre' | 'post') => ({ order, inorder }: Args) => {
  if (order.length !== inorder.length) return 'Both lists need the same number of values.';
  if (new Set(inorder).size !== inorder.length) return 'Inorder: every value must be different.';
  if ([...order].sort((a, b) => a - b).join() !== [...inorder].sort((a, b) => a - b).join()) return 'Both lists must hold the same values.';
  const ok = (o: number[], i: number[]): boolean => {
    if (!o.length) return true;
    const root = kind === 'pre' ? o[0] : o.at(-1)!;
    const m = i.indexOf(root);
    const rest = kind === 'pre' ? o.slice(1) : o.slice(0, -1);
    const left = new Set(i.slice(0, m));
    if (!rest.slice(0, m).every((v) => left.has(v))) return false;
    return ok(rest.slice(0, m), i.slice(0, m)) && ok(rest.slice(m), i.slice(m + 1));
  };
  return ok(order, inorder) ? null : 'These two orders do not come from the same tree.';
};

const serialize = ({ level }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(level);
  const done: Tones = {};
  let data = '';
  const q: Maybe[] = [root];
  const view = (extra: Tones = {}): View[] => [tv(nodes, { ...done, ...extra }), { k: 'queue', label: 'q', items: q.map((n) => n?.v ?? 'null'), ends: ['front', 'back'] }, out('result', data ? data.split(',').slice(0, -1) : [])];
  r.add('string serialize', 'Write the tree level by level. Empty children are pushed too and written down as empty markers, so the shape can be rebuilt.', view());
  while (q.length) {
    const n = q.shift()!;
    if (n) {
      data += `${n.v},`;
      done[n.id] = 'done';
      q.push(n.l, n.r);
      r.add('result += to_string(node->val) + ",";', `Write ${n.v} and queue both of its children, even empty ones.`, view({ [n.id]: 'change' }));
    } else {
      data += 'null,';
      r.add('result += "null,";', 'An empty slot: write the empty marker.', view());
    }
  }
  const tokens = data.split(',').slice(0, -1);
  const built: BinNode = { id: 0, v: Number(tokens[0]), l: null, r: null };
  let id = 1;
  const wait: BinNode[] = [built];
  let t = 1;
  const view2 = (extra: Tones = {}): View[] => [{ k: 'tree', nodes: flat(built), tones: extra }, row(tokens, span(0, t - 1, 'dim'), t < tokens.length ? { token: t } : {}, undefined, 'tokens')];
  r.add('TreeNode* root = new TreeNode(stoi(token));', `Now decode the string. The first token, ${tokens[0]}, is the root. Every node waiting in the queue takes the next two tokens as its children; empty markers are skipped.`, view2({ 0: 'change' }));
  while (wait.length && t < tokens.length) {
    const n = wait.shift()!;
    for (const side of ['l', 'r'] as const) {
      if (t >= tokens.length) break;
      const tok = tokens[t++];
      if (tok === 'null') continue;
      const c: BinNode = { id: id++, v: Number(tok), l: null, r: null };
      n[side] = c;
      wait.push(c);
      r.add(side === 'l' ? 'node->left = new TreeNode(stoi(token));' : 'node->right = new TreeNode(stoi(token));', `${tok} becomes the ${side === 'l' ? 'left' : 'right'} child of ${n.v}.`, view2({ [c.id]: 'change' }));
    }
  }
  r.add('return root;', `Decoded. The rebuilt tree writes out to the same string again.`, view2(), { ans: data });
  return r.frames;
};

const flatten = ({ level }: Args) => {
  const r = new Rec();
  const { root } = treeFrom(level);
  const done: Tones = {};
  let curr: Maybe = root;
  let prev: Maybe = null;
  const view = (extra: Tones = {}): View[] => [tv(flat(root), { ...done, ...extra }, { ptr: { curr: curr?.id ?? null, prev: prev?.id ?? null } })];
  r.add('TreeNode* curr = root;', 'In preorder, a node is followed by its left subtree, then its right subtree. So the right subtree belongs after the last node of the left subtree, which is its rightmost node.', view());
  while (curr) {
    const c: BinNode = curr;
    if (c.l) {
      let p: BinNode = c.l;
      while (p.r) p = p.r;
      prev = p;
      r.add('while (prev->right) prev = prev->right;', `${c.v} has a left subtree. Its rightmost node is ${p.v}.`, view({ [c.id]: 'active', [p.id]: 'compare' }));
      p.r = c.r;
      c.r = c.l;
      c.l = null;
      r.add('curr->left = nullptr;', `Hang ${c.v}'s old right subtree under ${p.v}, move the left subtree to the right, and clear the left pointer.`, view({ [c.id]: 'active', [p.id]: 'change' }));
      prev = null;
    }
    done[c.id] = 'done';
    curr = c.r;
    r.add('curr = curr->right;', curr ? `${c.v} is in place. Move right to ${curr.v}.` : `${c.v} is the last node.`, view());
  }
  const list: number[] = [];
  for (let n: Maybe = root; n; n = n.r) list.push(n.v);
  r.add('void flatten', `The tree is now a list along right pointers: ${list.join(' → ')}.`, view(), { ans: list.join(', ') });
  return r.frames;
};

const ORDER: Input = { key: 'order', label: 'preorder', kind: 'ints', value: '3, 9, 20, 15, 7', min: 1, max: 8 };
const INORDER: Input = { key: 'inorder', label: 'inorder', kind: 'ints', value: '9, 3, 15, 20, 7', min: 1, max: 8 };
const BASIC = ex([], ['Full tree', '1, 2, 3, 4, 5, 6, 7'], ['Only left children', '1, 2, null, 3, null, 4'], ['One node', '7']);

export default [
  { id: 'tree-representation', title: 'Binary tree representation', group: G, blurb: 'A value and two pointers', file: T + '01-binary_tree_representation.cpp', fns: ['void printNodes'], build: represent, inputs: [tree('1, 2, 3, null, 4')], examples: BASIC },
  { id: 'iterative-preorder', title: 'Preorder with a stack', group: G, blurb: 'Push right, then left', file: T + '05-iterative_preorder_traversal.cpp', fns: ['vector<int> preorderTraversal'], build: iterPre, inputs: [tree('1, 2, 3, 4, 5, null, 6')], examples: BASIC },
  { id: 'iterative-inorder', title: 'Inorder with a stack', group: G, blurb: 'Down the left spine, pop, go right', file: T + '06-iterative_inorder_traversal.cpp', fns: ['vector<int> inorderTraversal'], build: iterIn, inputs: [tree('1, 2, 3, 4, 5, null, 6')], examples: BASIC },
  { id: 'iterative-postorder', title: 'Postorder with a stack', group: G, blurb: 'Node, right, left, then reverse', file: T + '07-iterative_postorder_traversal.cpp', fns: ['vector<int> postorderTraversal'], build: iterPost, inputs: [tree('1, 2, 3, 4, 5, null, 6')], examples: BASIC },
  { id: 'morris-inorder', title: 'Morris inorder traversal', group: G, blurb: 'Threads instead of a stack', file: T + '09-morris_inorder_traversal.cpp', fns: ['vector<int> inorderTraversal'], build: morris('in'), inputs: [tree('1, 2, 3, 4, 5, null, 6')], examples: BASIC },
  { id: 'morris-preorder', title: 'Morris preorder traversal', group: G, blurb: 'Record on the first visit', file: T + '10-morris_preorder_traversal.cpp', fns: ['vector<int> preorderTraversal'], build: morris('pre'), inputs: [tree('1, 2, 3, 4, 5, null, 6')], examples: BASIC },
  { id: 'max-depth', title: 'Maximum depth', group: G, blurb: 'One more than the deeper side', file: M + '01-max_depth_of_binary_tree.cpp', fns: ['int maxDepth'], build: heights('depth'), inputs: [tree('3, 9, 20, null, null, 15, 7')], examples: BASIC },
  { id: 'balanced-tree', title: 'Balanced binary tree', group: G, blurb: 'Height, or -1 for unbalanced', file: M + '02-balanced_binary_tree.cpp', fns: ['int height', 'bool isBalanced'], build: heights('balanced'), inputs: [tree('1, 2, 2, 3, 3, null, null, 4, 4')], examples: ex([], ['Balanced', '3, 9, 20, null, null, 15, 7'], ['A long chain', '1, 2, null, 3'], ['One node', '1']) },
  { id: 'tree-diameter', title: 'Diameter of a binary tree', group: G, blurb: 'Left height + right height', file: M + '03-diameter_of_binary_tree.cpp', fns: ['int height', 'int diameterOfBinaryTree'], build: heights('diameter'), inputs: [tree('1, 2, 3, 4, 5')], examples: ex([], ['Not through the root', '1, 2, null, 3, 4, 5, null, null, 6'], ['A chain', '1, 2, null, 3'], ['One node', '1']) },
  { id: 'max-path-sum', title: 'Maximum path sum', group: G, blurb: 'Drop negative sides', file: M + '04-max_path_sum.cpp', fns: ['int maxGain', 'int maxPathSum'], build: heights('gain'), inputs: [tree('-10, 9, 20, null, null, 15, 7')], examples: ex([], ['All negative', '-3, -2, -5'], ['Bends at the root', '1, 2, 3'], ['One node', '-7']) },
  { id: 'same-tree', title: 'Same tree', group: G, blurb: 'Walk both together', file: M + '05-same_tree.cpp', fns: ['bool isSameTree'], build: sameTree, inputs: [tree('1, 2, 3', { label: 'Tree p' }), tree('1, 2, 3', { key: 'other', label: 'Tree q' })], examples: [{ label: 'Different shape', set: { level: '1, 2', other: '1, null, 2' } }, { label: 'Different value', set: { level: '1, 2, 1', other: '1, 1, 2' } }, { label: 'One node each', set: { level: '5', other: '5' } }] },
  { id: 'zigzag-level-order', title: 'Zigzag level order', group: G, blurb: 'Flip where values are written', file: M + '06-zigzag_level_order_traversal.cpp', fns: ['vector<vector<int>> zigzagLevelOrder'], build: levels('zigzag'), inputs: [tree('3, 9, 20, null, null, 15, 7')], examples: BASIC },
  { id: 'boundary-traversal', title: 'Boundary traversal', group: G, blurb: 'Left edge, leaves, right edge', file: M + '07-boundary_traversal.cpp', fns: ['bool isLeaf', 'void collectLeftBoundary', 'void collectLeaves', 'void collectRightBoundary', 'vector<int> boundaryTraversal'], build: boundary, inputs: [tree('1, 2, 3, 4, 5, 6, 7, null, null, 8, 9')], examples: ex([], ['No right subtree', '1, 2, null, 4, 9, 6, 5, 3, null, null, null, null, null, 7, 8'], ['Full tree', '1, 2, 3, 4, 5, 6, 7'], ['One node', '1']) },
  { id: 'bottom-view', title: 'Bottom view', group: G, blurb: 'The last node in each column', file: M + '08-bottom_view_of_binary_tree.cpp', fns: ['vector<int> bottomView'], build: views('bottom'), inputs: [tree('20, 8, 22, 5, 3, null, 25, null, null, 10, 14')], examples: BASIC },
  { id: 'top-view', title: 'Top view', group: G, blurb: 'The first node in each column', file: M + '09-top_view_of_binary_tree.cpp', fns: ['vector<int> topView'], build: views('top'), inputs: [tree('1, 2, 3, 4, 5, 6, 7')], examples: ex([], ['Hidden in the middle', '1, 2, 3, null, 4, null, null, null, 5, null, 6'], ['Only left children', '1, 2, null, 3, null, 4'], ['One node', '7']) },
  { id: 'vertical-order', title: 'Vertical order traversal', group: G, blurb: 'Sort by column, row, value', file: M + '10-vertical_order_traversal.cpp', fns: ['void collect', 'vector<vector<int>> verticalTraversal'], build: vertical, inputs: [tree('3, 9, 20, null, null, 15, 7')], examples: ex([], ['Same place, sorted', '1, 2, 3, 4, 6, 5, 7'], ['Only left children', '1, 2, null, 3, null, 4'], ['One node', '7']) },
  { id: 'right-side-view', title: 'Right side view', group: G, blurb: 'The last node of each level', file: M + '11-binary_tree_right_side_view.cpp', fns: ['vector<int> rightSideView'], build: levels('right'), inputs: [tree('1, 2, 3, null, 5, null, 4')], examples: ex([], ['A deep left side', '1, 2, 3, 4'], ['Only right children', '1, null, 2, null, 3'], ['One node', '7']) },
  { id: 'symmetric-tree', title: 'Symmetric tree', group: G, blurb: 'Outer pairs and inner pairs', file: M + '12-symmetric_binary_tree.cpp', fns: ['bool isMirror', 'bool isSymmetric'], build: symmetric, inputs: [tree('1, 2, 2, 3, 4, 4, 3')], examples: ex([], ['Same values, wrong shape', '1, 2, 2, null, 3, null, 3'], ['Values differ', '1, 2, 2, 3, 4, 3, 4'], ['One node', '1']) },
  { id: 'tree-paths', title: 'Binary tree paths', group: G, blurb: 'Grow the path, record at leaves', file: H + '01-binary_tree_paths.cpp', fns: ['void collect', 'vector<string> binaryTreePaths'], build: paths, inputs: [tree('1, 2, 3, null, 5')], examples: BASIC },
  { id: 'tree-lca', title: 'Lowest common ancestor', group: G, blurb: 'Found on both sides means here', file: H + '02-lca_in_a_binary_tree.cpp', fns: ['TreeNode* lowestCommonAncestor'], build: lca, check: lcaCheck, inputs: [tree('3, 5, 1, 6, 2, 0, 8, null, null, 7, 4'), num('p', 'p', '5'), num('q', 'q', '1')], examples: ex(['p', 'q'], ['One under the other', '3, 5, 1, 6, 2, 0, 8, null, null, 7, 4', '5', '4'], ['Deep split', '3, 5, 1, 6, 2, 0, 8, null, null, 7, 4', '7', '6'], ['Two nodes', '1, 2', '1', '2']) },
  { id: 'max-width', title: 'Maximum width', group: G, blurb: 'Positions as in a full tree', file: H + '03-max_width_of_binary_tree.cpp', fns: ['int widthOfBinaryTree'], build: width, inputs: [tree('1, 3, 2, 5, 3, null, 9')], examples: ex([], ['Gaps count', '1, 3, 2, 5, null, null, 9, 6, null, 7'], ['A chain', '1, 2, null, 3'], ['One node', '1']) },
  { id: 'children-sum', title: 'Children sum property', group: G, blurb: 'Each parent is the sum below it', file: H + '04-children_sum.cpp', fns: ['bool isSumProperty'], build: childrenSum, inputs: [tree('35, 20, 15, 15, 5, 10')], examples: ex([], ['Fails low down', '10, 4, 6, 1, 3, 2, 5'], ['One child', '5, 5'], ['One node', '1']) },
  { id: 'distance-k', title: 'All nodes at distance k', group: G, blurb: 'BFS that can go up too', file: H + '05-all_nodes_at_distance_k.cpp', fns: ['void markParents', 'vector<int> distanceK'], build: spread('distance'), check: startCheck('target', 'target'), inputs: [tree('3, 5, 1, 6, 2, 0, 8, null, null, 7, 4'), num('target', 'target', '5'), num('k', 'k', '2', 0, 10)], examples: ex(['target', 'k'], ['k is 0', '3, 5, 1, 6, 2, 0, 8, null, null, 7, 4', '5', '0'], ['Too far', '1, 2, 3', '1', '3'], ['From a leaf', '3, 5, 1, 6, 2, 0, 8, null, null, 7, 4', '7', '3']) },
  { id: 'burn-tree', title: 'Minimum time to burn a tree', group: G, blurb: 'Spread one step per minute', file: H + '06-min_time_to_burn_tree.cpp', fns: ['TreeNode* markParents', 'int amountOfTime'], build: spread('burn'), check: startCheck('target', 'start'), inputs: [tree('1, 5, 3, null, 4, 10, 6, 9, 2'), num('target', 'start', '3')], examples: ex(['target'], ['From the root', '1, 2, 3, 4, 5', '1'], ['From a leaf', '1, 2, 3, 4, 5', '4'], ['One node', '1', '1']) },
  { id: 'count-complete-nodes', title: 'Count nodes of a complete tree', group: G, blurb: 'Perfect subtrees by formula', file: H + '07-count_complete_tree_nodes.cpp', fns: ['int leftHeight', 'int rightHeight', 'int countNodes'], build: countComplete, check: completeCheck, inputs: [tree('1, 2, 3, 4, 5, 6')], examples: ex([], ['Perfect', '1, 2, 3, 4, 5, 6, 7'], ['Last level, one node', '1, 2, 3, 4'], ['One node', '1']) },
  { id: 'build-pre-in', title: 'Build a tree from preorder and inorder', group: G, blurb: 'The root splits the inorder', file: H + '08-build_tree_from_inorder_and_preorder.cpp', fns: ['TreeNode* build', 'TreeNode* buildTree'], build: build('pre'), check: buildCheck('pre'), inputs: [ORDER, INORDER], examples: [{ label: 'Left chain', set: { order: '1, 2, 3', inorder: '3, 2, 1' } }, { label: 'Right chain', set: { order: '1, 2, 3', inorder: '1, 2, 3' } }, { label: 'One node', set: { order: '5', inorder: '5' } }] },
  { id: 'build-in-post', title: 'Build a tree from inorder and postorder', group: G, blurb: 'The root is the last value', file: H + '09-build_tree_from_inorder_and_postorder.cpp', fns: ['TreeNode* helper', 'TreeNode* buildTree'], build: build('post'), check: buildCheck('post'), inputs: [INORDER, { ...ORDER, label: 'postorder', value: '9, 15, 7, 20, 3' }], examples: [{ label: 'Left chain', set: { order: '3, 2, 1', inorder: '3, 2, 1' } }, { label: 'Right chain', set: { order: '3, 2, 1', inorder: '1, 2, 3' } }, { label: 'One node', set: { order: '5', inorder: '5' } }] },
  { id: 'serialize-tree', title: 'Serialize and deserialize', group: G, blurb: 'Level order with nulls', file: H + '10-serialize_and_deserialize_tree.cpp', fns: ['string serialize', 'TreeNode* deserialize'], build: serialize, inputs: [tree('1, 2, 3, null, null, 4, 5')], examples: BASIC },
  { id: 'flatten-tree', title: 'Flatten a tree to a list', group: G, blurb: 'Hang the right side after the left', file: H + '11-flatten_binary_tree_to_linked_list.cpp', fns: ['void flatten'], build: flatten, inputs: [tree('1, 2, 5, 3, 4, null, 6')], examples: ex([], ['Only right children', '1, null, 2, null, 3'], ['Only left children', '1, 2, null, 3, null, 4'], ['One node', '0']) },
] satisfies Viz[];
