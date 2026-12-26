// Every problem of the linked list module. Nodes are numbered once, in input order, and keep that
// number while their links change; a view either draws them in that order or follows the links.
import { type Args, type Example, out, Rec, span, type Tones, type Val, type View, type Viz } from './core.ts';

const M = 'Module 06-Linked List/';
const S1 = M + '01-Singly Linked List/';
const D1 = M + '02-Doubly Linked List/';
const L = M + '03-Medium Linked List/';
const D2 = M + '04-Medium Doubly Linked List/';
const H = M + '05-Hard Linked List/';

type Link = number | null;
type Ptr = Record<string, Link>;

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
const links = (n: number): Link[] => range(0, n).map((i) => (i + 1 < n ? i + 1 : null));
const backs = (n: number): Link[] => range(0, n).map((i) => (i > 0 ? i - 1 : null));
const csv = (a: Val[]) => a.join(', ');
const shown = (a: Val[]) => (a.length ? csv(a) : 'empty');

/** Draws the nodes in `ids` order; every link is redrawn as a position in that order. */
const draw = (ids: number[], vals: Val[], next: Link[], ptr: Ptr = {}, tones: Tones = {}, label?: string, prev?: Link[]): View => {
  if (!ids.length) {
    const nil = Object.keys(ptr).filter((k) => ptr[k] === null);
    return { k: 'array', label: label ?? 'list', cells: [], index: false, empty: nil.length ? `empty: ${nil.join(', ')} = nullptr` : 'empty' };
  }
  const at = new Map(ids.map((id, k) => [id, k]));
  const map = (l: Link) => (l === null ? null : (at.get(l) ?? null));
  const p: Ptr = {};
  for (const [k, v] of Object.entries(ptr)) if (v === null || at.has(v)) p[k] = map(v);
  const t: Tones = {};
  for (const [k, v] of Object.entries(tones)) if (at.has(Number(k))) t[at.get(Number(k))!] = v;
  return { k: 'list', label, vals: ids.map((i) => vals[i]), next: ids.map((i) => map(next[i])), prev: prev && ids.map((i) => map(prev[i])), ptr: p, tones: t };
};
/** The nodes met by following links from head, stopping at a repeat or after `stop`. */
const walk = (next: Link[], head: Link, stop: Link = null) => {
  const ids: number[] = [];
  for (let i = head; i !== null && !ids.includes(i); i = next[i]) {
    ids.push(i);
    if (i === stop) break;
  }
  return ids;
};
const chain = (vals: Val[], next: Link[], head: Link, ptr: Ptr = {}, tones: Tones = {}, label?: string) => draw(walk(next, head), vals, next, ptr, tones, label);
const valsOf = (vals: Val[], next: Link[], head: Link) => walk(next, head).map((i) => vals[i]);
const nm = (vals: Val[], i: Link) => (i === null ? 'nullptr' : String(vals[i]));
const tone = (ids: number[], t: Tones[string]): Tones => Object.fromEntries(ids.map((i) => [i, t]));

const list = (value: string, min = 1, max = 8, label = 'List', key = 'vals', r?: [number, number]) => ({ key, label, kind: 'ints' as const, value, min, max, ...(r ? { range: r } : {}) });
const int = (key: string, label: string, value: string, min: number, max: number) => ({ key, label, kind: 'int' as const, value, min, max });
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const sortedUp = (a: number[]) => a.every((x, i) => i === 0 || a[i - 1] <= x);

// ---------- singly linked list basics ----------

const insertEnd = ({ vals, x }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const v: Val[] = [...vals, x];
  const next: Link[] = [...links(n), null];
  const ids = (made: boolean) => (made ? range(0, n + 1) : range(0, n));
  r.add('Node* insertAtEnd', n ? `Append ${x} after the last node of ${csv(vals)}.` : `Append ${x} to an empty list.`, [draw(ids(false), v, next, { head: n ? 0 : null })]);
  if (!n) {
    r.add('return new Node(x)', `head is nullptr, so the new node ${x} is the whole list.`, [draw(ids(true), v, next, { head: 0 }, { 0: 'done' })], { ans: String(x) });
    return r.frames;
  }
  let tail = 0;
  r.add('Node* tail = head', `tail starts at the head, ${v[0]}.`, [draw(ids(false), v, next, { head: 0, tail }, { 0: 'active' })]);
  while (next[tail] !== null) {
    r.add('while (tail->next != nullptr)', `${v[tail]} has a next node, so it is not the last one.`, [draw(ids(false), v, next, { head: 0, tail }, { [tail]: 'compare' })]);
    tail = next[tail]!;
    r.add('tail = tail->next', `Move tail to ${v[tail]}.`, [draw(ids(false), v, next, { head: 0, tail }, { [tail]: 'active' })]);
  }
  r.add('while (tail->next != nullptr)', `${v[tail]} points to nullptr, so tail is on the last node.`, [draw(ids(false), v, next, { head: 0, tail }, { [tail]: 'mark' })]);
  next[tail] = n;
  r.add('tail->next = new Node(x)', `Create ${x} and link it after ${v[tail]}.`, [draw(ids(true), v, next, { head: 0, tail }, { [n]: 'change' })]);
  r.add('return head', `The head did not change. The list is ${csv(v)}.`, [draw(ids(true), v, next, { head: 0 }, span(0, n, 'done'))], { ans: csv(v) });
  return r.frames;
};

const deleteNode = ({ vals, pos }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const v: Val[] = [...vals];
  const next = links(n);
  let alive = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, v, next, ptr, tones)];
  r.add('void deleteNode', `Only node ${v[pos]} (index ${pos}) is handed over, not the head. Nothing can reach its predecessor.`, view({ node: pos }, { [pos]: 'active' }));
  const nn = pos + 1;
  r.add('ListNode* nextNode = node->next', `nextNode = ${v[nn]}, the node after it.`, view({ node: pos, nextNode: nn }, { [pos]: 'active', [nn]: 'compare' }));
  v[pos] = v[nn];
  next[pos] = next[nn];
  r.add('*node = *nextNode', `Copy nextNode into node: it now holds ${v[pos]} and points to ${nm(v, next[pos])}. The old value ${vals[pos]} is gone.`, view({ node: pos, nextNode: nn }, { [pos]: 'change', [nn]: 'dim' }));
  alive = alive.filter((i) => i !== nn);
  const ans = valsOf(v, next, 0);
  r.add('delete nextNode', `The original ${vals[nn]} node can no longer be reached, so it is freed. The list is ${csv(ans)}.`, view({ node: pos }, tone(alive, 'done')), { ans: csv(ans) });
  return r.frames;
};

const length = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones)];
  r.add('int getCount', n ? `Count the nodes of ${csv(vals)}.` : 'head is nullptr: the list is empty.', view({ head: n ? 0 : null }));
  if (!n) {
    r.add('return 0', 'There are no nodes to count: 0.', view({ head: null }), { ans: 0 });
    return r.frames;
  }
  let count = 0;
  let curr = 0;
  r.add('Node* curr = head', 'count = 0, and curr starts at the head.', view({ curr }, { 0: 'active' }), { count });
  while (next[curr] !== null) {
    count++;
    r.add('count++', `${vals[curr]} has a next node, so it is not the last: count = ${count}.`, view({ curr }, { ...span(0, curr - 1, 'done'), [curr]: 'change' }), { count });
    curr++;
    r.add('curr = curr->next', `Move to ${vals[curr]}.`, view({ curr }, { ...span(0, curr - 1, 'done'), [curr]: 'active' }), { count });
  }
  r.add('while (curr->next != nullptr)', `${vals[curr]} points to nullptr, so the loop stops on it without counting it.`, view({ curr }, { ...span(0, curr - 1, 'done'), [curr]: 'mark' }), { count });
  r.add('return count + 1', `Add 1 for the last node: ${count} + 1 = ${count + 1}.`, view({ curr }, span(0, n - 1, 'done')), { count, ans: count + 1 });
  return r.frames;
};

const search = ({ vals, key }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const view = (curr: Link, tones: Tones = {}) => [draw(ids, vals, next, { curr }, tones)];
  r.add('bool searchKey', n ? `Look for ${key} in ${csv(vals)}.` : `Look for ${key} in an empty list.`, view(n ? 0 : null));
  for (let i = 0; i < n; i++) {
    r.add('if (curr->data == key)', `Is ${vals[i]} equal to ${key}? ${vals[i] === key ? 'Yes.' : 'No.'}`, view(i, { ...span(0, i - 1, 'dim'), [i]: 'compare' }));
    if (vals[i] === key) {
      r.add('return true', `Found ${key} at index ${i}: true.`, view(i, { [i]: 'done' }), { ans: true });
      return r.frames;
    }
    r.add('curr = curr->next', `Move to ${nm(vals, next[i])}.`, view(next[i], span(0, i, 'dim')));
  }
  r.add('return false', `curr walked off the end without meeting ${key}: false.`, view(null, span(0, n - 1, 'dim')), { ans: false });
  return r.frames;
};

// ---------- doubly linked lists ----------

const dllInsert = ({ vals, p, x }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const v: Val[] = [...vals, x];
  const next: Link[] = [...links(n), null];
  const prev: Link[] = [...backs(n), null];
  const placed = [...range(0, p + 1), n, ...range(p + 1, n)];
  const view = (made: boolean, ptr: Ptr, tones: Tones = {}) => [draw(made ? placed : range(0, n), v, next, ptr, tones, undefined, prev)];
  r.add('Node* insertAtPos', n ? `Insert ${x} right after the node at index ${p}.` : `The list is empty, so ${x} becomes the only node.`, view(false, { head: n ? 0 : null }));
  if (!n) {
    r.add('return new Node(x)', `head is nullptr: the new node ${x} is the whole list.`, view(true, { head: 0 }, { 0: 'done' }), { ans: String(x) });
    return r.frames;
  }
  let curr = 0;
  r.add('Node* curr = head', `curr starts at the head. It has to move ${p} time${p === 1 ? '' : 's'}.`, view(false, { head: 0, curr }, { 0: 'active' }));
  for (let left = p; left > 0; left--) {
    curr = next[curr]!;
    r.add('curr = curr->next', `p was ${left}, so curr steps to ${v[curr]}.`, view(false, { head: 0, curr }, { [curr]: 'active' }));
  }
  r.add('while (p-- > 0)', `p is 0: curr is on index ${p}, the node to insert after.`, view(false, { head: 0, curr }, { [curr]: 'mark' }));
  const after = next[curr];
  r.add('Node* newNode = new Node(x)', `Create ${x}. Both of its links start as nullptr.`, [...view(false, { head: 0, curr }, { [curr]: 'mark' }), draw([n], v, next, { newNode: n }, { [n]: 'change' }, 'newNode', prev)]);
  next[n] = after;
  r.add('newNode->next = curr->next', `newNode points forward to ${nm(v, after)}, read before curr->next is overwritten.`, view(true, { head: 0, curr, newNode: n }, { [curr]: 'mark', [n]: 'change' }));
  if (after !== null) {
    prev[after] = n;
    r.add('curr->next->prev = newNode', `${v[after]} now points back at ${x}.`, view(true, { head: 0, curr, newNode: n }, { [after]: 'change', [n]: 'active' }));
  } else r.add('if (curr->next != nullptr)', `curr is the tail, so there is no successor to point back at ${x}.`, view(true, { head: 0, curr, newNode: n }, { [curr]: 'mark', [n]: 'active' }));
  next[curr] = n;
  r.add('curr->next = newNode', `${v[curr]} now points forward to ${x}.`, view(true, { head: 0, curr, newNode: n }, { [curr]: 'change', [n]: 'active' }));
  prev[n] = curr;
  const ans = valsOf(v, next, 0);
  r.add('newNode->prev = curr', `${x} points back at ${v[curr]}. All four links are in place.`, view(true, { head: 0, newNode: n }, { [n]: 'change' }));
  r.add('return head', `The list is ${csv(ans)}.`, view(true, { head: 0 }, tone(placed, 'done')), { ans: csv(ans) });
  return r.frames;
};

const dllDelete = ({ vals, k }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const prev = backs(n);
  let alive = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, vals, next, ptr, tones, undefined, prev)];
  r.add('Node* delPos', `Delete node number ${k} (counting from 1) of ${csv(vals)}.`, view({ head: 0 }));
  if (k === 1) {
    r.add('if (k == 1)', 'The head itself goes, so the head pointer changes.', view({ head: 0 }, { 0: 'active' }));
    const head = next[0];
    r.add('head = head->next', `head moves on to ${nm(vals, head)}.`, view({ oldHead: 0, head }, { 0: 'dim' }));
    if (head !== null) {
      prev[head] = null;
      r.add('head->prev = nullptr', `${vals[head]} must not point back at the node being freed.`, view({ oldHead: 0, head }, { 0: 'dim', [head]: 'change' }));
    }
    next[0] = null;
    alive = alive.filter((i) => i !== 0);
    const ans = valsOf(vals, next, head);
    r.add('return head;', `The old head is freed. The list is ${shown(ans)}.`, view({ head }, tone(alive, 'done')), { ans: shown(ans) });
    return r.frames;
  }
  let pv = 0;
  r.add('Node* prev = head', `prev has to stop on node ${k - 1}, just before the target.`, view({ prev: pv }, { 0: 'active' }));
  for (let left = k; left - 1 > 1; left--) {
    pv = next[pv]!;
    r.add('prev = prev->next', `Step prev to ${vals[pv]} (node ${pv + 1}).`, view({ prev: pv }, { [pv]: 'active' }));
  }
  const target = next[pv]!;
  r.add('Node* target = prev->next', `target = ${vals[target]}, node ${k}.`, view({ prev: pv, target }, { [pv]: 'mark', [target]: 'active' }));
  next[pv] = next[target];
  r.add('prev->next = target->next', `${vals[pv]} now points forward past the target, to ${nm(vals, next[pv])}.`, view({ prev: pv, target }, { [pv]: 'change', [target]: 'dim' }));
  if (next[target] !== null) {
    prev[next[target]!] = pv;
    r.add('target->next->prev = prev', `${vals[next[target]!]} now points back at ${vals[pv]}, past the target too.`, view({ prev: pv, target }, { [next[target]!]: 'change', [target]: 'dim' }));
  } else r.add('if (target->next != nullptr)', 'The target is the tail, so no node points back at it.', view({ prev: pv, target }, { [target]: 'dim' }));
  alive = alive.filter((i) => i !== target);
  const ans = valsOf(vals, next, 0);
  r.add('delete target', `Nothing links to ${vals[target]} any more, so it is freed.`, view({ head: 0 }, tone(alive, 'done')));
  r.add('return head;@2', `The list is ${csv(ans)}.`, view({ head: 0 }, tone(alive, 'done')), { ans: csv(ans) });
  return r.frames;
};

const dllReverse = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const prev = backs(n);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones, undefined, prev)];
  let curr: Link = n ? 0 : null;
  let head: Link = null;
  r.add('Node* curr = head', n ? 'Every node swaps its two links. Solid arrows are next, dashed ones prev.' : 'The list is empty: there is nothing to swap.', view({ curr, newHead: head }));
  while (curr !== null) {
    [next[curr], prev[curr]] = [prev[curr], next[curr]];
    r.add('swap(curr->next, curr->prev)', `${vals[curr]} swaps its links: next = ${nm(vals, next[curr])}, prev = ${nm(vals, prev[curr])}.`, view({ curr, newHead: head }, { ...span(0, curr - 1, 'done'), [curr]: 'change' }));
    head = curr;
    r.add('newHead = curr', `${vals[curr]} is the last node handled so far, so it would be the new head.`, view({ curr, newHead: head }, { ...span(0, curr - 1, 'done'), [curr]: 'mark' }));
    curr = prev[curr];
    r.add('curr = curr->prev', `prev now holds the old next, so curr moves on to ${nm(vals, curr)}.`, view({ curr, newHead: head }, span(0, head, 'done')));
  }
  const ans = valsOf(vals, next, head);
  r.add('return newHead', `The old tail ${nm(vals, head)} is the new head. Read forward: ${shown(ans)}.`, view({ newHead: head }, span(0, n - 1, 'done')), { ans: shown(ans) });
  return r.frames;
};

const dllDeleteAll = ({ vals, x }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const prev = backs(n);
  let alive = range(0, n);
  let head: Link = n ? 0 : null;
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, vals, next, { head, ...ptr }, tones, undefined, prev)];
  r.add('Node* deleteAllOccurOfX', `Remove every ${x} from ${n ? csv(vals) : 'an empty list'}.`, view({}));
  if (!n) {
    r.add('return head;', 'head is nullptr: there is nothing to delete.', view({}), { ans: 'empty' });
    return r.frames;
  }
  let curr: Link = 0;
  while (curr !== null) {
    const nx: Link = next[curr];
    r.add('Node* nextNode = curr->next', `Save nextNode = ${nm(vals, nx)} first, because curr may be deleted.`, view({ curr, nextNode: nx }, { [curr]: 'active' }));
    const hit = vals[curr] === x;
    r.add('if (curr->data == x)', `${vals[curr]} ${hit ? `is ${x}: delete it.` : `is not ${x}: keep it.`}`, view({ curr, nextNode: nx }, { [curr]: hit ? 'compare' : 'done' }));
    if (hit) {
      const pv = prev[curr];
      if (pv === null) {
        if (nx !== null) prev[nx] = null;
        head = nx;
        r.add('head = curr->next', `${vals[curr]} is the head. ${nx === null ? 'It was the only node, so the list becomes empty.' : `${vals[nx]} stops pointing back and becomes the head.`}`, view({ curr, nextNode: nx }, { [curr]: 'dim', ...(nx !== null ? { [nx]: 'change' } : {}) }));
      } else if (nx === null) {
        next[pv] = null;
        r.add('curr->prev->next = nullptr', `${vals[curr]} is the tail: ${vals[pv]} becomes the last node.`, view({ curr, nextNode: nx }, { [curr]: 'dim', [pv]: 'change' }));
      } else {
        next[pv] = nx;
        r.add('curr->prev->next = curr->next', `${vals[pv]} now points forward to ${vals[nx]}.`, view({ curr, nextNode: nx }, { [curr]: 'dim', [pv]: 'change' }));
        prev[nx] = pv;
        r.add('curr->next->prev = curr->prev', `${vals[nx]} now points back to ${vals[pv]}.`, view({ curr, nextNode: nx }, { [curr]: 'dim', [nx]: 'change' }));
      }
      const gone = curr;
      alive = alive.filter((i) => i !== gone);
      r.add('delete curr', `${vals[gone]} is unlinked on both sides, so it is freed.`, view({ nextNode: nx }));
    }
    curr = nx;
  }
  const ans = valsOf(vals, next, head);
  r.add('return head;@2', `Every ${x} is gone. The list is ${shown(ans)}.`, view({}, tone(alive, 'done')), { ans: shown(ans) });
  return r.frames;
};

const dllPairSum = ({ vals, target }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const prev = backs(n);
  const ids = range(0, n);
  const res: string[] = [];
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones, undefined, prev), out('res', res)];
  let lo = 0;
  let hi = 0;
  r.add('Node *low = head, *high = head', `Find every pair that adds up to ${target}. low starts at the smallest value; high must go to the largest.`, view({ low: lo, high: hi }));
  while (hi + 1 < n) {
    hi++;
    r.add('high = high->next', `high steps to ${vals[hi]}.`, view({ low: lo, high: hi }, { [hi]: 'active' }));
  }
  while (lo < hi) {
    const sum = vals[lo] + vals[hi];
    const t = { ...span(0, lo - 1, 'dim'), ...span(hi + 1, n - 1, 'dim'), [lo]: 'compare', [hi]: 'compare' } as Tones;
    r.add('int sum = low->data + high->data', `${vals[lo]} + ${vals[hi]} = ${sum}, ${sum === target ? 'exactly the target' : sum > target ? `more than ${target}` : `less than ${target}`}.`, view({ low: lo, high: hi }, t), { sum });
    if (sum === target) {
      res.push(`(${vals[lo]}, ${vals[hi]})`);
      r.add('res.push_back', `Record the pair (${vals[lo]}, ${vals[hi]}).`, view({ low: lo, high: hi }, { ...t, [lo]: 'done', [hi]: 'done' }), { sum });
      hi--;
      lo++;
      r.add('low = low->next;', 'Both values are used up, so both pointers move inward.', view({ low: lo, high: hi }, { [lo]: 'active', [hi]: 'active' }));
    } else if (sum > target) {
      hi--;
      r.add('high = high->prev;@2', `The sum is too big: move high back to ${vals[hi]}.`, view({ low: lo, high: hi }, { [hi]: 'active' }));
    } else {
      lo++;
      r.add('low = low->next;@2', `The sum is too small: move low on to ${vals[lo]}.`, view({ low: lo, high: hi }, { [lo]: 'active' }));
    }
  }
  const ans = res.length ? res.join(' ') : 'none';
  r.add('while (low != nullptr', `${lo === hi ? 'The pointers meet' : 'The pointers have crossed'}, so every pair has been tried. ${res.length ? `Pairs: ${ans}.` : 'No pair adds up to the target.'}`, view({ low: lo < n ? lo : null, high: hi >= 0 ? hi : null }));
  r.add('return res;@2', `Return ${res.length} pair${res.length === 1 ? '' : 's'}.`, view({}), { ans });
  return r.frames;
};

const dllDedup = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const prev = backs(n);
  let alive = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, vals, next, { head: n ? 0 : null, ...ptr }, tones, undefined, prev)];
  r.add('Node* removeDuplicates', n ? `The list is sorted, so copies of a value sit next to each other: ${csv(vals)}.` : 'The list is empty.', view({}));
  if (n < 2) {
    r.add('if (!head || !head->next) return head;', 'With fewer than two nodes there can be no duplicate.', view({}, tone(alive, 'done')), { ans: shown(vals) });
    return r.frames;
  }
  let temp: Link = 0;
  while (temp !== null) {
    const nx: Link = next[temp];
    const dup = nx !== null && vals[nx] === vals[temp];
    r.add('if (temp->next && temp->next->data == temp->data)', nx === null ? `${vals[temp]} is the last node.` : `${vals[temp]} is followed by ${vals[nx]}: ${dup ? 'a duplicate.' : 'different.'}`, view({ temp }, { [temp]: 'active', ...(nx !== null ? { [nx]: 'compare' } : {}) }));
    if (dup) {
      next[temp] = next[nx];
      r.add('temp->next = dup->next;', `Skip it: ${vals[temp]} now points forward to ${nm(vals, next[temp])}.`, view({ temp, dup: nx }, { [temp]: 'change', [nx]: 'dim' }));
      if (next[temp] !== null) {
        prev[next[temp]!] = temp;
        r.add('if (temp->next) temp->next->prev = temp;', `${vals[next[temp]!]} points back at ${vals[temp]}.`, view({ temp, dup: nx }, { [next[temp]!]: 'change', [nx]: 'dim' }));
      }
      alive = alive.filter((i) => i !== nx);
      r.add('delete dup;', `Free the duplicate. temp stays on ${vals[temp]}: the new next may be another copy.`, view({ temp }, { [temp]: 'active' }));
    } else {
      temp = nx;
      r.add('temp = temp->next;', `Move on to ${nm(vals, temp)}.`, view({ temp }, temp !== null ? { [temp]: 'active' } : {}));
    }
  }
  const ans = valsOf(vals, next, 0);
  r.add('return head;@2', `Every value now appears once: ${csv(ans)}.`, view({}, tone(alive, 'done')), { ans: csv(ans) });
  return r.frames;
};

// ---------- fast and slow pointers, cycles ----------

const middle = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const view = (slow: number, fast: number, tones: Tones = {}) => [draw(ids, vals, next, { slow, fast }, { [fast]: 'compare', [slow]: 'active', ...tones })];
  if (n < 2) {
    r.add('ListNode* middleNode', `The list has one node, ${vals[0]}.`, view(0, 0));
    r.add('if (!head || head->next == nullptr)', 'One node is its own middle.', view(0, 0, { 0: 'done' }), { ans: vals[0] });
    return r.frames;
  }
  let s = 0;
  let f = 0;
  r.add('ListNode* slow = head', 'fast moves two nodes for every one that slow moves.', view(s, f));
  while (f + 2 < n) {
    f += 2;
    r.add('fast = fast->next->next', `fast jumps two nodes, to ${vals[f]}.`, view(s, f));
    s++;
    r.add('slow = slow->next', `slow moves one node, to ${vals[s]}.`, view(s, f));
  }
  if (f + 1 < n) r.add('return slow->next', `fast stopped one node before the end, so the length is even. The second middle is ${vals[s + 1]}.`, view(s, f, { [s + 1]: 'done' }), { ans: vals[s + 1] });
  else r.add('return slow;', `fast is on the last node, so slow is exactly in the middle: ${vals[s]}.`, view(s, f, { [s]: 'done' }), { ans: vals[s] });
  return r.frames;
};

const reverse = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones)];
  if (n < 2) {
    r.add('ListNode* reverseList', `The list has one node, ${vals[0]}.`, view({ head: 0 }));
    r.add('if (!head || !head->next)', 'One node reversed is the same node. Return it.', view({ head: 0 }, { 0: 'done' }), { ans: csv(vals) });
    return r.frames;
  }
  let curr: Link = 0;
  let prev: Link = null;
  let nx: Link = null;
  const done = () => span(0, (curr ?? n) - 1, 'done');
  r.add('ListNode* prev = nullptr', 'prev trails behind curr. Nothing is reversed yet, so prev is nullptr.', view({ curr, prev }));
  while (curr !== null) {
    nx = next[curr];
    r.add('nextOne = curr->next', `Save the rest of the list first: nextOne = ${nm(vals, nx)}.`, view({ prev, curr, nextOne: nx }, { ...done(), [curr]: 'active' }));
    next[curr] = prev;
    r.add('curr->next = prev', `Flip the arrow: ${vals[curr]} now points to ${nm(vals, prev)}.`, view({ prev, curr, nextOne: nx }, { ...done(), [curr]: 'change' }));
    prev = curr;
    curr = nx;
    r.add('curr = nextOne', `Step forward: prev = ${nm(vals, prev)}, curr = ${nm(vals, curr)}.`, view({ prev, curr }, { ...done(), ...(curr !== null ? { [curr]: 'active' } : {}) }));
  }
  const ans = valsOf(vals, next, prev);
  r.add('return prev', `curr ran off the end. prev is the old tail, ${nm(vals, prev)}, and the new head.`, view({ prev }, span(0, n - 1, 'done')), { ans: csv(ans) });
  return r.frames;
};

const loopLinks = (n: number, pos: number) => range(0, n).map((i) => (i + 1 < n ? i + 1 : pos >= 0 ? pos : null));
const loopCheck = ({ vals, pos }: Args) => (pos < vals.length ? null : 'Tail links to index: must be smaller than the list length, or -1.');
const loopInputs = (vals: string, pos: string) => [list(vals, 1, 7), int('pos', 'Tail links to index (-1: none)', pos, -1, 6)];
const loopExamples = ex(['vals', 'pos'], ['No loop', '1, 2, 3, 4, 5', '-1'], ['Tail to head', '1, 2, 3, 4', '0'], ['Self loop on the tail', '5, 6, 7', '2'], ['One node, no link', '8', '-1'], ['One node to itself', '8', '0'], ['Long tail before the loop', '1, 2, 3, 4, 5, 6, 7', '5']);

const cycle = ({ vals, pos }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = loopLinks(n, pos);
  const ids = range(0, n);
  const view = (slow: number, fast: number, tones: Tones = {}) => [draw(ids, vals, next, { slow, fast }, { [fast]: 'compare', [slow]: 'active', ...tones })];
  const step = (i: Link) => (i === null ? null : next[i]);
  if (next[0] === null) {
    r.add('bool hasCycle', `The list is the lone node ${vals[0]}.`, view(0, 0));
    r.add('if (!head || !head->next)', 'A lone node with no link cannot form a loop: false.', view(0, 0), { ans: false });
    return r.frames;
  }
  let s = 0;
  let f = 0;
  r.add('ListNode* slow = head', 'Both pointers start at the head. If there is a loop, fast will lap slow.', view(s, f));
  while (step(step(f)) !== null) {
    f = step(step(f))!;
    r.add('fast = fast->next->next', `fast jumps two links, to ${vals[f]}.`, view(s, f));
    s = next[s]!;
    r.add('slow = slow->next', `slow follows one link, to ${vals[s]}.`, view(s, f));
    if (s === f) {
      r.add('return true', `Both pointers are on ${vals[s]}. They can only meet inside a loop: true.`, view(s, f, { [s]: 'done' }), { ans: true });
      return r.frames;
    }
  }
  r.add('return false', 'fast reached the end of the list, so there is no loop: false.', view(s, f), { ans: false });
  return r.frames;
};

/** Phase 1 of both loop problems: slow and fast race until they meet or fast finds an end. */
const race = (r: Rec, vals: number[], next: Link[], view: (ptr: Ptr, tones?: Tones) => View[]) => {
  let s: Link = 0;
  let f: Link = 0;
  r.add('ListNode* slow = head', 'Phase 1: slow takes one step at a time, fast two.', view({ slow: s, fast: f }));
  while (f !== null && next[f] !== null) {
    s = next[s!];
    f = next[next[f]!];
    r.add('fast = fast->next->next', `slow moves to ${vals[s!]}, fast jumps to ${nm(vals, f)}.`, view({ slow: s, fast: f }, { [s!]: 'active', ...(f !== null ? { [f]: 'compare' } : {}) }));
    if (s === f) return s;
  }
  return null;
};

const loopStart = ({ vals, pos }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = loopLinks(n, pos);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones)];
  r.add('ListNode* detectCycle', `Find the node where the loop begins, if there is a loop.`, view({ head: 0 }));
  if (next[0] === null) {
    r.add('return nullptr;', 'A lone node with no link has no loop: nullptr.', view({ head: 0 }), { ans: -1 });
    return r.frames;
  }
  const meet = race(r, vals, next, view);
  if (meet === null) {
    r.add('return nullptr;@2', 'fast found the end of the list, so there is no loop: nullptr.', view({}), { ans: -1 });
    return r.frames;
  }
  r.add('meet = fast;', `slow and fast meet on ${vals[meet]} (index ${meet}), inside the loop.`, view({ meet }, { [meet]: 'mark' }));
  let t = 0;
  let m = meet;
  r.add('ListNode* temp = head;', 'Phase 2: head and the meeting point are the same number of steps from the loop entry. Walk both one step at a time.', view({ temp: t, meet: m }, { [t]: 'active', [m]: 'mark' }));
  while (t !== m) {
    t = next[t]!;
    m = next[m]!;
    r.add('meet = meet->next;', `temp moves to ${vals[t]}, meet moves to ${vals[m]}.`, view({ temp: t, meet: m }, { [t]: 'active', [m]: 'mark' }));
  }
  r.add('return temp;', `They meet on ${vals[t]}, index ${t}: the loop starts there.`, view({ temp: t }, { [t]: 'done' }), { ans: t });
  return r.frames;
};

const loopLength = ({ vals, pos }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = loopLinks(n, pos);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones)];
  r.add('int lengthOfLoop', 'Count the nodes on the loop, if there is one.', view({ head: 0 }));
  if (next[0] === null) {
    r.add('return 0;', 'A lone node with no link has no loop: 0.', view({ head: 0 }), { ans: 0 });
    return r.frames;
  }
  let s: Link = 0;
  let f: Link = 0;
  r.add('Node* slow = head;', 'slow takes one step at a time, fast two.', view({ slow: s, fast: f }));
  while (f !== null && next[f] !== null) {
    s = next[s!];
    f = next[next[f]!];
    r.add('fast = fast->next->next;', `slow moves to ${vals[s!]}, fast jumps to ${nm(vals, f)}.`, view({ slow: s, fast: f }, { [s!]: 'active', ...(f !== null ? { [f]: 'compare' } : {}) }));
    if (s === f) {
      const at = s!;
      let fw = next[at]!;
      let count = 1;
      const lap = [at];
      r.add('fast = fast->next;  // leave', `They meet on ${vals[at]}. Hold slow there and walk fast around once: count = 1.`, view({ slow: at, fast: fw }, { [at]: 'mark', [fw]: 'compare' }), { count });
      while (fw !== at) {
        lap.push(fw);
        fw = next[fw]!;
        count++;
        r.add('count++', `fast moves to ${vals[fw]}: count = ${count}.`, view({ slow: at, fast: fw }, { ...tone(lap, 'done'), [at]: 'mark', [fw]: 'compare' }), { count });
      }
      r.add('return count;', `fast is back on slow after ${count} step${count === 1 ? '' : 's'}: the loop has ${count} node${count === 1 ? '' : 's'}.`, view({ slow: at }, tone(lap, 'done')), { count, ans: count });
      return r.frames;
    }
  }
  r.add('return 0;@2', 'fast found the end of the list, so there is no loop: 0.', view({}), { ans: 0 });
  return r.frames;
};

const palindrome = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, tones)];
  r.add('bool isPalindrome', `Does ${csv(vals)} read the same both ways?`, view({ head: 0 }));
  if (n < 2) {
    r.add('return true;', 'A single node is a palindrome: true.', view({ head: 0 }, { 0: 'done' }), { ans: true });
    return r.frames;
  }
  // middle(): the first node of the second half
  let s = 0;
  let f: Link = 0;
  r.add('ListNode* slow = head;', 'middle() finds where the second half starts.', view({ slow: s, fast: f }));
  while (f !== null && next[f] !== null) {
    s = next[s]!;
    f = next[next[f]!];
    r.add('fast = fast->next->next;', `slow moves to ${vals[s]}, fast jumps to ${nm(vals, f)}.`, view({ slow: s, fast: f }, { [s]: 'active', ...(f !== null ? { [f]: 'compare' } : {}) }));
  }
  const mid = f !== null ? s + 1 : s;
  if (f !== null) r.add('return slow->next;', `fast is on the last node, so the length is odd and ${vals[s]} is the centre. It matches itself, so the second half starts after it, at ${vals[mid]}.`, view({ mid }, { [s]: 'dim', [mid]: 'mark' }));
  else r.add('return slow;', `fast fell off the end, so the length is even. The second half starts at ${vals[mid]}.`, view({ mid }, { [mid]: 'mark' }));
  // reverse(mid)
  let curr: Link = mid;
  let prev: Link = null;
  while (curr !== null) {
    const nx: Link = next[curr];
    next[curr] = prev;
    r.add('curr->next = prev;', `Reverse the second half: ${vals[curr]} now points to ${nm(vals, prev)}.`, view({ prev, curr }, { ...span(mid, curr - 1, 'done'), [curr]: 'change' }));
    prev = curr;
    curr = nx;
  }
  let a: Link = 0;
  let b: Link = prev;
  r.add('ListNode* reversed = reverse(mid);', `The second half now runs backwards from ${vals[b!]}. Compare it with the first half.`, view({ temp: a, reversed: b }, { [a]: 'active', [b!]: 'active' }));
  const ok: number[] = [];
  while (b !== null) {
    const same = vals[a!] === vals[b];
    r.add('if (temp->val != reversed->val)', `${vals[a!]} and ${vals[b]}: ${same ? 'equal.' : 'different.'}`, view({ temp: a, reversed: b }, { ...tone(ok, 'done'), [a!]: 'compare', [b]: 'compare' }));
    if (!same) {
      r.add('return false;', `${vals[a!]} at the front does not match ${vals[b]} at the back: false.`, view({ temp: a, reversed: b }, { ...tone(ok, 'done'), [a!]: 'dim', [b]: 'dim' }), { ans: false });
      return r.frames;
    }
    ok.push(a!, b);
    a = next[a!];
    b = next[b];
    r.add('reversed = reversed->next;', 'Both pointers move on.', view({ temp: a, reversed: b }, tone(ok, 'done')));
  }
  r.add('return true;@2', 'The reversed half ran out without a mismatch: true.', view({}, tone(ids, 'done')), { ans: true });
  return r.frames;
};

// ---------- relinking ----------

const oddEven = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  if (n < 2) {
    r.add('ListNode* oddEvenList', `The list is the lone node ${vals[0]}.`, [chain(vals, next, 0, { head: 0 })]);
    r.add('return head;  // empty', 'There is nothing to regroup.', [chain(vals, next, 0, { head: 0 }, { 0: 'done' })], { ans: csv(vals) });
    return r.frames;
  }
  let t1 = 0;
  let t2: Link = 1;
  const on = (i: Link, t: Tones[string]): Tones => (i === null ? {} : { [i]: t });
  const view = (tones: Tones = {}) => [chain(vals, next, 0, { head: 0, t1 }, tones, 'following next from head'), chain(vals, next, 1, { head2: 1, t2 }, tones, 'following next from head2')];
  r.add('ListNode* t2 = head2;', 'Nodes 1, 3, 5... form the odd chain and nodes 2, 4, 6... the even chain. t1 and t2 are the tails of the two chains.', view({ [t1]: 'active', ...on(t2, 'compare') }));
  while (t2 !== null && next[t1] !== null && next[t2] !== null) {
    next[t1] = next[next[t1]!];
    t1 = next[t1]!;
    r.add('t1 = t1->next;', `The odd chain skips over the even node and takes ${vals[t1]}.`, view({ [t1]: 'change', ...on(t2, 'compare') }));
    next[t2] = next[next[t2]!];
    t2 = next[t2];
    r.add('t2 = t2->next;', t2 === null ? 'There is no even node after that, so t2 becomes nullptr.' : `The even chain skips over the odd node and takes ${vals[t2]}.`, view({ [t1]: 'active', ...on(t2, 'change') }));
  }
  r.add('while (t1 && t1->next && t2 && t2->next)', `${t2 === null ? 't2 is nullptr' : 'The tail has no next node'}, so the split is done.`, view({ [t1]: 'mark', ...on(t2, 'mark') }));
  next[t1] = 1;
  const ans = valsOf(vals, next, 0);
  r.add('t1->next = head2;', `Hang the even chain after the last odd node, ${vals[t1]}.`, [chain(vals, next, 0, { head: 0, t1 }, { [t1]: 'change' })]);
  r.add('return head;@2', `The list is ${csv(ans)}.`, [chain(vals, next, 0, { head: 0 }, tone(range(0, n), 'done'))], { ans: csv(ans) });
  return r.frames;
};

const removeNth = ({ vals, k }: Args) => {
  const r = new Rec();
  const len = vals.length;
  const next = links(len);
  let alive = range(0, len);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, vals, next, ptr, tones)];
  r.add('ListNode* removeNthFromEnd', `Remove node ${k} counted from the back of ${csv(vals)}.`, view({ head: 0 }));
  for (let i = 0; i < len; i++) r.add('cnt++', `count() walks the list: cnt = ${i + 1}.`, view({ temp: i }, { ...span(0, i - 1, 'done'), [i]: 'active' }), { cnt: i + 1 });
  const trav = len - k;
  r.add('int trav = cnt - n', `trav = ${len} - ${k} = ${trav}: ${trav === 0 ? 'the target is the head.' : `the node before the target is node ${trav}.`}`, view({ head: 0 }, { [trav]: 'compare' }), { cnt: len, trav });
  if (trav === 0) {
    r.add('ListNode* newHead = head->next', `newHead = ${nm(vals, next[0])}.`, view({ head: 0, newHead: next[0] }, { 0: 'dim' }));
    alive = alive.filter((i) => i !== 0);
    const ans = valsOf(vals, next, next[0]);
    r.add('return newHead', `The old head is freed. The list is ${shown(ans)}.`, view({ head: next[0] }, tone(alive, 'done')), { ans: shown(ans) });
    return r.frames;
  }
  let t = 0;
  r.add('ListNode* temp = head;@2', `temp has to stop on node ${trav}.`, view({ temp: t }, { [t]: 'active' }));
  for (let i = 1; i < trav; i++) {
    t = next[t]!;
    r.add('temp = temp->next;@2', `Step to ${vals[t]} (node ${i + 1}).`, view({ temp: t }, { [t]: 'active' }));
  }
  const target = next[t]!;
  r.add('ListNode* target = temp->next', `target = ${vals[target]}, node ${k} from the back.`, view({ temp: t, target }, { [t]: 'mark', [target]: 'compare' }));
  next[t] = next[target];
  r.add('temp->next = target->next', `${vals[t]} now points past it, to ${nm(vals, next[t])}.`, view({ temp: t, target }, { [t]: 'change', [target]: 'dim' }));
  alive = alive.filter((i) => i !== target);
  const ans = valsOf(vals, next, 0);
  r.add('return head;', `The target is freed. The list is ${csv(ans)}.`, view({ head: 0 }, tone(alive, 'done')), { ans: csv(ans) });
  return r.frames;
};

const deleteMiddle = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  let alive = range(0, n);
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(alive, vals, next, ptr, tones)];
  r.add('ListNode* deleteMiddle', `Delete the middle node of ${csv(vals)} (the second middle when the length is even).`, view({ head: 0 }));
  if (n === 1) {
    alive = [];
    r.add('return nullptr;', 'A single node is the middle, and nothing remains: the list is empty.', view({ head: null }), { ans: 'empty' });
    return r.frames;
  }
  let s = 0;
  let f: Link = 0;
  let p: Link = null;
  r.add('ListNode *slow = head', 'prev trails slow by one node, so the middle can be unlinked.', view({ slow: s, fast: f, prev: p }));
  while (f !== null && next[f] !== null) {
    p = s;
    f = next[next[f]!];
    s = next[s]!;
    r.add('slow = slow->next;', `prev = ${vals[p]}, fast jumps to ${nm(vals, f)}, slow moves to ${vals[s]}.`, view({ slow: s, fast: f, prev: p }, { [s]: 'active', [p]: 'mark' }));
  }
  r.add('while (fast && fast->next != nullptr)', `fast cannot jump two more nodes, so slow is the middle: ${vals[s]}.`, view({ slow: s, prev: p }, { [s]: 'compare', [p!]: 'mark' }));
  next[p!] = next[s];
  r.add('prev->next = slow->next;', `${vals[p!]} now points past the middle, to ${nm(vals, next[p!])}.`, view({ slow: s, prev: p }, { [s]: 'dim', [p!]: 'change' }));
  alive = alive.filter((i) => i !== s);
  const ans = valsOf(vals, next, 0);
  r.add('return head;@2', `The middle is freed. The list is ${csv(ans)}.`, view({ head: 0 }, tone(alive, 'done')), { ans: csv(ans) });
  return r.frames;
};

const sortList = ({ vals }: Args) => {
  const r = new Rec();
  const next = links(vals.length);
  const merge = (a: Link, b: Link): Link => {
    let head: Link = null;
    let tail: Link = null;
    const views = (tones: Tones = {}) => [chain(vals, next, a, { first: a }, tones, 'first'), chain(vals, next, b, { second: b }, tones, 'second'), draw(head === null ? [] : walk(next, head, tail), vals, next, { temp: tail }, tail !== null ? { [tail]: 'change' } : {}, 'merged so far')];
    const take = (i: number) => {
      if (tail === null) head = i;
      else next[tail] = i;
      tail = i;
    };
    while (a !== null && b !== null) {
      const left = vals[a] < vals[b];
      r.add('if (first->val < second->val)', `${vals[a]} < ${vals[b]}? ${left ? 'Yes' : 'No'}: take ${left ? vals[a] : vals[b]}.`, views({ [a]: 'compare', [b]: 'compare' }));
      if (left) {
        const nx = next[a];
        take(a);
        a = nx;
        r.add('temp->next = first;', `${vals[tail!]} goes to the end of the merged list.`, views());
      } else {
        const nx = next[b];
        take(b);
        b = nx;
        r.add('temp->next = second;', `${vals[tail!]} goes to the end of the merged list.`, views());
      }
    }
    const rest = a ?? b;
    if (rest !== null) {
      take(rest);
      r.add(a !== null ? 'temp->next = first;@2' : 'temp->next = second;@2', `Only one list has nodes left. Attach ${csv(valsOf(vals, next, rest))} as it is.`, views());
    }
    r.add('return dummy.next;', `Merged: ${csv(valsOf(vals, next, head))}.`, [chain(vals, next, head, {}, tone(walk(next, head), 'done'), 'merged')]);
    return head;
  };
  const sort = (head: number): number => {
    if (next[head] === null) {
      r.add('if (!head || !head->next) return head;', `${vals[head]} alone is already sorted.`, [chain(vals, next, head, { head }, { [head]: 'done' }, 'sortList(head)')]);
      return head;
    }
    let s = head;
    let f: Link = next[head];
    r.add('ListNode* fast = head->next;', `Sort ${csv(valsOf(vals, next, head))}. slow and fast find the end of the first half.`, [chain(vals, next, head, { slow: s, fast: f }, {}, 'sortList(head)')]);
    while (f !== null && next[f] !== null) {
      s = next[s]!;
      f = next[next[f]!];
      r.add('fast = fast->next->next;', `slow moves to ${vals[s]}, fast jumps to ${nm(vals, f)}.`, [chain(vals, next, head, { slow: s, fast: f }, { [s]: 'active' }, 'sortList(head)')]);
    }
    const second = next[s]!;
    next[s] = null;
    r.add('slow->next = nullptr;', `Cut after ${vals[s]}. Each half is sorted on its own.`, [chain(vals, next, head, { head }, {}, 'first half'), chain(vals, next, second, { secondList: second }, {}, 'second half')]);
    const a = sort(head);
    const b = sort(second);
    r.add('return merge(firstHalf, secondHalf);', `Both halves are sorted: ${csv(valsOf(vals, next, a))} and ${csv(valsOf(vals, next, b))}. Merge them.`, [chain(vals, next, a, {}, {}, 'firstHalf'), chain(vals, next, b, {}, {}, 'secondHalf')]);
    return merge(a, b)!;
  };
  r.add('ListNode* sortList', `Merge sort on ${csv(vals)}: split in the middle, sort both halves, merge them.`, [chain(vals, next, 0, { head: 0 })]);
  const head = sort(0);
  const ans = valsOf(vals, next, head);
  r.add('return merge(firstHalf, secondHalf);', `The whole list is sorted: ${csv(ans)}.`, [chain(vals, next, head, { head }, tone(walk(next, head), 'done'))], { ans: csv(ans) });
  return r.frames;
};

const sort012 = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const heads: Link[] = [null, null, null];
  const tails: Link[] = [null, null, null];
  let head: Link = 0;
  const names = ['zeros', 'ones', 'twos'];
  const view = (tones: Tones = {}) => [
    chain(vals, next, head, { head }, tones, 'rest of the input'),
    ...[0, 1, 2].map((d) => draw(heads[d] === null ? [] : walk(next, heads[d], tails[d]), vals, next, { [`t${d + 1}`]: tails[d] }, tones, names[d])),
  ];
  r.add('Node* t1 = zlist;', 'Three dummy-headed lists collect the 0s, 1s and 2s. t1, t2 and t3 are their tails.', view());
  while (head !== null) {
    const d = vals[head];
    if (tails[d] === null) heads[d] = head;
    else next[tails[d]!] = head;
    tails[d] = head;
    const nx: Link = next[head];
    r.add(`t${d + 1}->next = head;`, `head is ${d}: hang it on the ${names[d]} list and move on.`, view({ [tails[d]!]: 'change' }));
    head = nx;
  }
  for (const d of [0, 1, 2]) if (tails[d] !== null) next[tails[d]!] = null;
  r.add('t1->next = nullptr;', 'Each tail still points into the old list. Cut all three ends.', view());
  let result: Link = null;
  let tail: Link = null;
  for (const d of [0, 1, 2]) {
    if (heads[d] === null) continue;
    const L1 = ['zlist', 'olist', 'tlist'][d];
    if (result === null) {
      result = heads[d];
      r.add(`result = ${L1}->next;`, `The ${names[d]} list is the first non-empty one, so it starts the result.`, [chain(vals, next, result, { result, tail: tails[d] }, {}, 'result')]);
    } else {
      next[tail!] = heads[d];
      r.add(`tail->next = ${L1}->next;`, `Join the ${names[d]} after ${vals[tail!]}.`, [chain(vals, next, result, { result, tail: tails[d] }, { [tail!]: 'change' }, 'result')]);
    }
    tail = tails[d];
  }
  const ans = valsOf(vals, next, result);
  r.add('return result;', `The list is ${csv(ans)}. No node was copied, only relinked.`, [chain(vals, next, result, { result }, tone(range(0, n), 'done'), 'result')], { ans: csv(ans) });
  return r.frames;
};

const intersection = ({ a, b, c }: Args) => {
  const r = new Rec();
  const vals: number[] = [...a, ...b, ...c];
  const [na, nb, nc] = [a.length, b.length, c.length];
  const next: Link[] = vals.map(() => null);
  const join = (from: number, len: number) => {
    for (let i = 0; i < len; i++) next[from + i] = i + 1 < len ? from + i + 1 : nc ? na + nb : null;
  };
  join(0, na);
  join(na, nb);
  for (let i = 0; i < nc; i++) next[na + nb + i] = i + 1 < nc ? na + nb + i + 1 : null;
  const startA: Link = na ? 0 : nc ? na + nb : null;
  const startB: Link = nb ? na : nc ? na + nb : null;
  let ha = startA;
  let hb = startB;
  const view = (tones: Tones = {}) => [chain(vals, next, startA, { headA: ha }, tones, 'list A'), chain(vals, next, startB, { headB: hb }, tones, 'list B')];
  r.add('ListNode* getIntersectionNode', 'Shared nodes are the same objects in memory, so the lists must be compared by address, not by value.', view());
  if (ha === null || hb === null) {
    r.add('if (!headA || !headB) return nullptr;', 'One list is empty, so nothing can be shared: nullptr.', view(), { ans: 'nullptr' });
    return r.frames;
  }
  let n = walk(next, ha).length;
  let m = walk(next, hb).length;
  r.add('int m = getLength(headB);', `A has ${n} nodes and B has ${m}. The shared tail is the same length in both, so the difference is all in front.`, view(), { n, m });
  while (n > m) {
    ha = next[ha!];
    n--;
    r.add('headA = headA->next;', `A is longer: skip one of its front nodes. n = ${n}.`, view(), { n, m });
  }
  while (m > n) {
    hb = next[hb!];
    m--;
    r.add('headB = headB->next;', `B is longer: skip one of its front nodes. m = ${m}.`, view(), { n, m });
  }
  while (ha !== null && hb !== null) {
    const same = ha === hb;
    r.add('if (headA == headB)', `${vals[ha]} in A and ${vals[hb]} in B are ${same ? 'the same node' : 'different nodes'}.`, view({ [ha]: same ? 'done' : 'compare', [hb]: same ? 'done' : 'compare' }), { n, m });
    if (same) {
      r.add('return headA;', `The lists meet at ${vals[ha]}: every node from here on is shared.`, view(tone(walk(next, ha), 'done')), { ans: vals[ha] });
      return r.frames;
    }
    ha = next[ha];
    hb = next[hb];
    r.add('headB = headB->next;@2', 'Both move one step; they stay the same distance from the end.', view(), { n, m });
  }
  r.add('return nullptr;@2', 'Both reached the end without sharing a node: nullptr.', view(), { ans: 'nullptr' });
  return r.frames;
};

const addOne = ({ vals }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const v: Val[] = [...vals, 0];
  const next: Link[] = [...links(n), 0];
  const D = n;
  let head: Link = D;
  const view = (ptr: Ptr, tones: Tones = {}) => [chain(v, next, head, { dummy: D, ...ptr }, { [D]: v[D] === 0 ? 'dim' : 'change', ...tones })];
  r.add('dummy->next = head;', `Put a spare 0 digit in front of ${csv(vals)}, in case every digit is 9.`, view({}));
  let last = D;
  r.add('Node* lastNotNine = dummy;', 'lastNotNine will be the last digit that is not 9. That digit absorbs the +1.', view({ lastNotNine: last }, { [last]: 'mark' }));
  for (let i = 0; i < n; i++) {
    const keep = vals[i] !== 9;
    r.add('if (curr->data != 9)', `${vals[i]} ${keep ? 'is not 9: it becomes lastNotNine.' : 'is 9: skip it.'}`, view({ curr: i, lastNotNine: keep ? i : last }, { [keep ? i : last]: 'mark', [i]: keep ? 'mark' : 'compare' }));
    if (keep) last = i;
  }
  v[last] = Number(v[last]) + 1;
  r.add('lastNotNine->data++;', `Add 1 to ${last === D ? 'the spare digit' : `the digit at index ${last}`}: it becomes ${v[last]}, so there is no carry out of it.`, view({ lastNotNine: last }, { [last]: 'change' }));
  for (let i = last === D ? 0 : last + 1; i < n; i++) {
    v[i] = 0;
    r.add('curr->data = 0;', 'This digit was 9. 9 + carry is 10, so it becomes 0 and the carry moves left.', view({ curr: i }, { [i]: 'change' }));
  }
  if (v[D] === 1) {
    const ans = valsOf(v, next, D);
    r.add('return dummy;', `Every digit was 9, so the spare digit is now 1 and stays: ${csv(ans)}.`, view({}, tone(walk(next, D), 'done')), { ans: csv(ans) });
    return r.frames;
  }
  head = 0;
  const ans = valsOf(v, next, 0);
  r.add('delete dummy;', `The spare digit is still 0, so it is dropped. The number is ${csv(ans)}.`, [chain(v, next, 0, { head: 0 }, tone(range(0, n), 'done'))], { ans: csv(ans) });
  r.add('return head;', `Return ${csv(ans)}.`, [chain(v, next, 0, { head: 0 }, tone(range(0, n), 'done'))], { ans: csv(ans) });
  return r.frames;
};

const addTwo = ({ a, b }: Args) => {
  const r = new Rec();
  const res: number[] = [];
  let carry = 0;
  const seq = (label: string, d: number[], at: number | null, name: string, tones: Tones = {}) => draw(range(0, d.length), d, links(d.length), { [name]: at !== null && at < d.length ? at : null }, tones, label);
  const view = (i: number | null, j: number | null, tones: Tones = {}) => [seq('l1', a, i, 'l1', i !== null && i < a.length ? { [i]: 'active' } : {}), seq('l2', b, j, 'l2', j !== null && j < b.length ? { [j]: 'active' } : {}), res.length ? seq('result', res, res.length - 1, 'temp', { [res.length - 1]: 'change', ...tones }) : out('result', [])];
  r.add('ListNode dummy(0);', 'The digits are stored ones digit first, so adding from the heads is adding from the right, like on paper.', view(0, 0));
  let i = 0;
  let j = 0;
  const phase = (at: number, sumAt: string, x: string) => {
    const sum = (i < a.length ? a[i] : 0) + (j < b.length ? b[j] : 0) + carry;
    r.add(sumAt, `${x} = ${sum}.`, view(i, j), { carry, sum });
    res.push(sum % 10);
    carry = Math.floor(sum / 10);
    r.add(`carry = sum / 10;@${at}`, `Write ${sum % 10}; carry ${carry}.`, view(i, j), { carry, sum });
    if (i < a.length) i++;
    if (j < b.length) j++;
  };
  while (i < a.length && j < b.length) phase(1, 'int sum = l1->val + l2->val + carry', `${a[i]} + ${b[j]} + carry ${carry}`);
  while (i < a.length) phase(2, 'int sum = l1->val + carry', `l2 has run out: ${a[i]} + carry ${carry}`);
  while (j < b.length) phase(3, 'int sum = l2->val + carry', `l1 has run out: ${b[j]} + carry ${carry}`);
  if (carry > 0) {
    res.push(carry);
    r.add('temp->next = new ListNode(carry);', `A carry of ${carry} is left over: it becomes a new last digit.`, view(null, null), { carry });
  }
  r.add('return dummy.next;', `The sum, ones digit first, is ${csv(res)}.`, [seq('result', res, null, 'temp', tone(range(0, res.length), 'done'))], { ans: csv(res) });
  return r.frames;
};

// ---------- hard ----------

const reverseK = ({ vals, k }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const ids = range(0, n);
  const fixed = new Set<number>();
  const view = (ptr: Ptr, tones: Tones = {}) => [draw(ids, vals, next, ptr, { ...tone([...fixed], 'done'), ...tones })];
  const go = (head: Link): Link => {
    const block = walk(next, head).slice(0, k);
    if (block.length < k) {
      r.add('return head;', head === null ? 'No nodes are left.' : `Only ${block.length} node${block.length === 1 ? '' : 's'} left, fewer than k = ${k}: they stay as they are.`, view({ head }, tone(block, 'mark')));
      return head;
    }
    const nh = next[block[k - 1]];
    r.add('nextHead = nextHead->next;', `The block ${csv(block.map((i) => vals[i]))} has k nodes. The next block starts at ${nm(vals, nh)}, noted before the links change.`, view({ head, nextHead: nh }, tone(block, 'active')));
    let prev: Link = null;
    for (const c of block) {
      next[c] = prev;
      r.add('curr->next = prev;', `${vals[c]} now points back to ${nm(vals, prev)}.`, view({ head, curr: c, nextHead: nh }, { ...tone(block, 'active'), [c]: 'change' }));
      prev = c;
    }
    const first = block[k - 1];
    r.add('ListNode* reversedFirstHead = reverse(head, k);', `The block is reversed and starts at ${vals[first]}. The old head ${vals[head!]} is its tail. Now solve the rest.`, view({ reversedFirstHead: first, head, nextHead: nh }, tone(block, 'mark')));
    const rest = go(nh);
    next[head!] = rest;
    block.forEach((i) => fixed.add(i));
    r.add('head->next = reverseKGroup(nextHead, k);', `The rest came back starting at ${nm(vals, rest)}. Link the tail ${vals[head!]} to it.`, view({ head, reversedFirstHead: first }, { [head!]: 'change' }));
    return first;
  };
  r.add('ListNode* reverseKGroup', `Reverse ${csv(vals)} in blocks of ${k}. A shorter last block keeps its order.`, view({ head: 0 }));
  const h = go(0);
  const ans = valsOf(vals, next, h);
  r.add('return reversedFirstHead;', `The list is ${csv(ans)}.`, [chain(vals, next, h, { head: h }, tone(ids, 'done'))], { ans: csv(ans) });
  return r.frames;
};

const rotate = ({ vals, k }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const next = links(n);
  const C = (head: Link, label: string, ptr: Ptr = {}, tones: Tones = {}) => chain(vals, next, head, ptr, tones, label);
  r.add('ListNode* rotateRight', `Rotate ${csv(vals)} right by ${k}: the last k nodes move to the front.`, [C(0, 'list', { head: 0 })]);
  const finish = (at: string, why: string) => {
    r.add(at, why, [C(0, 'list', { head: 0 }, tone(range(0, n), 'done'))], { ans: csv(vals) });
    return r.frames;
  };
  if (k === 0) return finish('if (k == 0) return head;', 'k is 0: nothing moves.');
  const kk = k % n;
  r.add('k %= n;', `There are ${n} nodes, and every ${n} rotations is a full circle. k = ${k} % ${n} = ${kk}.`, [C(0, 'list', { head: 0 })], { n, k: kk });
  if (kk === 0) return finish('if (k == 0) return head;@2', 'The rotations add up to whole circles: the list does not change.');
  const reverse = (head: number, what: string) => {
    let prev: Link = null;
    let curr: Link = head;
    while (curr !== null) {
      const nx: Link = next[curr];
      next[curr] = prev;
      prev = curr;
      curr = nx;
      r.add('curr->next = prev;', `Reversing ${what}: ${vals[prev]} now points to ${nm(vals, next[prev])}.`, [C(prev, 'reversed so far', { prev }, { [prev]: 'change' }), C(curr, 'still to reverse', { curr })]);
    }
    return prev!;
  };
  const ft = n - kk - 1;
  r.add('firstTail = firstTail->next;', `Block A is the first ${n - kk} node${n - kk === 1 ? '' : 's'}, so its tail is ${vals[ft]}.`, [C(0, 'list', { head: 0, firstTail: ft }, { ...tone(range(0, ft + 1), 'mark') })]);
  const sh = ft + 1;
  next[ft] = null;
  r.add('firstTail->next = nullptr;', `Split into A = ${csv(valsOf(vals, next, 0))} and B = ${csv(valsOf(vals, next, sh))}. Reversing A, reversing B, then reversing everything gives B followed by A.`, [C(0, 'A', { head: 0 }), C(sh, 'B', { secondHead: sh })]);
  const ra = reverse(0, 'A');
  r.add('ListNode* revFirst = reverse(head);', `A reversed: ${csv(valsOf(vals, next, ra))}.`, [C(ra, 'rev A', { revFirst: ra }, tone(walk(next, ra), 'mark')), C(sh, 'B', { secondHead: sh })]);
  const rb = reverse(sh, 'B');
  r.add('ListNode* revSec = reverse(secondHead);', `B reversed: ${csv(valsOf(vals, next, rb))}.`, [C(ra, 'rev A', { revFirst: ra }), C(rb, 'rev B', { revSec: rb }, tone(walk(next, rb), 'mark'))]);
  next[0] = rb;
  r.add('head->next = revSec;', `The old head ${vals[0]} is the tail of rev A. Link it to rev B.`, [C(ra, 'rev A + rev B', { revFirst: ra, head: 0 }, { 0: 'change' })]);
  const h = reverse(ra, 'everything');
  const ans = valsOf(vals, next, h);
  r.add('return reverse(revFirst);', `Reversing the whole list gives B then A: ${csv(ans)}.`, [C(h, 'list', { head: h }, tone(range(0, n), 'done'))], { ans: csv(ans) });
  return r.frames;
};

/** "5, 7, 8; 10, 20; 19, 22" -> one array per column of the 2D list */
const columns = (s: string) => s.split(';').map((c) => c.split(/[\s,]+/).filter(Boolean).map(Number));

const flatten = ({ cols }: Args) => {
  const r = new Rec();
  const lists = columns(cols);
  const vals: number[] = [];
  const where: [number, number][] = [];
  const tops: number[] = [];
  const down: Link[] = [];
  lists.forEach((col, c) =>
    col.forEach((x, i) => {
      if (i === 0) tops.push(vals.length);
      where.push([i, c]);
      down.push(i + 1 < col.length ? vals.length + 1 : null);
      vals.push(x);
    }),
  );
  const next: Link[] = vals.map(() => null);
  tops.forEach((t, c) => (next[t] = c + 1 < tops.length ? tops[c + 1] : null));
  const depth = Math.max(...lists.map((l) => l.length));
  const placed = new Set<number>();
  const grid = (hot: Record<number, Tones[string]> = {}): View => ({
    k: 'grid',
    label: 'the input: next runs across the top, bottom runs down each column',
    rows: range(0, depth).map((i) => lists.map((l) => l[i] ?? '')),
    tones: Object.fromEntries([...vals.keys()].flatMap((id) => (hot[id] ? [[where[id].join(','), hot[id]]] : placed.has(id) ? [[where[id].join(','), 'dim']] : []))),
    colHead: lists.map((_, c) => `#${c}`),
  });
  const merge = (a: Link, b: Link, picked: number[]): Link => {
    const views = (tones: Record<number, Tones[string]> = {}) => [grid(tones), out('picked so far', picked.map((i) => vals[i])), draw(walk(down, a), vals, down, { a }, {}, 'a, by bottom'), draw(walk(down, b), vals, down, { b }, {}, 'b, by bottom')];
    if (a === null || b === null) {
      const rest = a ?? b;
      r.add(a === null ? 'if (a == nullptr) return b;' : 'if (b == nullptr) return a;', `${a === null ? 'a' : 'b'} is used up: the rest of the other list${rest === null ? '' : `, ${csv(walk(down, rest).map((i) => vals[i]))},`} follows as it is.`, views());
      return rest;
    }
    const first = vals[a] <= vals[b] ? a : b;
    r.add('if (a->data <= b->data)', `${vals[a]} <= ${vals[b]}? ${first === a ? 'Yes: a' : 'No: b'} stays first, and its bottom becomes the merge of what is left.`, views({ [a]: 'compare', [b]: 'compare' }));
    picked.push(first);
    placed.add(first);
    down[first] = first === a ? merge(down[a], b, picked) : merge(a, down[b], picked);
    return first;
  };
  const flat = (head: number): number => {
    const row = walk(next, head);
    const top = (ptr: Ptr, tones: Tones = {}) => [grid(), chain(vals, next, head, ptr, tones, 'columns in this call, by next')];
    if (next[head] === null) {
      r.add('if (!head || !head->next)', `Only the column starting at ${vals[head]} is left. A single column is already a sorted list.`, top({ head }, { [head]: 'done' }));
      return head;
    }
    let s = head;
    let f: Link = next[head];
    r.add('Node* fast = head->next;', `Split the ${row.length} columns starting ${csv(row.map((i) => vals[i]))} in half, like merge sort.`, top({ slow: s, fast: f }));
    while (f !== null && next[f] !== null) {
      s = next[s]!;
      f = next[next[f]!];
      r.add('fast = fast->next->next;', `slow moves to ${vals[s]}, fast to ${nm(vals, f)}.`, top({ slow: s, fast: f }, { [s]: 'active' }));
    }
    const second = next[s]!;
    next[s] = null;
    r.add('slow->next = nullptr;', `Cut the top row after ${vals[s]}.`, [grid(), chain(vals, next, head, { head }, {}, 'first half'), chain(vals, next, second, { secondHalf: second }, {}, 'second half')]);
    const a = flat(head);
    const b = flat(second);
    r.add('return merge(flatFirst, flatSecond);', `Merge ${csv(walk(down, a).map((i) => vals[i]))} with ${csv(walk(down, b).map((i) => vals[i]))} along bottom.`, [grid(), draw(walk(down, a), vals, down, { a }, {}, 'flatFirst'), draw(walk(down, b), vals, down, { b }, {}, 'flatSecond')]);
    placed.clear();
    const m = merge(a, b, [])!;
    r.add('a->bottom = merge(a->bottom, b);', 'The calls return in reverse, each setting the bottom of the node it kept.', [grid(), draw(walk(down, m), vals, down, { head: m }, tone(walk(down, m), 'mark'), 'merged, by bottom')]);
    return m;
  };
  r.add('Node* flatten', `${lists.length} sorted column${lists.length === 1 ? '' : 's'} hang below the top row. Merge them into one sorted list along bottom.`, [grid()]);
  const h = flat(tops[0]);
  const ans = walk(down, h).map((i) => vals[i]);
  placed.clear();
  r.add('return merge(flatFirst, flatSecond);@1', `Flattened: ${csv(ans)}.`, [draw(walk(down, h), vals, down, { head: h }, tone(walk(down, h), 'done'), 'flattened, by bottom')], { ans: csv(ans) });
  return r.frames;
};
const flattenCheck = ({ cols }: Args) => {
  const lists = columns(cols);
  if (lists.length > 5 || lists.some((l) => l.length < 1 || l.length > 4)) return 'Columns: use 1 to 5 columns of 1 to 4 numbers each, separated by semicolons.';
  if (lists.some((l) => l.some((x) => x > 99))) return 'Columns: every number must be from 0 to 99.';
  if (lists.some((l) => !sortedUp(l))) return 'Columns: each column must be sorted from top to bottom.';
  return null;
};

const copyRandom = ({ vals, rand }: Args) => {
  const r = new Rec();
  const n = vals.length;
  const idx = (x: Link) => (x === null ? 'â€“' : `#${x}`);
  const orig = rand.map((x: number) => (x < 0 ? null : x)) as Link[];
  const made: number[] = [];
  const cnext: Link[] = vals.map(() => null);
  const crand: Link[] = vals.map(() => null);
  const view = (temp: Link, hot?: number, tones: Tones = {}): View[] => [
    { k: 'grid', label: 'original nodes', rows: [vals, range(0, n).map((i) => idx(i + 1 < n ? i + 1 : null)), orig.map(idx)], rowHead: ['val', 'next', 'random'], colHead: range(0, n).map((i) => (i === temp ? `#${i} temp` : `#${i}`)), tones: temp === null ? {} : { [`0,${temp}`]: 'active' } },
    { k: 'map', label: 'mp: original -> copy', entries: made.map((i) => [`#${i} (${vals[i]})`, `copy #${i}`] as [Val, Val]), hot: hot === undefined ? undefined : `#${hot} (${vals[hot]})`, empty: 'empty' },
    made.length ? { k: 'grid', label: 'copies', rows: [made.map((i) => vals[i]), made.map((i) => idx(cnext[i])), made.map((i) => idx(crand[i]))], rowHead: ['val', 'next', 'random'], colHead: made.map((i) => `copy #${i}`), tones } : out('copies', []),
  ];
  r.add('Node* copyRandomList', n ? 'Each node has a next and a random pointer. Copy the list without sharing any node with it.' : 'The list is empty.', view(null));
  if (!n) {
    r.add('return mp[head];', 'mp has no entry for nullptr, so the copy is nullptr too.', view(null), { ans: 'empty' });
    return r.frames;
  }
  r.add('Node* temp = head;', 'Pass 1 makes every copy first, so that pass 2 always finds the node a pointer should go to.', view(0));
  for (let i = 0; i < n; i++) {
    made.push(i);
    r.add('mp[temp] = new Node(temp->val);', `Create a copy of ${vals[i]} and remember it under #${i}. Its pointers are still empty.`, view(i, i, { [`0,${i}`]: 'change' }));
  }
  r.add('temp = head;@2', 'Pass 2: point each copy at the copies of its next and random nodes.', view(0));
  for (let i = 0; i < n; i++) {
    crand[i] = orig[i];
    r.add('mp[temp]->random = mp[temp->random];', orig[i] === null ? `#${i}'s random is nullptr, and so is its copy's.` : `#${i}'s random is #${orig[i]}, so copy #${i}'s random is copy #${orig[i]}.`, view(i, i, { [`2,${i}`]: 'change' }));
    cnext[i] = i + 1 < n ? i + 1 : null;
    r.add('mp[temp]->next = mp[temp->next];', i + 1 < n ? `Copy #${i}'s next is copy #${i + 1}.` : `#${i} is the tail, so its copy's next is nullptr.`, view(i, i, { [`1,${i}`]: 'change' }));
  }
  const ans = walk(cnext, 0).map((i) => `${vals[i]}:${crand[i] === null ? -1 : crand[i]}`);
  r.add('return mp[head];', `The copy of the head starts the new list. Value and random index of each copy: ${csv(ans)}.`, view(null, undefined, Object.fromEntries(range(0, n).flatMap((i) => [0, 1, 2].map((rw) => [`${rw},${i}`, 'done'])))), { ans: csv(ans) });
  return r.frames;
};

const G = 'Linked lists';
const GD = 'Doubly linked lists';
const GH = 'Linked lists: hard';
const digits: [number, number] = [0, 9];

export default [
  { id: 'll-insert-end', title: 'Insert at the end', group: G, blurb: 'Walk to the tail, then link', file: S1 + '01-insert_at_end.cpp', fns: ['Node* insertAtEnd'], build: insertEnd, inputs: [list('1, 2, 3, 4', 0, 7), int('x', 'x', '5', -99, 99)], examples: ex(['vals', 'x'], ['Empty list', '', '7'], ['One node', '3', '8'], ['Longer list', '9, 8, 7, 6, 5, 4', '3']) },
  { id: 'll-delete-node', title: 'Delete a node without the head', group: G, blurb: 'Copy the next node over it', file: S1 + '02-delete_node_without_head.cpp', fns: ['void deleteNode'], build: deleteNode, check: ({ vals, pos }) => (pos < vals.length - 1 ? null : 'Node to delete: must not be the last node, so it has to be smaller than the list length minus 1.'), inputs: [list('4, 5, 1, 9', 2, 7), int('pos', 'Index of the node to delete', '1', 0, 5)], examples: ex(['vals', 'pos'], ['The head', '4, 5, 1, 9', '0'], ['Next to last', '4, 5, 1, 9', '2'], ['Two nodes', '1, 2', '0']) },
  { id: 'll-length', title: 'Length of a linked list', group: G, blurb: 'Count until next is nullptr', file: S1 + '03-length_of_linked_list.cpp', fns: ['int getCount'], build: length, inputs: [list('1, 2, 2, 4, 5', 0, 7)], examples: ex(['vals'], ['Empty list', ''], ['One node', '6'], ['Seven nodes', '1, 1, 1, 1, 1, 1, 1']) },
  { id: 'll-search', title: 'Search for a key', group: G, blurb: 'A linear walk', file: S1 + '04-search_key.cpp', fns: ['bool searchKey'], build: search, inputs: [list('1, 2, 3, 4', 0, 7), int('key', 'Key', '3', -99, 99)], examples: ex(['vals', 'key'], ['Not there', '1, 2, 3, 4', '9'], ['Empty list', '', '1'], ['At the head', '5, 6, 7', '5'], ['At the tail', '5, 6, 7', '7']) },
  { id: 'middle-of-list', title: 'Middle of a list', group: G, blurb: 'Slow and fast pointers', file: L + '01-middle_of_linked_list.cpp', fns: ['ListNode* middleNode'], build: middle, inputs: [list('1, 2, 3, 4, 5, 6', 1, 7)], examples: ex(['vals'], ['Odd length', '1, 2, 3, 4, 5'], ['One node', '9'], ['Two nodes', '1, 2'], ['Seven nodes', '7, 6, 5, 4, 3, 2, 1']) },
  { id: 'reverse-list', title: 'Reverse a linked list', group: G, blurb: 'Flip one arrow at a time', file: L + '02-reverse_a_linked_list.cpp', fns: ['ListNode* reverseList'], build: reverse, inputs: [list('1, 2, 3, 4, 5', 1, 7)], examples: ex(['vals'], ['One node', '4'], ['Two nodes', '1, 2'], ['Repeated values', '3, 3, 1, 3']) },
  { id: 'cycle-detection', title: 'Detect a cycle', group: G, blurb: 'The fast pointer laps the slow one', file: L + '03-detect_cycle_in_linked_list.cpp', fns: ['bool hasCycle'], build: cycle, check: loopCheck, inputs: loopInputs('3, 2, 0, 4, 7, 9', '2'), examples: loopExamples },
  { id: 'll-loop-start', title: 'Where a loop starts', group: G, blurb: "Floyd's second phase", file: L + '04-starting_point_of_loop_in_ll.cpp', fns: ['ListNode* detectCycle'], build: loopStart, check: loopCheck, inputs: loopInputs('3, 2, 0, -4', '1'), examples: loopExamples },
  { id: 'll-loop-length', title: 'Length of a loop', group: G, blurb: 'Meet, then walk one lap', file: L + '05-length_of_loop_in_ll.cpp', fns: ['int lengthOfLoop'], build: loopLength, check: loopCheck, inputs: loopInputs('1, 2, 3, 4, 5, 6', '2'), examples: loopExamples },
  { id: 'll-palindrome', title: 'Palindrome linked list', group: G, blurb: 'Reverse the second half and compare', file: L + '06-palindrome_linked_list.cpp', fns: ['ListNode* reverse', 'ListNode* middle', 'bool isPalindrome'], build: palindrome, inputs: [list('1, 2, 3, 2, 1', 1, 8)], examples: ex(['vals'], ['Even length', '1, 2, 2, 1'], ['Not a palindrome', '1, 2, 3, 1'], ['One node', '7'], ['Differs in the middle', '1, 2, 3, 4, 2, 1']) },
  { id: 'll-odd-even', title: 'Odd even linked list', group: G, blurb: 'Two chains, then join them', file: L + '07-odd_even_linked_list.cpp', fns: ['ListNode* oddEvenList'], build: oddEven, inputs: [list('1, 2, 3, 4, 5', 1, 8)], examples: ex(['vals'], ['Even length', '2, 1, 3, 5, 6, 4, 7, 8'], ['One node', '1'], ['Two nodes', '1, 2'], ['Three nodes', '1, 2, 3']) },
  { id: 'll-remove-nth', title: 'Remove the nth node from the back', group: G, blurb: 'Count, then stop one before it', file: L + '08-remove_nth_node_from_back_in_ll.cpp', fns: ['int count', 'ListNode* removeNthFromEnd'], build: removeNth, check: ({ vals, k }) => (k <= vals.length ? null : 'n: must not be larger than the list length.'), inputs: [list('1, 2, 3, 4, 5', 1, 8), int('k', 'n (counted from the back)', '2', 1, 8)], examples: ex(['vals', 'k'], ['The head', '1, 2, 3, 4, 5', '5'], ['The tail', '1, 2, 3, 4, 5', '1'], ['Only node', '1', '1'], ['Two nodes', '1, 2', '1']) },
  { id: 'll-delete-middle', title: 'Delete the middle node', group: G, blurb: 'slow finds it, prev unlinks it', file: L + '09-delete_middle_of_linked_list.cpp', fns: ['ListNode* deleteMiddle'], build: deleteMiddle, inputs: [list('1, 3, 4, 7, 1, 2, 6', 1, 8)], examples: ex(['vals'], ['Even length', '1, 2, 3, 4'], ['Two nodes', '2, 1'], ['One node', '5']) },
  { id: 'll-sort', title: 'Sort a linked list', group: G, blurb: 'Merge sort by relinking', file: L + '10-sort_linked_list.cpp', fns: ['ListNode* merge', 'ListNode* sortList'], build: sortList, inputs: [list('4, 2, 1, 3', 1, 8)], examples: ex(['vals'], ['Negative values', '-1, 5, 3, 4, 0'], ['Already sorted', '1, 2, 3, 4, 5, 6'], ['One node', '7'], ['Reversed with repeats', '5, 4, 4, 3, 1, 1, 0']) },
  { id: 'll-sort-012', title: 'Sort a list of 0s, 1s and 2s', group: G, blurb: 'Three lists, then join', file: L + '11-sort_linked_list_with_0_1_and_2.cpp', fns: ['Node* segregate'], build: sort012, inputs: [list('1, 2, 2, 1, 2, 0, 2, 2', 1, 8, 'List', 'vals', [0, 2])], examples: ex(['vals'], ['No zeros', '2, 1, 2, 1'], ['Only twos', '2, 2, 2'], ['One node', '0'], ['Already in order', '0, 0, 1, 2']) },
  { id: 'll-intersection', title: 'Intersection of two lists', group: G, blurb: 'Even out the lengths, then walk together', file: L + '12-intersection_of_2_linked_lists.cpp', fns: ['int getLength', 'ListNode* getIntersectionNode'], build: intersection, inputs: [list('4, 1', 0, 5, 'Only in A', 'a'), list('5, 6, 1', 0, 5, 'Only in B', 'b'), list('8, 4, 5', 0, 4, 'Shared tail', 'c')], examples: ex(['a', 'b', 'c'], ['No shared node', '2, 6, 4', '1, 5', ''], ['Same length', '1, 9', '3, 2', '7'], ['B is all shared', '1, 2, 3', '', '4, 5'], ['A is empty', '', '1', '']) },
  { id: 'll-add-one', title: 'Add 1 to a number', group: G, blurb: 'The last digit that is not 9 takes the carry', file: L + '13-add_one_to_number_in_linked_list.cpp', fns: ['Node* addOne'], build: addOne, check: ({ vals }) => (vals.length > 1 && vals[0] === 0 ? 'Digits: the number cannot start with 0.' : null), inputs: [list('4, 5, 6', 1, 7, 'Digits', 'vals', digits)], examples: ex(['vals'], ['All nines', '9, 9, 9'], ['Trailing nines', '1, 2, 9, 9'], ['Zero', '0'], ['No carry', '1, 2, 3']) },
  { id: 'll-add-two', title: 'Add two numbers', group: G, blurb: 'Digit by digit with a carry', file: L + '14-add_two_numbers_in_linked_list.cpp', fns: ['ListNode* addTwoNumbers'], build: addTwo, check: ({ a, b }) => ((a.length > 1 && a.at(-1) === 0) || (b.length > 1 && b.at(-1) === 0) ? 'Digits: the last digit is the most significant one and cannot be 0.' : null), inputs: [list('2, 4, 3', 1, 6, 'l1 (ones digit first)', 'a', digits), list('5, 6, 4', 1, 6, 'l2 (ones digit first)', 'b', digits)], examples: ex(['a', 'b'], ['Carry all the way', '9, 9, 9, 9, 9, 9', '9, 9, 9, 9'], ['Zeros', '0', '0'], ['l2 longer', '1', '9, 9, 1']) },
  { id: 'dll-insert', title: 'Insert into a doubly linked list', group: GD, blurb: 'Four links to set', file: D1 + '01-insert_at_position.cpp', fns: ['Node* insertAtPos'], build: dllInsert, check: ({ vals, p }) => (!vals.length || p < vals.length ? null : 'Insert after index: must be smaller than the list length.'), inputs: [list('1, 2, 3', 0, 7), int('p', 'Insert after index', '2', 0, 6), int('x', 'x', '4', -99, 99)], examples: ex(['vals', 'p', 'x'], ['In the middle', '1, 2, 4', '1', '3'], ['After the head', '5, 6', '0', '9'], ['Empty list', '', '0', '7']) },
  { id: 'dll-delete', title: 'Delete from a doubly linked list', group: GD, blurb: 'Unlink in both directions', file: D1 + '02-delete_node_in_dll.cpp', fns: ['Node* delPos'], build: dllDelete, check: ({ vals, k }) => (k <= vals.length ? null : 'Position: must not be larger than the list length.'), inputs: [list('1, 3, 4, 5', 1, 7), int('k', 'Position (from 1)', '3', 1, 7)], examples: ex(['vals', 'k'], ['The head', '1, 3, 4', '1'], ['The tail', '1, 5, 2, 9', '4'], ['Only node', '8', '1'], ['Second node', '1, 2, 3', '2']) },
  { id: 'dll-reverse', title: 'Reverse a doubly linked list', group: GD, blurb: 'Swap both links of every node', file: D1 + '03-reverse_a_dll.cpp', fns: ['Node* reverse'], build: dllReverse, inputs: [list('3, 4, 5', 0, 7)], examples: ex(['vals'], ['Empty list', ''], ['One node', '75'], ['Six nodes', '75, 12, 59, 96, 4, 8']) },
  { id: 'dll-delete-all', title: 'Delete every occurrence', group: GD, blurb: 'Head, tail and middle cases', file: D2 + '01-delete_all_occurances_in_dll.cpp', fns: ['Node* deleteAllOccurOfX'], build: dllDeleteAll, inputs: [list('2, 2, 10, 8, 4, 2, 5, 2', 0, 8), int('x', 'x', '2', -99, 99)], examples: ex(['vals', 'x'], ['Not there', '1, 2, 3', '9'], ['Every node', '7, 7, 7', '7'], ['Empty list', '', '1'], ['Only the tail', '1, 2, 3', '3']) },
  { id: 'dll-pair-sum', title: 'Pairs with a given sum', group: GD, blurb: 'Two pointers from both ends', file: D2 + '02-pair_sum_in_sorted_dll.cpp', fns: ['vector<vector<int>> givenSumPairs'], build: dllPairSum, check: ({ vals }) => (vals.every((x: number, i: number) => i === 0 || vals[i - 1] < x) ? null : 'List: must be sorted in increasing order, with no repeats.'), inputs: [list('1, 2, 4, 5, 6, 8, 9', 1, 8), int('target', 'Target sum', '7', -99, 99)], examples: ex(['vals', 'target'], ['No pair', '1, 5, 6', '6'], ['One node', '4', '8'], ['Many pairs', '1, 2, 3, 4, 5, 6, 7, 8', '9']) },
  { id: 'dll-remove-dups', title: 'Remove duplicates from a sorted list', group: GD, blurb: 'Stay put while the next one is a copy', file: D2 + '03-remove duplicates_in_sorted_dll.cpp', fns: ['Node* removeDuplicates'], build: dllDedup, check: ({ vals }) => (sortedUp(vals) ? null : 'List: must be sorted in increasing order.'), inputs: [list('1, 1, 1, 2, 3, 4', 0, 8)], examples: ex(['vals'], ['No duplicates', '1, 2, 3'], ['All the same', '5, 5, 5, 5'], ['One node', '3'], ['Copies at the end', '1, 2, 2, 4, 5, 5, 5']) },
  { id: 'll-reverse-k', title: 'Reverse nodes in k groups', group: GH, blurb: 'Reverse a block, recurse on the rest', file: H + '01-reverse_nodes_in_k_groups.cpp', fns: ['bool hasKNodes', 'ListNode* reverse', 'ListNode* reverseKGroup'], build: reverseK, inputs: [list('1, 2, 3, 4, 5', 1, 8), int('k', 'k', '2', 1, 8)], examples: ex(['vals', 'k'], ['k = 3', '1, 2, 3, 4, 5', '3'], ['k = 1', '1, 2, 3', '1'], ['k is the length', '1, 2, 3, 4', '4'], ['k too big', '1, 2', '3']) },
  { id: 'll-rotate', title: 'Rotate a list right', group: GH, blurb: 'Three reversals', file: H + '02-right_rotate_linked_list.cpp', fns: ['int count', 'ListNode* reverse', 'ListNode* rotateRight'], build: rotate, inputs: [list('1, 2, 3, 4, 5', 1, 8), int('k', 'k', '2', 0, 20)], examples: ex(['vals', 'k'], ['k bigger than n', '0, 1, 2', '4'], ['k = 0', '1, 2', '0'], ['Whole circles', '1, 2, 3', '6'], ['One node', '1', '5']) },
  { id: 'll-flatten', title: 'Flatten a linked list', group: GH, blurb: 'Merge sort over columns', file: H + '03-flatten_linked_list.cpp', fns: ['Node* merge', 'Node* flatten'], build: flatten, check: flattenCheck, inputs: [{ key: 'cols', label: 'Columns (top to bottom, ; between columns)', kind: 'text', value: '5, 7, 8, 30; 10, 20; 19, 22, 50; 28, 35, 40, 45', max: 70, pattern: /^[\d\s,;]+$/, hint: 'use numbers, commas and semicolons' }], examples: [{ label: 'One column', set: { cols: '1, 2, 3' } }, { label: 'Single nodes', set: { cols: '3; 4; 9; 12' } }, { label: 'Two columns', set: { cols: '1, 5, 9; 2, 3, 10' } }] },
  { id: 'll-copy-random', title: 'Copy a list with random pointers', group: GH, blurb: 'A map from each node to its copy', file: H + '04-copy_list_with_random_pointer.cpp', fns: ['Node* copyRandomList'], build: copyRandom, check: ({ vals, rand }) => (rand.length !== vals.length ? 'Random: give one index per node.' : rand.some((x: number) => x >= vals.length) ? 'Random: every index must be -1 or smaller than the list length.' : null), inputs: [list('7, 13, 11, 10, 1', 0, 6), list('-1, 0, 4, 2, 0', 0, 6, 'Random index of each node (-1: none)', 'rand', [-1, 5])], examples: ex(['vals', 'rand'], ['Empty list', '', ''], ['Points at itself', '1, 2', '1, 1'], ['All nullptr', '3, 3, 3', '-1, -1, -1']) },
] satisfies Viz[];
