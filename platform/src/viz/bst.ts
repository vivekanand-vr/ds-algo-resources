// Binary Search Trees module. Search and insert live in trees.ts.
import { type Args, type BinNode, type Example, flat, type Input, out, plural, Rec, row, span, type Tones, treeFrom, type Val, type View, type Viz } from './core.ts';
import { bstInput, isBst } from './trees.ts';

const C = 'Module 14-Binary Search Trees/01-Concepts/';
const M = 'Module 14-Binary Search Trees/02-Medium/';
type Maybe = BinNode | null;
const tree = (level: string, over: Partial<Input> = {}): Input => ({ ...bstInput, value: level, ...over });
const num = (key: string, label: string, value: string): Input => ({ key, label, kind: 'int', value, min: -99, max: 99 });
/** Examples: a label, the tree, then the other inputs in order. */
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(['level', ...keys].flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const all = (n: Maybe): BinNode[] => (n ? [n, ...all(n.l), ...all(n.r)] : []);
const inorder = (n: Maybe): BinNode[] => (n ? [...inorder(n.l), n, ...inorder(n.r)] : []);
const tint = (list: Maybe[], tone: Tones[string]): Tones => Object.fromEntries(list.flatMap((n) => (n ? [[n.id, tone]] : [])));
/** Level order with null for gaps, the way the inputs are written. */
const level = (root: Maybe) => {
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
const has = (root: BinNode, v: number) => all(root).some((n) => n.v === v);

const minMax = ({ level: input }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const found: Val[] = [];
  const settled: Tones = {};
  const walk = (dir: 'l' | 'r') => {
    const nth = dir === 'l' ? '' : '@2';
    const side = dir === 'l' ? 'left' : 'right';
    const word = dir === 'l' ? 'smaller' : 'larger';
    let c = root;
    const path: BinNode[] = [];
    const view = (extra: Tones): View[] => [{ k: 'tree', nodes, tones: { ...settled, ...tint(path, 'mark'), ...extra }, ptr: { curr: c.id } }];
    r.add(`TreeNode* curr = root${nth}`, `Find the ${dir === 'l' ? 'smallest' : 'largest'} value. Start at the root, ${root.v}.`, view({ [c.id]: 'active' }), { curr: c.v });
    while (c[dir]) {
      const old = c;
      path.push(c);
      c = c[dir]!;
      r.add(`curr = curr->${side}`, `${old.v} has a ${side} child, so something ${word} exists. Move to ${c.v}.`, view({ [c.id]: 'active' }), { curr: c.v });
    }
    settled[c.id] = 'done';
    found.push(c.v);
    r.add(`return curr->val${nth}`, `${c.v} has no ${side} child. Nothing in the tree is ${word}.`, view({ [c.id]: 'done' }), { curr: c.v, ...(dir === 'r' ? { ans: found.join(', ') } : {}) });
  };
  walk('l');
  walk('r');
  return r.frames;
};

const bound = (kind: 'ceil' | 'floor') => ({ level: input, x }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const up = kind === 'ceil';
  const name = up ? 'ceilVal' : 'floorVal';
  const key = up ? 'x' : 'k';
  let c: Maybe = root;
  let best: Maybe = null;
  const seen: Tones = {};
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...seen, ...(best ? { [best.id]: 'mark' } : {}), ...extra }, ptr: { curr: c?.id ?? null, best: best?.id ?? null } }];
  const vars = () => ({ [key]: x, [name]: best?.v ?? -1 });
  r.add(`int ${name} = -1`, `Find the ${up ? 'smallest value that is at least' : 'largest value that is at most'} ${x}.`, view({ [root.id]: 'active' }), vars());
  while (c) {
    const n: BinNode = c;
    if (n.v === x) {
      r.add(`return ${key};`, `${x} itself is in the tree. Nothing can be closer.`, view({ [n.id]: 'done' }), { ...vars(), ans: x });
      return r.frames;
    }
    const fits = up ? n.v > x : n.v < x;
    if (fits) {
      best = n;
      r.add(`${name} = curr->val`, `${n.v} ${up ? '>' : '<'} ${x}: it is a candidate, and better than any before it. Look for a closer one on the ${up ? 'left' : 'right'}.`, view({ [n.id]: 'change' }), vars());
    }
    const goLeft = up ? fits : !fits;
    Object.assign(seen, { [n.id]: 'dim' }, tint(all(goLeft ? n.r : n.l), 'dim'));
    c = goLeft ? n.l : n.r;
    const where = c ? `Move to ${c.v}.` : 'There is no node, so the walk ends.';
    r.add(goLeft ? 'curr = curr->left' : 'curr = curr->right', fits ? `Go ${goLeft ? 'left' : 'right'}. ${where}` : `${n.v} is too ${up ? 'small' : 'large'}, and so is everything on its ${goLeft ? 'right' : 'left'}. ${where}`, view(c ? { [c.id]: 'active' } : {}), vars());
  }
  r.add(`return ${name}`, best ? `The last candidate, ${best.v}, is the ${kind} of ${x}.` : `No value fits, so ${name} is still -1.`, view(best ? { [best.id]: 'done' } : {}), { ...vars(), ans: best?.v ?? -1 });
  return r.frames;
};

const remove = ({ level: input, key }: Args) => {
  const r = new Rec();
  let root: Maybe = treeFrom(input).root;
  const path: BinNode[] = [];
  const view = (extra: Tones = {}, ptr: Record<string, Val | null> = {}): View[] => [{ k: 'tree', nodes: flat(root), tones: { ...tint(path, 'mark'), ...extra }, ptr }];
  const removeRoot = (node: BinNode, put: (n: Maybe) => void): Maybe => {
    let rep: Maybe;
    const t: Tones = { [node.id]: 'change' };
    if (!node.l) {
      rep = node.r;
      r.add('if (!node->left)', rep ? `${node.v} has no left child. Its right subtree can take its place.` : `${node.v} is a leaf. Nothing has to take its place.`, view({ ...t, ...tint(all(rep), 'compare') }, { node: node.id }), { key });
    } else if (!node.r) {
      rep = node.l;
      r.add('else if (!node->right)', `${node.v} has no right child. Its left subtree can take its place.`, view({ ...t, ...tint(all(rep), 'compare') }, { node: node.id }), { key });
    } else {
      rep = node.l;
      let m = node.l;
      r.add('TreeNode* rightmostOfLeft = node->left', `${node.v} has two children. Everything on its right is larger than everything on its left, so hang the right subtree under the largest value on the left. Start at ${m.v}.`, view({ ...t, [m.id]: 'active' }, { node: node.id, rightmost: m.id }), { key });
      while (m.r) {
        m = m.r;
        r.add('while (rightmostOfLeft->right)', `Go right to ${m.v}.`, view({ ...t, [m.id]: 'active' }, { node: node.id, rightmost: m.id }), { key });
      }
      const moved = node.r;
      m.r = moved;
      node.r = null;
      r.add('rightmostOfLeft->right = node->right', `${m.v} is the largest value on the left. Hang the subtree of ${moved.v} on its right.`, view({ ...t, [m.id]: 'active', ...tint(all(moved), 'compare') }, { node: node.id, rightmost: m.id }), { key });
    }
    put(rep);
    r.add('delete node', `Remove ${node.v}. ${rep ? `${rep.v} moves into its place.` : 'The spot stays empty.'}`, view(tint([rep], 'change')), { key });
    return rep;
  };
  r.add('if (!root) return nullptr', `Delete ${key}. First find the node above it, because that link has to change.`, view(), { key });
  if (root.v === key) {
    r.add('if (root->val == key) return removeRoot(root)', `The root itself is ${key}. It has no parent to repair.`, view({ [root.id]: 'active' }), { key });
    removeRoot(root, (n) => (root = n));
    r.add('return replacement', root ? `${root.v} is the new root.` : 'The tree is empty now.', view(tint([root], 'done')), { key, ans: level(root) });
    return r.frames;
  }
  let c: Maybe = root;
  while (c) {
    const n: BinNode = c;
    const s = key < n.v ? 'l' : 'r';
    const side = s === 'l' ? 'left' : 'right';
    const kid: Maybe = n[s];
    if (kid?.v === key) {
      r.add(`if (curr->${side} && curr->${side}->val == key)`, `The ${side} child of ${n.v} is ${key}. Found it, with its parent in hand.`, view({ [n.id]: 'active', [kid!.id]: 'change' }, { curr: n.id }), { key });
      removeRoot(kid!, (x) => (n[s] = x));
      r.add(`curr->${side} = removeRoot(curr->${side})`, n[s] ? `${n.v} now links to ${n[s]!.v}.` : `${n.v} no longer has a ${side} child.`, view({ [n.id]: 'active', ...tint([n[s]], 'done') }, { curr: n.id }), { key });
      break;
    }
    r.add(`curr = curr->${side};`, `${key} ${s === 'l' ? '<' : '>'} ${n.v}: ${kid ? `go ${side} to ${kid.v}.` : `go ${side}, but there is no node. ${key} is not in the tree.`}`, view({ [n.id]: 'active', ...tint([kid], 'compare') }, { curr: n.id }), { key });
    path.push(n);
    c = kid;
  }
  path.length = 0;
  r.add('return root;', c ? 'The tree is still a valid BST.' : 'The tree is unchanged.', view(), { key, ans: level(root) });
  return r.frames;
};

const kth = ({ level: input, k: want }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const stk: BinNode[] = [];
  const res: Val[] = [];
  const seen: Tones = {};
  let k = want as number;
  let c: Maybe = root;
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...tint(stk, 'mark'), ...seen, ...extra }, ptr: { curr: c?.id ?? null } }, { k: 'stack', label: 'stk', items: stk.map((n) => n.v) }, out('visited in order', res)];
  r.add('stack<TreeNode*> stk', `An inorder walk visits a BST from smallest to largest. Stop at visit number ${k}.`, view(), { k });
  while (c || stk.length) {
    while (c) {
      const n: BinNode = c;
      stk.push(n);
      r.add('stk.push(curr)', `Put ${n.v} on the stack. ${n.l ? `Smaller values are on the left, so go to ${n.l.v} first.` : 'It has no left child.'}`, view({ [n.id]: 'active' }), { k });
      c = n.l;
    }
    const n = stk.pop()!;
    c = n;
    res.push(n.v);
    r.add('curr = stk.top()', `Take ${n.v} from the stack. It is the next smallest value.`, view({ [n.id]: 'active' }), { k });
    k--;
    if (k === 0) {
      r.add('if (--k == 0) return curr->val', `k is down to 0: ${n.v} is number ${want} in sorted order.`, view({ [n.id]: 'done' }), { k, ans: n.v });
      return r.frames;
    }
    seen[n.id] = 'dim';
    c = n.r;
    r.add('curr = curr->right', `${plural(k, 'more value')} to go. ${c ? `Continue on the right of ${n.v}, at ${c.v}.` : `${n.v} has no right child, so the stack comes next.`}`, view(c ? { [c.id]: 'active' } : {}), { k });
  }
  r.add('return -1', `The tree has only ${plural(res.length, 'value')}, so there is no number ${want}.`, view(), { k, ans: -1 });
  return r.frames;
};

const validate = ({ level: input }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const stack: string[] = [];
  const ok: Tones = {};
  const f = (v: number) => (v === -Infinity ? '-∞' : v === Infinity ? '∞' : v);
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...ok, ...extra } }, { k: 'stack', label: 'open ranges', items: stack }];
  r.add('bool isValidBST', 'Comparing a node only with its children is not enough. Pass down the range that every value below must stay in.', view());
  const go = (n: Maybe, low: number, high: number): boolean => {
    if (!n) return true;
    stack.push(`${n.v}: ${f(low)} to ${f(high)}`);
    const bad = n.v <= low || n.v >= high;
    const vars = { node: n.v, low: f(low), high: f(high) };
    r.add('if (node->val <= low', bad ? `${n.v} must lie between ${f(low)} and ${f(high)}, but it does not. Return false.` : `${n.v} lies between ${f(low)} and ${f(high)}.`, view({ [n.id]: bad ? 'change' : 'active' }), vars);
    if (bad) return false;
    ok[n.id] = 'mark';
    if (n.l || n.r) r.add('return isValid(node->left, low', [n.l && `The left side must stay below ${n.v}.`, n.r && `The right side must stay above ${n.v}.`].filter(Boolean).join(' '), view({ [n.id]: 'active', ...tint([n.l, n.r], 'compare') }), vars);
    const good = go(n.l, low, n.v) && go(n.r, n.v, high);
    if (good) ok[n.id] = 'done';
    stack.pop();
    return good;
  };
  const ans = go(root, -Infinity, Infinity);
  stack.length = 0;
  r.add('bool isValidBST', ans ? 'Every node is inside its range: true, this is a BST.' : 'One value outside its range is enough: false, this is not a BST.', view(), { ans });
  return r.frames;
};

const lca = ({ level: input, p, q }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const ends = tint(all(root).filter((n) => n.v === p || n.v === q), 'compare');
  const seen: Tones = {};
  let c = root;
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...seen, ...ends, ...extra }, ptr: { curr: c.id } }];
  r.add('TreeNode* curr = root', `Find the lowest node that has both ${p} and ${q} below it, or is one of them.`, view({ [c.id]: 'active' }), { p, q });
  for (;;) {
    const left = p < c.v && q < c.v;
    const right = p > c.v && q > c.v;
    if (!left && !right) break;
    r.add(left ? 'if (p->val < curr->val && q->val < curr->val)' : 'else if (p->val > curr->val', `${p} and ${q} are both ${left ? 'smaller' : 'larger'} than ${c.v}, so they are on the same side.`, view({ [c.id]: 'active' }), { p, q, curr: c.v });
    Object.assign(seen, { [c.id]: 'dim' }, tint(all(left ? c.r : c.l), 'dim'));
    c = (left ? c.l : c.r)!;
    r.add(left ? 'curr = curr->left' : 'curr = curr->right', `Move ${left ? 'left' : 'right'} to ${c.v}.`, view({ [c.id]: 'active' }), { p, q, curr: c.v });
  }
  r.add('return curr;', c.v === p || c.v === q ? `${c.v} is one of the two, and the other one is ${p === q ? 'the same node' : 'below it'}. It is the answer.` : `${Math.min(p, q)} is on the left of ${c.v} and ${Math.max(p, q)} on the right. The paths split here, so ${c.v} is the answer.`, view({ [c.id]: 'done' }), { p, q, curr: c.v, ans: c.v });
  return r.frames;
};

const buildFrom = (pre: number[], add?: (n: BinNode, parent: BinNode | null, side: 'l' | 'r', bound: number) => void) => {
  let i = 0;
  const go = (bound: number, parent: Maybe, side: 'l' | 'r'): Maybe => {
    if (i === pre.length || pre[i] >= bound) return null;
    const n: BinNode = { id: i, v: pre[i], l: null, r: null };
    i++;
    add?.(n, parent, side, bound);
    n.l = go(n.v, n, 'l');
    n.r = go(bound, n, 'r');
    return n;
  };
  const root = go(Infinity, null, 'l');
  return { root, used: i };
};

const fromPreorder = ({ arr }: Args) => {
  const r = new Rec();
  // the finished tree is known up front, so every node appears in its final place
  const nodes = flat(buildFrom(arr).root);
  const f = (b: number) => (b === Infinity ? 'none' : b);
  let index = 0;
  const stack: string[] = [];
  const view = (tones: Tones = {}, cells: Tones = {}): View[] => [row(arr, { ...span(0, index - 1, 'dim'), ...cells }, { index }, undefined, 'preorder'), { k: 'tree', nodes, shown: index, tones }, { k: 'stack', label: 'build calls', items: stack }];
  r.add('int index = 0', 'In a preorder list each node comes before its subtrees. An upper bound tells where a left subtree ends.', view(), { index });
  const go = (bound: number, side: string) => {
    if (index === arr.length || arr[index] >= bound) {
      r.add('if (index == (int)preorder.size() ||', index === arr.length ? `${side}: all values are used up, so nothing goes here.` : `${side}: ${arr[index]} is not below the bound ${bound}. It belongs higher up, so nothing goes here.`, view({}, index < arr.length ? { [index]: 'compare' } : {}), { index, bound: f(bound) });
      return;
    }
    const id = index;
    const v = arr[id];
    stack.push(`build(${f(bound)}) → ${v}`);
    index++;
    r.add('TreeNode* node = new TreeNode', `${side}: ${v} ${bound === Infinity ? 'has no bound to respect' : `is below the bound ${bound}`}. Create the node and move index on.`, view({ [id]: 'change' }, { [id]: 'change' }), { index, bound: f(bound) });
    r.add('node->left = build', `Build the left side of ${v}. Its values must be below ${v}.`, view({ [id]: 'active' }), { index, bound: v });
    go(v, `Left of ${v}`);
    r.add('node->right = build', `Build the right side of ${v}. It keeps the bound of ${v}: ${f(bound)}.`, view({ [id]: 'active' }), { index, bound: f(bound) });
    go(bound, `Right of ${v}`);
    stack.pop();
  };
  go(Infinity, 'Root');
  r.add('return node;', 'Every value was used exactly once, so the tree is complete.', view(Object.fromEntries(nodes.map((n) => [n.id, 'done']))), { index, ans: level(buildFrom(arr).root) });
  return r.frames;
};

const successor = ({ level: input, k }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  let c: Maybe = root;
  let s: Maybe = null;
  const seen: Tones = {};
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...seen, ...(s ? { [s.id]: 'mark' } : {}), ...extra }, ptr: { curr: c?.id ?? null, successor: s?.id ?? null } }];
  const vars = () => ({ k, successor: s?.v ?? 'null' });
  r.add('Node* successor = nullptr', `Find the smallest value that is larger than ${k}.`, view({ [root.id]: 'active' }), vars());
  while (c && c.v !== k) {
    const n: BinNode = c;
    const left = n.v > k;
    if (left) {
      s = n;
      r.add('successor = curr', `${n.v} > ${k}: it could be the successor. Remember it and look for a closer one.`, view({ [n.id]: 'change' }), vars());
    }
    Object.assign(seen, { [n.id]: 'dim' });
    c = left ? n.l : n.r;
    r.add(left ? 'curr = curr->left' : 'curr = curr->right', `${left ? 'Go left' : `${n.v} < ${k}: go right`}${c ? `, to ${c.v}` : ', but there is no node'}.`, view(c ? { [c.id]: 'active' } : {}), vars());
  }
  if (!c) {
    r.add('if (!curr) return -1', `${k} is not in the tree, so the answer is -1.`, view(), { ...vars(), ans: -1 });
    return r.frames;
  }
  const at = c;
  r.add('break;', `Found ${k}. ${at.r ? 'It has a right subtree, so the successor is the smallest value in there.' : 'It has no right subtree, so the successor is the last node where the path turned left.'}`, view({ [at.id]: 'active' }), vars());
  if (at.r) {
    c = at.r;
    r.add('curr = curr->right@2', `Step right to ${c.v}.`, view({ [at.id]: 'compare', [c.id]: 'active' }), vars());
    while (c.l) {
      c = c.l;
      r.add('while (curr->left) curr = curr->left', `Go left to ${c.v}.`, view({ [at.id]: 'compare', [c.id]: 'active' }), vars());
    }
    r.add('return curr->data', `${c.v} has no left child. It is the successor of ${k}.`, view({ [at.id]: 'compare', [c.id]: 'done' }), { ...vars(), ans: c.v });
    return r.frames;
  }
  r.add('return successor ?', s ? `${s.v} is the successor of ${k}.` : `The path never turned left: ${k} is the largest value and has no successor.`, view(s ? { [s.id]: 'done' } : {}), { ...vars(), ans: s?.v ?? -1 });
  return r.frames;
};

const iterator = ({ level: input }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const stk: BinNode[] = [];
  const res: Val[] = [];
  const seen: Tones = {};
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes, tones: { ...tint(stk, 'mark'), ...seen, ...extra } }, { k: 'stack', label: 'stk', items: stk.map((n) => n.v) }, out('returned by next()', res)];
  const spine = (n: Maybe) => {
    for (; n; n = n.l) {
      stk.push(n);
      r.add('stk.push(node)', `Put ${n.v} on the stack${n.l ? ' and go left' : '. It has no left child, so the spine ends'}.`, view({ [n.id]: 'active' }));
    }
  };
  r.add('BSTIterator(TreeNode* root)', 'The iterator only stores the path to the next smallest value, not the whole tree.', view());
  spine(root);
  while (stk.length) {
    r.add('bool hasNext()', `The stack is not empty, so there is a next value: ${stk.at(-1)!.v}.`, view());
    const n = stk.pop()!;
    r.add('TreeNode* node = stk.top()', `next(): take ${n.v} from the top.`, view({ [n.id]: 'active' }));
    r.add('pushLeftSpine(node->right)', n.r ? `The values after ${n.v} start on its right, at ${n.r.v}.` : `${n.v} has no right child, so nothing is added.`, view({ [n.id]: 'active', ...tint([n.r], 'compare') }));
    spine(n.r);
    seen[n.id] = 'done';
    res.push(n.v);
    r.add('return node->val', `Return ${n.v}.`, view({ [n.id]: 'change' }));
  }
  r.add('bool hasNext()', 'The stack is empty: hasNext() is false. The values came out in sorted order.', view(), { ans: res.join(', ') });
  return r.frames;
};

const twoSumTree = ({ level: input, k }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const seen: BinNode[] = [];
  const view = (extra: Tones = {}, hot: Val[] = []): View[] => [{ k: 'tree', nodes, tones: { ...tint(seen, 'mark'), ...extra } }, out('seen', seen.map((n) => n.v), Object.fromEntries(seen.flatMap((n, i) => (hot.includes(n.v) ? [[i, 'done']] : []))) as Tones)];
  r.add('bool findTarget', `Do two different nodes add up to ${k}? Visit each node once and remember the values seen.`, view(), { k });
  const go = (n: Maybe): boolean => {
    if (!n) return false;
    const need = k - n.v;
    const mate = seen.find((m) => m.v === need);
    r.add('if (seen.count(k - node->val))', mate ? `${n.v} needs ${k} - ${n.v} = ${need}, and ${need} was seen before.` : `${n.v} needs ${k} - ${n.v} = ${need}. It has not been seen${need === n.v ? '. The node must not be paired with itself, which is why it is stored only after this test' : ''}.`, view({ [n.id]: 'active', ...tint([mate ?? null], 'done') }, mate ? [need] : []), { k, node: n.v, need });
    if (mate) {
      r.add('bool findTarget', `${need} + ${n.v} = ${k}: true. The rest of the tree is not visited.`, view({ [n.id]: 'done', [mate.id]: 'done' }, [need]), { k, ans: true });
      return true;
    }
    seen.push(n);
    r.add('seen.insert(node->val)', `Store ${n.v} for the nodes still to come.`, view({ [n.id]: 'change' }), { k, node: n.v, need });
    return go(n.l) || go(n.r);
  };
  if (!go(root)) r.add('bool findTarget', `Every node was checked. No two values add up to ${k}: false.`, view(), { k, ans: false });
  return r.frames;
};

const recover = ({ level: input }: Args) => {
  const r = new Rec();
  const { root } = treeFrom(input);
  let [prev, first, second]: Maybe[] = [null, null, null];
  const res: Val[] = [];
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', nodes: flat(root), tones: { ...tint([first, second], 'mark'), ...extra }, ptr: { prev: prev?.id ?? null, first: first?.id ?? null, second: second?.id ?? null } }, out('inorder so far', res)];
  const vars = () => ({ prev: prev?.v ?? 'null', first: first?.v ?? 'null', second: second?.v ?? 'null' });
  r.add('TreeNode* prev = nullptr', 'Two values were swapped by mistake. Read inorder, the values should only ever rise. A drop gives the mistake away.', view(), vars());
  const go = (n: Maybe) => {
    if (!n) return;
    go(n.l);
    res.push(n.v);
    const drop = prev && n.v < prev.v;
    r.add('if (prev && node->val < prev->val)', !prev ? `${n.v} is the first value, so there is nothing to compare it with.` : drop ? `${n.v} comes after ${prev.v}, but it is smaller. The order is broken here.` : `${n.v} comes after ${prev.v}. That is in order.`, view({ [n.id]: 'active', ...tint([prev], 'compare') }), vars());
    if (drop) {
      if (!first) {
        first = prev;
        r.add('if (!first) first = prev', `This is the first drop, so the value before it, ${first!.v}, is out of place.`, view({ [n.id]: 'active', [first!.id]: 'change' }), vars());
      }
      second = n;
      r.add('second = node;', `The value after the drop, ${n.v}, is the other one${res.length < all(root).length ? ', unless a later drop replaces it' : ''}.`, view({ [n.id]: 'change' }), vars());
    }
    prev = n;
    r.add('prev = node;', `${n.v} becomes the previous value.`, view({ [n.id]: 'active' }), vars());
    go(n.r);
  };
  go(root);
  prev = null;
  if (first && second) {
    const [a, b]: BinNode[] = [first, second];
    [a.v, b.v] = [b.v, a.v];
    r.add('if (first) swap(first->val', `Swap the values ${b.v} and ${a.v}. The shape of the tree does not change.`, view({ [a.id]: 'change', [b.id]: 'change' }), { ans: level(root) });
  } else r.add('if (first) swap(first->val', 'There was no drop, so the tree was correct all along.', view(), { ans: level(root) });
  return r.frames;
};

const largest = ({ level: input }: Args) => {
  const r = new Rec();
  const { root, nodes } = treeFrom(input);
  const tones: Tones = {};
  const badges: Record<string, Val> = {};
  const f = (v: number) => (v === Infinity ? 'INT_MAX' : v === -Infinity ? 'INT_MIN' : v);
  let best: BinNode = root;
  let bestSize = 0;
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', label: 'the number below a node is the size it reports', nodes, tones: { ...tones, ...extra }, badges: { ...badges } }];
  r.add('SubtreeInfo solve(Node* node)', 'Each subtree reports its smallest value, its largest value and the size of the largest BST in it. Children report before their parent.', view());
  type Info = { min: number; max: number; size: number };
  const go = (n: Maybe): Info => {
    if (!n) return { min: Infinity, max: -Infinity, size: 0 };
    if (n.l) r.add('SubtreeInfo left = solve(node->left)', `Before ${n.v} can decide, its left side must report.`, view({ [n.id]: 'active', [n.l.id]: 'compare' }), { node: n.v });
    const L = go(n.l);
    if (n.r) r.add('SubtreeInfo right = solve(node->right)', `Now the right side of ${n.v}.`, view({ [n.id]: 'active', [n.r.id]: 'compare' }), { node: n.v });
    const R = go(n.r);
    const ok = L.max < n.v && n.v < R.min;
    const vars = { node: n.v, 'left.max': f(L.max), 'right.min': f(R.min) };
    r.add('if (left.maxValue < node->data', !n.l && !n.r ? `${n.v} is a leaf. Empty sides never object.` : ok ? `${n.v} is larger than everything on its left and smaller than everything on its right.` : L.max >= n.v ? `The left side ${L.max === Infinity ? 'is not a BST' : `goes up to ${L.max}, which is not below ${n.v}`}.` : `The right side ${R.min === -Infinity ? 'is not a BST' : `starts at ${R.min}, which is not above ${n.v}`}.`, view({ [n.id]: 'active', ...tint([n.l, n.r], 'compare') }), vars);
    const size = ok ? L.size + R.size + 1 : Math.max(L.size, R.size);
    badges[n.id] = size;
    if (ok) {
      tones[n.id] = 'mark';
      if (size > bestSize) [best, bestSize] = [n, size];
      r.add('return {min(node->data', `The whole subtree of ${n.v} is a BST: ${L.size} + ${R.size} + 1 = ${size}.`, view({ [n.id]: 'change' }), { ...vars, size });
      return { min: Math.min(n.v, L.min), max: Math.max(n.v, R.max), size };
    }
    tones[n.id] = 'dim';
    r.add('return {INT_MIN, INT_MAX', `${n.v} cannot be the root of a BST. Pass on the larger size, ${size}, with limits that no parent can accept.`, view({ [n.id]: 'change' }), { ...vars, size });
    return { min: -Infinity, max: Infinity, size };
  };
  const { size } = go(root);
  r.add('int largestBst', `The largest BST has ${plural(size, 'node')}, with ${best.v} at its top.`, view(tint(all(best), 'done')), { ans: size });
  return r.frames;
};

const oneSwap = ({ level: input }: Args) => {
  const v = inorder(treeFrom(input).root).map((n) => n.v);
  const s = [...v].sort((a, b) => a - b);
  return new Set(v).size === v.length && [0, 2].includes(v.filter((x, i) => x !== s[i]).length) ? null : 'Tree: take a BST with different values and swap exactly two of them.';
};
const different = (args: Args) => isBst(args) ?? (new Set(all(treeFrom(args.level).root).map((n) => n.v)).size === all(treeFrom(args.level).root).length ? null : 'BST: use every value only once.');
const group = 'Binary search trees';
const B = '10, 5, 13, 3, 6, 11, 14, 2, 4, null, 9';
const S = '20, 8, 22, 4, 12, null, null, null, null, 10, 14';
const anyTree = { label: 'Tree, level by level' };

export default [
  { id: 'bst-min-max', title: 'Smallest and largest', group, blurb: 'Follow the outer edges', file: C + '02-min_max_in_a_bst.cpp', fns: ['int minValue', 'int maxValue'], check: isBst, build: minMax, inputs: [tree('8, 3, 10, 1, 6, null, 14, null, null, 4, 7')], examples: ex([], ['Single node', '5'], ['Only left children', '5, 4, null, 3, null, 2'], ['Only right children', '1, null, 2, null, 3, null, 4'], ['Smallest has a right child', '20, 5, 30, null, 12, 25'], ['Negative values', '0, -5, 5, -9, -2']) },
  { id: 'bst-ceil', title: 'Ceil in a BST', group, blurb: 'Smallest value that is at least x', file: M + '01-find_ceil_in_bst.cpp', fns: ['int findCeil'], check: isBst, build: bound('ceil'), inputs: [tree(B), num('x', 'x', '8')], examples: ex(['x'], ['Value is in the tree', B, '6'], ['Larger than everything', B, '20'], ['Smaller than everything', B, '1'], ['Between root and right', B, '12'], ['Candidate improves', '50, 30, 70, 20, 40, 60, 80', '35'], ['Single node', '5', '3']) },
  { id: 'bst-floor', title: 'Floor in a BST', group, blurb: 'Largest value that is at most k', file: M + '02-find_floor_in_bst.cpp', fns: ['int findFloor'], check: isBst, build: bound('floor'), inputs: [tree(B), num('x', 'k', '8')], examples: ex(['x'], ['Value is in the tree', B, '11'], ['Smaller than everything', B, '1'], ['Larger than everything', B, '20'], ['Between root and right', B, '12'], ['Candidate improves', '50, 30, 70, 20, 40, 60, 80', '65'], ['Single node', '5', '9']) },
  { id: 'bst-delete', title: 'Delete from a BST', group, blurb: 'Stitch the two subtrees together', file: M + '04-delete_node_in_a_bst.cpp', fns: ['TreeNode* deleteNode', 'TreeNode* removeRoot'], check: different, build: remove, inputs: [tree('5, 3, 6, 2, 4, null, 7'), num('key', 'Value to delete', '3')], examples: ex(['key'], ['Leaf', '5, 3, 6, 2, 4, null, 7', '2'], ['One child', '5, 3, 6, 2, 4, null, 7', '6'], ['Root with two children', '50, 30, 70, 20, 40, 60, 80', '50'], ['Deep stitch', '50, 30, 70, 20, 40, null, null, null, null, 35, 45', '50'], ['Not in the tree', '5, 3, 6, 2, 4, null, 7', '9'], ['Only node', '5', '5']) },
  { id: 'bst-kth-smallest', title: 'Kth smallest', group, blurb: 'Inorder with a stack, stop early', file: M + '05-kth_smallest_in_bst.cpp', fns: ['int kthSmallest'], check: isBst, build: kth, inputs: [tree('5, 3, 6, 2, 4, null, null, 1'), { ...num('k', 'k', '3'), min: 1, max: 20 }], examples: ex(['k'], ['The smallest', '3, 1, 4, null, 2', '1'], ['The largest', '5, 3, 6, 2, 4, null, null, 1', '6'], ['The root', '50, 30, 70, 20, 40, 60, 80', '4'], ['k is too large', '2, 1, 3', '5'], ['Only right children', '1, null, 2, null, 3, null, 4', '3']) },
  { id: 'bst-validate', title: 'Validate a BST', group, blurb: 'Pass the allowed range down', file: M + '06-validate_bst.cpp', fns: ['bool isValid(', 'bool isValidBST'], build: validate, inputs: [tree('5, 4, 6, null, null, 3, 7', anyTree)], examples: ex([], ['Valid', '2, 1, 3'], ['Larger valid tree', '50, 30, 70, 20, 40, 60, 80'], ['Wrong child', '5, 1, 4, null, null, 3, 6'], ['Equal values', '2, 2, 2'], ['Fails deep on the left', '10, 5, 15, 3, 12'], ['Single node', '1']) },
  { id: 'bst-lca', title: 'Lowest common ancestor', group, blurb: 'The first node where the paths split', file: M + '07-lca_in_a_bst.cpp', fns: ['TreeNode* lowestCommonAncestor'], check: (a) => isBst(a) ?? ([a.p, a.q].every((v) => has(treeFrom(a.level).root, v)) ? null : 'p and q: both values must be in the tree.'), build: lca, inputs: [tree('6, 2, 8, 0, 4, 7, 9, null, null, 3, 5'), num('p', 'p', '3'), num('q', 'q', '5')], examples: ex(['p', 'q'], ['Split at the root', '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5', '2', '8'], ['One is above the other', '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5', '2', '4'], ['Both on the right', '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5', '7', '9'], ['Far apart', '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5', '0', '5'], ['Same node', '6, 2, 8, 0, 4, 7, 9, null, null, 3, 5', '4', '4']) },
  { id: 'bst-from-preorder', title: 'Build a BST from preorder', group, blurb: 'An upper bound ends each left side', file: M + '08-bst_from_preorder_traversal.cpp', fns: ['TreeNode* build', 'TreeNode* bstFromPreorder'], check: ({ arr }) => (new Set(arr).size === arr.length && buildFrom(arr).used === arr.length && isBst({ level: level(buildFrom(arr).root).split(', ').map((x) => (x === 'null' ? null : Number(x))) }) === null ? null : 'Preorder: no BST has this preorder, or a value repeats.'), build: fromPreorder, inputs: [{ key: 'arr', label: 'Preorder', kind: 'ints', value: '8, 5, 1, 7, 10, 12', min: 1, max: 10 }], examples: [['Two values', '1, 3'], ['Only left children', '5, 4, 3, 2'], ['Only right children', '1, 2, 3, 4'], ['Full tree', '50, 30, 20, 40, 70, 60, 80'], ['Zigzag', '10, 2, 8, 4, 6'], ['Single node', '7']].map(([label, arr]) => ({ label, set: { arr } })) },
  { id: 'bst-successor', title: 'Inorder successor', group, blurb: 'The next larger value', file: M + '09-inorder_successor.cpp', fns: ['int inOrderSuccessor'], check: different, build: successor, inputs: [tree(S), num('k', 'k', '14')], examples: ex(['k'], ['Has a right subtree', S, '8'], ['Largest value', S, '22'], ['Right child is the answer', '5, 3, 8', '5'], ['Parent is the answer', S, '10'], ['Not in the tree', S, '9'], ['Smallest value', S, '4']) },
  { id: 'bst-iterator', title: 'BST iterator', group, blurb: 'An inorder walk that can pause', file: M + '10-bst_iterator.cpp', fns: ['class BSTIterator'], check: isBst, build: iterator, inputs: [tree('7, 3, 15, null, null, 9, 20', { max: 15 })], examples: ex([], ['Single node', '4'], ['Only left children', '4, 3, null, 2, null, 1'], ['Only right children', '1, null, 2, null, 3'], ['Full tree', '50, 30, 70, 20, 40, 60, 80'], ['Right child with a left spine', '10, 5, 30, null, null, 20, null, 15']) },
  { id: 'bst-two-sum', title: 'Two sum in a BST', group, blurb: 'Walk the tree with a hash set', file: M + '11-two_sum_IV_input_in_bst.cpp', fns: ['bool hasPair', 'bool findTarget'], check: different, build: twoSumTree, inputs: [tree('5, 3, 6, 2, 4, null, 7'), { ...num('k', 'k', '9'), min: -198, max: 198 }], examples: ex(['k'], ['No pair', '5, 3, 6, 2, 4, null, 7', '28'], ['Not with itself', '5, 3, 8', '10'], ['Found at the last node', '5, 3, 6, 2, 4, null, 7', '13'], ['Found at once', '8, 4, 12', '12'], ['Negative values', '0, -3, 4, -5, -1', '-1']) },
  { id: 'bst-recover', title: 'Recover a BST', group, blurb: 'Drops in the inorder give it away', file: M + '12-recover_binary_search_tree.cpp', fns: ['void recoverTree', 'void inorder'], check: oneSwap, build: recover, inputs: [tree('1, 3, null, null, 2', { ...anyTree, max: 15 })], examples: ex([], ['Neighbours in order', '3, 1, 4, null, null, 2'], ['Far apart: two drops', '50, 80, 70, 20, 40, 60, 30'], ['Root and a leaf', '20, 30, 70, 50, 40, 60, 80'], ['Two leaves', '4, 2, 6, 7, 3, 5, 1'], ['Nothing to fix', '2, 1, 3']) },
  { id: 'largest-bst', title: 'Largest BST in a tree', group, blurb: 'Children report before their parent', file: M + '13-largest_bst_subtree.cpp', fns: ['SubtreeInfo solve', 'int largestBst'], build: largest, inputs: [tree('5, 2, 4, 1, 3', anyTree)], examples: ex([], ['Whole tree is a BST', '50, 30, 70, 20, 40, 60, 80'], ['Only leaves', '1, 2, 3'], ['Broken at the root', '10, 15, 20, 12, 18'], ['Hidden on the right', '50, 60, 70, null, null, 65, 80'], ['Equal values', '5, 5, 5'], ['Single node', '3']) },
] satisfies Viz[];
