// The stack and queue problems not covered in linear.ts or caches.ts: the designs built from other
// structures, expression conversions, and the monotonic stack problems.
import { type Args, cells, type Example, out, Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';

const S = 'Module 09-Stacks & Queues/';
const L1 = S + '01-Learning/';
const CV = S + '02-Conversions/';
const MS = S + '03-Monotonic Stack & Queue/';
const G = 'Stacks and queues';
const GC = 'Expression conversions';
const GM = 'Monotonic stacks';

const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const ints = (key: string, label: string, value: string, min = 1, max = 8, range?: [number, number]) => ({ key, label, kind: 'ints' as const, value, min, max, ...(range ? { range } : {}) });
const int = (key: string, label: string, value: string, min: number, max: number) => ({ key, label, kind: 'int' as const, value, min, max });
const csv = (a: Val[]) => a.join(', ');
const stack = (label: string, items: Val[]): View => ({ k: 'stack', label, items: [...items] });

// ---------- designs driven by a list of operations ----------

type Op = { name: string; x: number };
const parseOps = (s: string): Op[] =>
  s
    .split(',')
    .map((p) => p.trim().split(/\s+/))
    .filter((p) => p[0])
    .map(([name, x]) => ({ name, x: Number(x ?? 0) }));
/** A text input of operations; `withValue` names take a number, `bare` ones do not. */
const opsInput = (value: string, withValue: string[], bare: string[]) => {
  const one = `(${withValue.join('|')}) -?\\d{1,2}|${bare.join('|')}`;
  return { key: 'ops', label: 'Operations (separated by commas)', kind: 'text' as const, value, max: 140, pattern: new RegExp(`^\\s*(${one})(\\s*,\\s*(${one}))*\\s*$`), hint: `use ${[...withValue.map((w) => `${w} x`), ...bare].join(', ')}` };
};
const opsCheck = ({ ops }: Args) => (parseOps(ops).length <= 14 ? null : 'Operations: use at most 14.');
const said = (got: Val[]) => (got.length ? csv(got) : 'nothing returned');
const call = (o: Op, valued: boolean) => (valued ? `${o.name}(${o.x})` : `${o.name}()`);

const stackFromQueue = ({ ops }: Args) => {
  const r = new Rec();
  const q: number[] = [];
  const got: Val[] = [];
  const view = (): View[] => [{ k: 'queue', label: 'q', items: [...q], ends: ['front = top', 'back'] }, out('returned', got)];
  r.add('queue<int> q;', 'One queue holds the stack with the newest value at the front, so pop and top just read the front.', view());
  for (const o of parseOps(ops)) {
    if (o.name === 'push') {
      q.push(o.x);
      r.add('q.push(x);', `${call(o, true)}: ${o.x} joins at the back. ${q.length > 1 ? `The ${q.length - 1} older value${q.length > 2 ? 's go' : ' goes'} behind it next.` : 'It is the only value.'}`, view());
      for (let i = 0; i < q.length - 1; i++) {
        const f = q.shift()!;
        q.push(f);
        r.add('q.push(q.front());', `Move ${f} from the front to the back.`, view());
      }
      continue;
    }
    if (!q.length) {
      got.push(-1);
      r.add(o.name === 'pop' ? 'if (q.empty()) return -1;' : 'if (q.empty()) return -1;@2', `${call(o, false)}: the stack is empty: -1.`, view());
      continue;
    }
    if (o.name === 'pop') {
      const v = q.shift()!;
      got.push(v);
      r.add('return topValue;', `pop(): the front, ${v}, is the newest value. Remove it and return it.`, view());
    } else {
      got.push(q[0]);
      r.add('return q.front();', `top(): the front, ${q[0]}, is the newest value.`, view());
    }
  }
  r.add('class MyStack', `Returned: ${said(got)}.`, view(), { ans: said(got) });
  return r.frames;
};

const queueFromStacks = ({ ops }: Args) => {
  const r = new Rec();
  const s1: number[] = [];
  const s2: number[] = [];
  const got: Val[] = [];
  const view = (): View[] => [stack('s1 (top = front of the queue)', s1), stack('s2 (scratch)', s2), out('returned', got)];
  r.add('stack<int> s1;', 's1 holds the queue with the oldest value on top, so pop and peek just read the top. push does the reordering.', view());
  for (const o of parseOps(ops)) {
    if (o.name === 'push') {
      while (s1.length) {
        s2.push(s1.pop()!);
        r.add('s2.push(s1.top());', `${call(o, true)}: move ${s2.at(-1)} from s1 to s2.`, view());
      }
      s1.push(o.x);
      r.add('s1.push(x);', `${o.x} is the newest, so it goes to the bottom of the now empty s1.`, view());
      while (s2.length) {
        s1.push(s2.pop()!);
        r.add('s1.push(s2.top());', `Move ${s1.at(-1)} back on top of s1.`, view());
      }
      continue;
    }
    if (!s1.length) {
      got.push(-1);
      r.add(o.name === 'pop' ? 'if (s1.empty()) return -1;' : 'if (s1.empty()) return -1;@2', `${call(o, false)}: the queue is empty: -1.`, view());
      continue;
    }
    if (o.name === 'pop') {
      const v = s1.pop()!;
      got.push(v);
      r.add('return front;', `pop(): the top of s1, ${v}, is the oldest value. Remove it and return it.`, view());
    } else {
      got.push(s1.at(-1)!);
      r.add('return s1.top();', `peek(): the top of s1, ${s1.at(-1)}, is the oldest value.`, view());
    }
  }
  r.add('class MyQueue', `Returned: ${said(got)}.`, view(), { ans: said(got) });
  return r.frames;
};

/** A linked list drawn behind a dummy head. `skip` makes head jump over node 1 (being linked in or out). */
const dummyList = (items: Val[], ptr: Record<string, number | null> = {}, tones: Tones = {}, skip = false, label?: string): View => {
  const vals: Val[] = ['head', ...items];
  const next = vals.map((_, i) => (i + 1 < vals.length ? i + 1 : null));
  if (skip) next[0] = vals.length > 2 ? 2 : null;
  return { k: 'list', label, vals, next, ptr, tones: { 0: 'dim', ...tones } };
};

const stackFromList = ({ ops }: Args) => {
  const r = new Rec();
  const items: number[] = []; // top first
  const got: Val[] = [];
  r.add('head = new Node(0);', 'A dummy head node. head->next is the top, so push and pop only touch the front of the list.', [dummyList(items), out('returned', got)]);
  for (const o of parseOps(ops)) {
    if (o.name === 'push') {
      items.unshift(o.x);
      r.add('node->next = head->next;', `${call(o, true)}: the new node points at the old top ${items.length > 1 ? items[1] : '(nullptr)'} first, so nothing is lost.`, [dummyList(items, { node: 1 }, { 1: 'change' }, true), out('returned', got)]);
      r.add('head->next = node;', `Then head points at ${o.x}: it is the new top.`, [dummyList(items, { node: 1 }, { 1: 'done' }), out('returned', got)]);
    } else if (o.name === 'pop') {
      if (!items.length) {
        r.add('if (isEmpty()) return;', 'pop(): the stack is empty, nothing happens.', [dummyList(items), out('returned', got)]);
        continue;
      }
      r.add('head->next = topNode->next;', `pop(): head skips over the top node, ${items[0]}.`, [dummyList(items, { topNode: 1 }, { 1: 'dim' }, true), out('returned', got)]);
      items.shift();
      r.add('delete topNode;', 'Free the old top.', [dummyList(items), out('returned', got)]);
    } else {
      got.push(items.length ? items[0] : -1);
      r.add(items.length ? 'return head->next->data;' : 'if (isEmpty()) return -1;', items.length ? `peek(): head->next holds ${items[0]}.` : 'peek(): the stack is empty: -1.', [dummyList(items, {}, items.length ? { 1: 'active' } : {}), out('returned', got)]);
    }
  }
  r.add('class myStack', `peek returned: ${said(got)}.`, [dummyList(items), out('returned', got)], { ans: said(got) });
  return r.frames;
};

const queueFromList = ({ ops }: Args) => {
  const r = new Rec();
  const items: number[] = []; // front first
  const got: Val[] = [];
  const view = (ptrTail: number, tones: Tones = {}, skip = false) => [dummyList(items, { tail: ptrTail }, tones, skip), out('returned', got)];
  r.add('tail = head;', 'A dummy head node. head->next is the front, and tail is the last node, the dummy itself while the queue is empty.', view(0));
  for (const o of parseOps(ops)) {
    if (o.name === 'enqueue') {
      items.push(o.x);
      r.add('tail->next = new Node(x);', `${call(o, true)}: link a new node ${o.x} after tail.`, view(items.length - 1, { [items.length]: 'change' }));
      r.add('tail = tail->next;', `tail moves onto ${o.x}, the new last node.`, view(items.length, { [items.length]: 'done' }));
    } else if (o.name === 'dequeue') {
      if (!items.length) {
        r.add('if (isEmpty()) return;', 'dequeue(): the queue is empty, nothing happens.', view(0));
        continue;
      }
      const last = items.length === 1;
      r.add('head->next = frontNode->next;', `dequeue(): head skips over the front node, ${items[0]}.`, view(items.length, { 1: 'dim' }, true));
      items.shift();
      if (last) r.add('if (frontNode == tail) tail = head;', 'That was the only node, and tail pointed at it. tail goes back to the dummy.', view(0));
      else r.add('delete frontNode;', 'Free the old front.', view(items.length));
    } else {
      got.push(items.length ? items[0] : -1);
      r.add(items.length ? 'return head->next->data;' : 'if (isEmpty()) return -1;', items.length ? `getFront(): head->next holds ${items[0]}.` : 'getFront(): the queue is empty: -1.', view(items.length, items.length ? { 1: 'active' } : {}));
    }
  }
  r.add('class myQueue', `getFront returned: ${said(got)}.`, view(items.length), { ans: said(got) });
  return r.frames;
};

const minStack = ({ ops }: Args) => {
  const r = new Rec();
  const s1: number[] = [];
  const s2: number[] = [];
  const got: Val[] = [];
  const view = (): View[] => [stack('s1 (every value)', s1), stack('s2 (running minimums)', s2), out('returned', got)];
  r.add('stack<int> s1;', 's1 holds every value. s2 holds only the values that were a minimum when pushed, so its top is always the current minimum.', view());
  for (const o of parseOps(ops)) {
    if (o.name === 'push') {
      s1.push(o.x);
      if (!s2.length || s2.at(-1)! >= o.x) {
        s2.push(o.x);
        r.add('s2.push(value);', `${call(o, true)}: ${s2.length === 1 ? `${o.x} is the first value` : `${o.x} is not above the minimum ${s2.at(-2)}`}, so it is also pushed on s2.`, view());
      } else r.add('if (s2.empty() || s2.top() >= value)', `${call(o, true)}: ${o.x} is above the minimum ${s2.at(-1)}, so s2 does not change.`, view());
    } else if (o.name === 'pop') {
      if (!s1.length) {
        r.add('if (s1.empty()) return;', 'pop(): the stack is empty, nothing happens.', view());
        continue;
      }
      const v = s1.pop()!;
      if (v === s2.at(-1)) {
        s2.pop();
        r.add('if (s1.top() == s2.top()) s2.pop();', `pop(): ${v} leaves, and it was the current minimum. Pop it from s2 too, so the minimum falls back to ${s2.length ? s2.at(-1) : 'nothing'}.`, view());
      } else r.add('s1.pop();', `pop(): ${v} leaves. It was not the minimum, so s2 stays.`, view());
    } else if (o.name === 'top') {
      got.push(s1.length ? s1.at(-1)! : -1);
      r.add(s1.length ? 'return s1.top();' : 'if (s1.empty()) return -1;', s1.length ? `top(): ${s1.at(-1)}.` : 'top(): the stack is empty: -1.', view());
    } else {
      got.push(s2.length ? s2.at(-1)! : -1);
      r.add(s2.length ? 'return s2.top();' : 'if (s2.empty()) return -1;', s2.length ? `getMin(): the top of s2 is ${s2.at(-1)}, with no search.` : 'getMin(): the stack is empty: -1.', view());
    }
  }
  r.add('class MinStack', `Returned: ${said(got)}.`, view(), { ans: said(got) });
  return r.frames;
};

// ---------- expression conversions ----------

const OPS = '+-*/^';
const prio = (c: string) => (c === '^' ? 3 : c === '*' || c === '/' ? 2 : c === '+' || c === '-' ? 1 : 0);
const isOperand = (c: string) => /[a-z0-9]/i.test(c);
const infixCheck = ({ s }: Args) => {
  let wantOperand = true;
  let depth = 0;
  for (const c of s as string) {
    if (wantOperand) {
      if (c === '(') depth++;
      else if (isOperand(c)) wantOperand = false;
      else return `Expression: '${c}' cannot come here; expected a letter, a digit or '('.`;
    } else if (c === ')') {
      if (--depth < 0) return "Expression: a ')' has no matching '('.";
    } else if (OPS.includes(c)) wantOperand = true;
    else return `Expression: '${c}' cannot come here; expected an operator or ')'.`;
  }
  if (wantOperand) return 'Expression: it cannot end with an operator.';
  return depth ? "Expression: a '(' is never closed." : null;
};
/** A prefix (reversed scan) or postfix expression is valid when the operand stack never runs short and ends with one item. */
const fixCheck = (fromRight: boolean) => ({ s }: Args) => {
  let size = 0;
  for (const c of fromRight ? [...s].reverse() : [...s]) {
    if (isOperand(c)) size++;
    else if ((size -= 1) < 1) return 'Expression: an operator does not have two operands.';
  }
  return size === 1 ? null : 'Expression: there are operands left over without an operator.';
};

/** Infix to postfix; also used on the reversed string for prefix, with mirrored rules. */
const shunt = (r: Rec, text: string, prefix: boolean) => {
  const c = [...text];
  const stk: string[] = [];
  let res = '';
  const view = (i: number, t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < c.length ? { i } : {}, undefined, prefix ? 'rev' : 's'), stack('stk', stk), out('res', [...res])];
  const open = prefix ? ')' : '(';
  const close = prefix ? '(' : ')';
  c.forEach((ch, i) => {
    if (isOperand(ch)) {
      res += ch;
      r.add('res.push_back(c);', `'${ch}' is an operand: it goes straight to the result.`, view(i, { [i]: 'change' }));
    } else if (ch === open) {
      stk.push('(');
      r.add(prefix ? "stk.push('(');" : 'stk.push(c);', prefix ? "')' in the reversed string opens a group: push '('." : "'(' opens a group: push it.", view(i, { [i]: 'active' }));
    } else if (ch === close) {
      while (stk.length && stk.at(-1) !== '(') {
        res += stk.pop();
        r.add('res.push_back(stk.top());', `'${ch}' closes the group: pop '${res.at(-1)}' to the result.`, view(i, { [i]: 'active' }));
      }
      stk.pop();
      r.add('if (!stk.empty()) stk.pop();', "Drop the '(' that opened the group.", view(i, { [i]: 'done' }));
    } else {
      const pops = (top: string) => prio(top) > prio(ch) || (prio(top) === prio(ch) && (prefix ? ch === '^' : ch !== '^'));
      while (stk.length && pops(stk.at(-1)!)) {
        const top = stk.pop()!;
        res += top;
        const why = prio(top) > prio(ch) ? `'${top}' binds tighter than '${ch}'` : prefix ? `'^' groups from the right, so the equal '^' goes first in the reversed scan` : `'${top}' and '${ch}' are equal and group from the left`;
        r.add('res.push_back(stk.top());@2', `${why}: pop '${top}' to the result.`, view(i, { [i]: 'active' }));
      }
      stk.push(ch);
      r.add(prefix ? 'stk.push(c);' : 'stk.push(c);@2', `Push '${ch}'. ${stk.length > 1 ? `'${stk.at(-2)}' below it ${stk.at(-2) === '(' ? 'opens a group' : 'binds less tightly'}${prefix && stk.at(-2) === ch && ch !== '^' ? ' or is equal' : ''}.` : 'The stack was empty.'}`, view(i, { [i]: 'change' }));
    }
  });
  while (stk.length) {
    res += stk.pop();
    r.add('res.push_back(stk.top());@3', `The input is used up: pop '${res.at(-1)}' to the result.`, view(c.length));
  }
  return res;
};

const infixToPostfix = ({ s }: Args) => {
  const r = new Rec();
  r.add('stack<char> stk;', 'Operands go straight out. Operators wait on the stack until an operator that binds less tightly, or a closing bracket, pushes them out.', [row([...s]), stack('stk', [])]);
  const res = shunt(r, s, false);
  r.add('return res;', `Postfix: ${res}.`, [out('res', [...res])], { ans: res });
  return r.frames;
};

const infixToPrefix = ({ s }: Args) => {
  const r = new Rec();
  const rev = [...s].reverse().join('');
  r.add('string rev(s.rbegin(), s.rend());', `Reverse the expression: ${rev}. Converting the reverse with mirrored rules, then reversing the result, gives prefix.`, [row([...s], {}, {}, undefined, 's'), row([...rev], {}, {}, undefined, 'rev')]);
  const res = shunt(r, rev, true);
  const ans = [...res].reverse().join('');
  r.add('reverse(res.begin(), res.end());', `${res} reversed is the prefix form: ${ans}.`, [out('res', [...ans])]);
  r.add('return res;', `Prefix: ${ans}.`, [out('res', [...ans])], { ans });
  return r.frames;
};

/** Prefix or postfix into another form, with a stack of strings. */
const convert = (fromRight: boolean, make: (l: string, op: string, r: string) => string, at: string, popAt: string) => ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  const stk: string[] = [];
  const order = fromRight ? [...c.keys()].reverse() : [...c.keys()];
  const view = (i: number, t: Tones = {}) => [row(c, { ...Object.fromEntries(order.slice(0, order.indexOf(i)).map((k) => [k, 'dim'])), ...t }, i >= 0 && i < n ? { i } : {}), stack('stk', stk)];
  r.add('stack<string> stk;', fromRight ? 'Scan from the right. Operands are pushed; an operator takes the top two strings, and the first one popped is its left operand.' : 'Scan from the left. Operands are pushed; an operator takes the top two strings, and the first one popped is its right operand.', view(-1));
  for (const i of order) {
    const ch = c[i];
    if (isOperand(ch)) {
      stk.push(ch);
      r.add('stk.push(string(1, c));', `'${ch}' is an operand: push it.`, view(i, { [i]: 'change' }));
      continue;
    }
    const a = stk.pop()!;
    const b = stk.pop()!;
    const [left, right] = fromRight ? [a, b] : [b, a];
    stk.push(make(left, ch, right));
    r.add(at, `'${ch}' joins ${left} and ${right} into ${stk.at(-1)}.`, view(i, { [i]: 'active' }));
  }
  r.add(popAt, `One string is left: ${stk[0]}.`, view(-1), { ans: stk[0] });
  return r.frames;
};

// ---------- monotonic stacks ----------

const nextGreater2 = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const stk: number[] = [];
  const res: Val[] = Array(n).fill('');
  const view = (i: number, t: Tones = {}, rt: Tones = {}) => [row(arr, { [i % n]: 'active', ...t }, { 'i % n': i % n }, undefined, i >= n ? 'nums (first lap, i ≥ n)' : 'nums'), stack('stk', stk), { k: 'array', label: 'res', cells: cells(res), tones: rt } as View];
  r.add('for (int i = 2 * n - 1; i >= 0; --i)', 'The array is circular: walking it twice from the right lets every value see the values after it, wrapping round to the start.', view(2 * n - 1));
  for (let i = 2 * n - 1; i >= 0; i--) {
    const x = arr[i % n];
    while (stk.length && stk.at(-1)! <= x) {
      const p = stk.pop();
      r.add('while (!stk.empty() && stk.top() <= nums[i % n]) stk.pop();', `Pop ${p}: ${x} is not smaller and stands in front of it.`, view(i));
    }
    if (i < n) {
      res[i] = stk.length ? stk.at(-1)! : -1;
      r.add('res[i] = stk.empty() ? -1 : stk.top();', stk.length ? `The next greater of ${x} (index ${i}) is ${stk.at(-1)}.` : `Nothing greater follows ${x}, even after wrapping: -1.`, view(i, {}, { [i]: 'change' }));
    }
    stk.push(x);
    r.add('stk.push(nums[i % n]);', i >= n ? `First lap: push ${x} so values to its left can see it after the wrap.` : `Push ${x}.`, view(i));
  }
  r.add('return res;', `res = ${csv(res)}.`, [row(arr), { k: 'array', label: 'res', cells: cells(res), tones: span(0, n - 1, 'done') }], { ans: csv(res) });
  return r.frames;
};

const nextSmaller = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const stk: number[] = [];
  const res: Val[] = Array(n).fill('');
  const view = (i: number, rt: Tones = {}) => [row(arr, { ...span(i + 1, n - 1, 'dim'), ...(i >= 0 && i < n ? { [i]: 'active' } : {}) }, i >= 0 && i < n ? { i } : {}), stack('stk', stk), { k: 'array', label: 'res', cells: cells(res), tones: rt } as View];
  r.add('stack<int> stk;', 'Walk from the right. The stack keeps values that can still be someone\'s next smaller element.', view(n));
  for (let i = n - 1; i >= 0; i--) {
    while (stk.length && stk.at(-1)! >= arr[i]) {
      const p = stk.pop();
      r.add('while (!stk.empty() && stk.top() >= arr[i]) stk.pop();', `Pop ${p}: it is not smaller than ${arr[i]}, and ${arr[i]} hides it from everything further left.`, view(i));
    }
    res[i] = stk.length ? stk.at(-1)! : -1;
    r.add('res[i] = stk.empty() ? -1 : stk.top();', stk.length ? `The next smaller of ${arr[i]} is ${stk.at(-1)}.` : `Nothing smaller follows ${arr[i]}: -1.`, view(i, { [i]: 'change' }));
    stk.push(arr[i]);
  }
  r.add('return res;', `res = ${csv(res)}.`, [row(arr), { k: 'array', label: 'res', cells: cells(res), tones: span(0, n - 1, 'done') }], { ans: csv(res) });
  return r.frames;
};

const countGreater = ({ arr, inds }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const ans: Val[] = Array(n).fill('');
  for (let i = 0; i < n; i++) {
    const big = [...arr.keys()].filter((j) => j > i && arr[j] > arr[i]);
    ans[i] = big.length;
    r.add('ans[i] = count;', `${arr[i]} at index ${i}: ${big.length ? `${big.map((j) => arr[j]).join(', ')} to its right ${big.length === 1 ? 'is' : 'are'} greater` : 'nothing to its right is greater'}. ans[${i}] = ${big.length}.`, [row(arr, { ...Object.fromEntries(big.map((j) => [j, 'compare'])), [i]: 'active' }, { i }), { k: 'array', label: 'ans', cells: cells(ans), tones: { [i]: 'change' } }]);
  }
  const res: number[] = [];
  for (const ind of inds as number[]) {
    res.push(ans[ind] as number);
    r.add('res.push_back(ans[ind]);', `Query index ${ind}: ${ans[ind]}.`, [row(arr, { [ind]: 'active' }), { k: 'array', label: 'ans', cells: cells(ans), tones: { [ind]: 'done' } }, out('res', res)]);
  }
  r.add('return res;', `Answers: ${csv(res)}.`, [out('res', res)], { ans: csv(res) });
  return r.frames;
};

const trap = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const lm: Val[] = Array(n).fill('');
  const rm: Val[] = Array(n).fill('');
  const bars = (t: Tones = {}): View => ({ k: 'array', label: 'height', cells: cells(arr), bars: true, tones: t });
  const tables = (lt: Tones = {}, rt: Tones = {}) => [{ k: 'array', label: 'leftMax', cells: cells(lm), tones: lt } as View, { k: 'array', label: 'rightMax', cells: cells(rm), tones: rt } as View];
  let mx = arr[0];
  for (let i = 0; i < n; i++) {
    mx = Math.max(mx, arr[i]);
    lm[i] = mx;
    r.add('leftMax[i] = maxSoFar;', `The tallest bar from the left up to ${i} is ${mx}.`, [bars({ [i]: 'active' }), ...tables({ [i]: 'change' })]);
  }
  mx = arr[n - 1];
  for (let i = n - 1; i >= 0; i--) {
    mx = Math.max(mx, arr[i]);
    rm[i] = mx;
    r.add('rightMax[i] = maxSoFar;', `The tallest bar from the right down to ${i} is ${mx}.`, [bars({ [i]: 'active' }), ...tables({}, { [i]: 'change' })]);
  }
  let water = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.min(lm[i] as number, rm[i] as number) - arr[i];
    water += w;
    r.add('water += min(leftMax[i], rightMax[i]) - height[i];', `Above bar ${i}: the lower wall is ${Math.min(lm[i] as number, rm[i] as number)}, the bar is ${arr[i]}, so ${w} unit${w === 1 ? '' : 's'} of water. Total ${water}.`, [bars({ [i]: w ? 'change' : 'active' }), ...tables({ [i]: 'compare' }, { [i]: 'compare' })], { water });
  }
  r.add('return water;', `${water} units of water are trapped.`, [bars(), ...tables()], { water, ans: water });
  return r.frames;
};

/** One monotonic stack pass that records a bound for every index. */
const bounds = (r: Rec, arr: number[], fromLeft: boolean, pop: (top: number, x: number) => boolean, at: string, what: string, empty: number) => {
  const n = arr.length;
  const res: Val[] = Array(n).fill('');
  const stk: number[] = [];
  const idx = fromLeft ? [...arr.keys()] : [...arr.keys()].reverse();
  for (const i of idx) {
    while (stk.length && pop(arr[stk.at(-1)!], arr[i])) stk.pop();
    res[i] = stk.length ? stk.at(-1)! : empty;
    r.add(at, `${what} of ${arr[i]} (index ${i}): ${stk.length ? `index ${stk.at(-1)}` : `none, so ${empty}`}.`, [row(arr, { [i]: 'active', ...(stk.length ? { [stk.at(-1)!]: 'mark' } : {}) }, { i }), stack('stk (indices)', stk), { k: 'array', label: what, cells: cells(res), tones: { [i]: 'change' } }]);
    stk.push(i);
  }
  return res as number[];
};

const contributions = (r: Rec, arr: number[], prev: number[], next: number[], at: string, what: string, start: number, mod = false) => {
  let total = start;
  for (let i = 0; i < arr.length; i++) {
    const [ls, rs] = [i - prev[i], next[i] - i];
    total += arr[i] * ls * rs;
    if (mod) total %= 1_000_000_007;
    r.add(at, `${arr[i]} is the ${what} of ${ls} × ${rs} = ${ls * rs} subarrays (starts ${prev[i] + 1}..${i}, ends ${i}..${next[i] - 1}). Add ${arr[i]} × ${ls * rs}: total ${total}.`, [row(arr, { ...span(prev[i] + 1, next[i] - 1, 'mark'), [i]: 'active' }, { i }, [prev[i] + 1, next[i] - 1])], { total });
  }
  return total;
};

const sumMins = ({ arr }: Args) => {
  const r = new Rec();
  r.add('int sumSubarrayMins', 'Instead of listing subarrays, count for each value how many subarrays have it as their minimum. Monotonic stacks find how far each value stays the minimum.', [row(arr)]);
  const prev = bounds(r, arr, true, (t, x) => t > x, 'prevIndex[i] = stk.empty() ? -1 : stk.top();', 'previous smaller or equal', -1);
  const next = bounds(r, arr, false, (t, x) => t >= x, 'nextIndex[i] = stk.empty() ? n : stk.top();', 'next smaller', arr.length);
  const total = contributions(r, arr, prev, next, 'total = (total + subarrayCount % MOD * arr[i]) % MOD;', 'minimum', 0, true);
  r.add('return (int)total;', `The minimums of all subarrays add up to ${total}. Equal values are bounded on one side only, so no subarray is counted twice.`, [row(arr)], { total, ans: total });
  return r.frames;
};

const asteroids = ({ arr }: Args) => {
  const r = new Rec();
  const stk: number[] = [];
  const view = (i: number, t: Tones = {}) => [row(arr, { ...span(0, i - 1, 'dim'), ...t }, i < arr.length ? { i } : {}), out('stk (survivors, left to right)', stk)];
  r.add('vector<int> stk;', 'Positive asteroids fly right, negative ones fly left. Only a left-moving asteroid can hit the right-moving ones before it.', view(0));
  arr.forEach((curr: number, i: number) => {
    let alive = true;
    while (alive && stk.length && stk.at(-1)! > 0 && curr < 0) {
      const top = stk.at(-1)!;
      if (top < -curr) {
        stk.pop();
        r.add('stk.pop_back();', `${curr} hits ${top}. ${top} is smaller, so it explodes and ${curr} keeps going.`, view(i, { [i]: 'active' }));
      } else if (top === -curr) {
        stk.pop();
        alive = false;
        r.add('stk.pop_back();@2', `${curr} hits ${top}. They are the same size: both explode.`, view(i, { [i]: 'dim' }));
      } else {
        alive = false;
        r.add('alive = false;@2', `${curr} hits ${top}. ${curr} is smaller, so it explodes.`, view(i, { [i]: 'dim' }));
      }
    }
    if (alive) {
      stk.push(curr);
      r.add('if (alive) stk.push_back(curr);', `${curr} survives${curr < 0 && stk.length === 1 ? ': nothing to its left flies right' : curr > 0 ? ': it flies right, away from the rest' : ''}.`, view(i, { [i]: 'change' }));
    }
  });
  r.add('return stk;', stk.length ? `Survivors: ${csv(stk)}.` : 'No asteroid survives.', view(arr.length), { ans: stk.length ? csv(stk) : 'none' });
  return r.frames;
};

const ranges = ({ arr }: Args) => {
  const r = new Rec();
  r.add('long long subArrayRanges', 'The sum of (max - min) over all subarrays is the sum of all maximums minus the sum of all minimums. Each is counted value by value with monotonic stacks.', [row(arr)]);
  const ps = bounds(r, arr, true, (t, x) => t > x, 'prevIndex[i] = stk.empty() ? -1 : stk.top();', 'previous smaller or equal', -1);
  const ns = bounds(r, arr, false, (t, x) => t >= x, 'nextIndex[i] = stk.empty() ? n : stk.top();', 'next smaller', arr.length);
  const mins = contributions(r, arr, ps, ns, 'total += arr[i] * leftSpan * rightSpan;', 'minimum', 0);
  const pg = bounds(r, arr, true, (t, x) => t < x, 'prevIndex[i] = stk.empty() ? -1 : stk.top();@2', 'previous greater or equal', -1);
  const ng = bounds(r, arr, false, (t, x) => t <= x, 'nextIndex[i] = stk.empty() ? n : stk.top();@2', 'next greater', arr.length);
  const maxs = contributions(r, arr, pg, ng, 'total += arr[i] * leftSpan * rightSpan;@2', 'maximum', 0);
  r.add('return sumOfMaxs(nums) - sumOfMins(nums);', `Sum of maximums ${maxs} - sum of minimums ${mins} = ${maxs - mins}.`, [row(arr)], { ans: maxs - mins });
  return r.frames;
};

const removeK = ({ num, k }: Args) => {
  const r = new Rec();
  const c = [...(num as string)];
  let kept = '';
  let left = k as number;
  const view = (i: number, t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < c.length ? { i } : {}, undefined, 'num'), out('kept', [...kept])];
  r.add('string kept;', `Remove ${k} digit${k === 1 ? '' : 's'}. A digit followed by a smaller one should go first: removing it brings the smaller digit forward.`, view(0), { k: left });
  c.forEach((d, i) => {
    while (left > 0 && kept && kept.at(-1)! > d) {
      const gone = kept.at(-1);
      kept = kept.slice(0, -1);
      left--;
      r.add('kept.pop_back();', `${gone} is bigger than the next digit ${d}: remove it. ${left} removal${left === 1 ? '' : 's'} left.`, view(i, { [i]: 'active' }), { k: left });
    }
    kept += d;
    r.add('kept.push_back(digit);', `Keep ${d}.`, view(i, { [i]: 'change' }), { k: left });
  });
  while (left > 0 && kept) {
    kept = kept.slice(0, -1);
    left--;
    r.add('kept.pop_back();@2', `The kept digits never go down, so the largest are at the end. Remove the last one. ${left} left.`, view(c.length), { k: left });
  }
  const ans = kept.replace(/^0+/, '') || '0';
  r.add(/[1-9]/.test(kept) ? 'return kept.substr(firstNonZero);' : 'if (firstNonZero == string::npos) return "0";', ans === kept ? `The smallest number is ${ans}.` : `Drop the leading zeros: ${ans}.`, view(c.length), { k: left, ans });
  return r.frames;
};

/** Largest rectangle in a histogram, frame by frame or silently. */
const histogram = (h: number[], r?: Rec, extra: () => View[] = () => []) => {
  const n = h.length;
  const stk: number[] = [];
  let best = 0;
  let at: [number, number] = [0, -1];
  for (let i = 0; i <= n; i++) {
    const curr = i === n ? 0 : h[i];
    while (stk.length && h[stk.at(-1)!] >= curr) {
      const bar = h[stk.pop()!];
      const lb = stk.length ? stk.at(-1)! : -1;
      const w = i - lb - 1;
      const better = bar * w > best;
      if (better) {
        best = bar * w;
        at = [lb + 1, i - 1];
      }
      r?.add('bestArea = max(bestArea, barHeight * width);', `${i === n ? 'The end flushes the stack. ' : `${curr} is not taller, so it ends the rectangle of the bar it pops. `}Height ${bar} reaches from ${lb + 1} to ${i - 1}: ${bar} × ${w} = ${bar * w}.${better ? ' A new best.' : ''}`, [{ k: 'array', label: 'heights', cells: cells(h), bars: true, tones: { ...span(lb + 1, i - 1, better ? 'done' : 'mark') }, ptr: i < n ? { i } : undefined, range: [lb + 1, i - 1] }, stack('stk (indices)', stk), ...extra()], { bestArea: best });
    }
    stk.push(i);
    if (i < n) r?.add('stk.push(i);', `Push index ${i} (height ${h[i]}). Heights on the stack only go up.`, [{ k: 'array', label: 'heights', cells: cells(h), bars: true, tones: { [i]: 'active' }, ptr: { i } }, stack('stk (indices)', stk), ...extra()], { bestArea: best });
  }
  return { best, at };
};

const largestRect = ({ arr }: Args) => {
  const r = new Rec();
  r.add('stack<int> stk;', 'Every bar is the height of one candidate rectangle, which stretches until a lower bar on each side. The stack finds both ends.', [{ k: 'array', label: 'heights', cells: cells(arr), bars: true }]);
  const { best, at } = histogram(arr, r);
  r.add('return bestArea;', `The largest rectangle has area ${best}.`, [{ k: 'array', label: 'heights', cells: cells(arr), bars: true, tones: span(at[0], at[1], 'done') }], { bestArea: best, ans: best });
  return r.frames;
};

const maximalRect = ({ m }: Args) => {
  const r = new Rec();
  const rows = m as number[][];
  const h: number[] = rows[0].map(() => 0);
  let best = 0;
  const grid = (row: number, t: Tones = {}): View => ({ k: 'grid', label: 'matrix', rows, tones: { ...Object.fromEntries(rows[0].map((_, c) => [`${row},${c}`, 'active'])), ...t } });
  r.add('vector<int> heights(cols, 0);', 'Treat each row as the floor of a histogram: heights[col] counts the 1s stacked up to that row. The best rectangle sits on some row.', [grid(-1)]);
  rows.forEach((rw, i) => {
    rw.forEach((v, c) => (h[c] = v === 1 ? h[c] + 1 : 0));
    const { best: b, at } = histogram(h);
    const better = b > best;
    best = Math.max(best, b);
    const cellsOf: Tones = better ? Object.fromEntries(range2(i - b / Math.max(1, at[1] - at[0] + 1) + 1, i).flatMap((rr) => range2(at[0], at[1]).map((cc) => [`${rr},${cc}`, 'done']))) : {};
    r.add('bestArea = max(bestArea, largestRectangleArea(heights));', `Row ${i}: heights ${csv(h)}. The largest rectangle in this histogram has area ${b}.${better ? ' A new best.' : ''}`, [grid(i, cellsOf), { k: 'array', label: 'heights', cells: cells(h), bars: true, tones: span(at[0], at[1], better ? 'done' : 'mark') }], { bestArea: best });
  });
  r.add('return bestArea;@2', `The largest rectangle of 1s has area ${best}.`, [grid(-1)], { bestArea: best, ans: best });
  return r.frames;
};
const range2 = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const stockSpan = ({ arr }: Args) => {
  const r = new Rec();
  const stk: [number, number][] = [];
  const spans: number[] = [];
  const view = (d: number, t: Tones = {}) => [row(arr, { ...span(d + 1, arr.length - 1, 'dim'), ...t }, d < arr.length ? { today: d } : {}), stack('stk (price, day)', stk.map(([p, dd]) => `${p}, day ${dd}`)), out('spans', spans)];
  r.add('stack<pair<int, int>> stk;', 'The span reaches back to the last day with a higher price. The stack keeps only prices that could still be that day.', view(-1));
  (arr as number[]).forEach((p, i) => {
    const day = i + 1;
    while (stk.length && stk.at(-1)![0] <= p) {
      const [pp, dd] = stk.pop()!;
      r.add('while (!stk.empty() && stk.top().first <= price) stk.pop();', `Day ${day}, price ${p}: ${pp} (day ${dd}) is not higher, so it is inside the span. Pop it for good.`, view(i, { [i]: 'active', [dd - 1]: 'dim' }));
    }
    const s = stk.length ? day - stk.at(-1)![1] : day;
    spans.push(s);
    r.add('int span = stk.empty() ? day : day - stk.top().second;', stk.length ? `The last higher price is ${stk.at(-1)![0]} on day ${stk.at(-1)![1]}: span ${day} - ${stk.at(-1)![1]} = ${s}.` : `No earlier price is higher: the span is all ${day} days.`, view(i, { ...span(i - s + 1, i, 'mark'), [i]: 'change' }));
    stk.push([p, day]);
  });
  r.add('return span;', `Spans: ${csv(spans)}.`, view(arr.length), { ans: csv(spans) });
  return r.frames;
};

const expr = (value: string, max = 15) => ({ key: 's', label: 'Expression', kind: 'text' as const, value, max, pattern: /^[a-z0-9+\-*/^()]+$/i, hint: 'use single letters or digits, + - * / ^ and brackets' });
const fix = (value: string) => ({ key: 's', label: 'Expression', kind: 'text' as const, value, max: 15, pattern: /^[a-z0-9+\-*/^]+$/i, hint: 'use single letters or digits and + - * / ^' });

export default [
  { id: 'stack-from-queue', title: 'Stack using a queue', group: G, blurb: 'Rotate the queue after every push', file: L1 + '03-implement_stack_using_queue.cpp', fns: ['class MyStack'], build: stackFromQueue, check: opsCheck, inputs: [opsInput('push 1, push 2, push 3, top, pop, pop, push 4, top', ['push'], ['pop', 'top'])], examples: ex(['ops'], ['Pop when empty', 'pop, push 5, pop, pop'], ['One value', 'push 7, top'], ['Many pushes', 'push 1, push 2, push 3, push 4, pop']) },
  { id: 'queue-from-stacks', title: 'Queue using stacks', group: G, blurb: 'Pour, push, pour back', file: L1 + '04-implement_queue_using_stack.cpp', fns: ['class MyQueue'], build: queueFromStacks, check: opsCheck, inputs: [opsInput('push 1, push 2, push 3, peek, pop, push 4, pop', ['push'], ['pop', 'peek'])], examples: ex(['ops'], ['Pop when empty', 'pop, push 5, peek'], ['One value', 'push 7, pop'], ['Interleaved', 'push 1, pop, push 2, push 3, pop, pop']) },
  { id: 'stack-linked-list', title: 'Stack on a linked list', group: G, blurb: 'Push and pop at the head', file: L1 + '05-implement_stack_using_linked_list.cpp', fns: ['class myStack'], build: stackFromList, check: opsCheck, inputs: [opsInput('push 4, push 7, push 2, peek, pop, peek', ['push'], ['pop', 'peek'])], examples: ex(['ops'], ['Empty stack', 'peek, pop, push 3, peek'], ['Push then empty it', 'push 1, push 2, pop, pop, peek'], ['One value', 'push 9, peek']) },
  { id: 'queue-linked-list', title: 'Queue on a linked list', group: G, blurb: 'Add at the tail, remove at the head', file: L1 + '06-implement_queue_using_linked_list.cpp', fns: ['class myQueue'], build: queueFromList, check: opsCheck, inputs: [opsInput('enqueue 4, enqueue 7, enqueue 2, front, dequeue, front', ['enqueue'], ['dequeue', 'front'])], examples: ex(['ops'], ['Empty queue', 'front, dequeue, enqueue 3, front'], ['Back to empty', 'enqueue 1, dequeue, enqueue 2, front'], ['One value', 'enqueue 9, front']) },
  { id: 'min-stack', title: 'Min stack', group: G, blurb: 'A second stack of running minimums', file: L1 + '08-implement_min_stack.cpp', fns: ['class MinStack'], build: minStack, check: opsCheck, inputs: [opsInput('push 5, push 3, push 7, getMin, pop, pop, getMin, top', ['push'], ['pop', 'top', 'getMin'])], examples: ex(['ops'], ['Equal minimums', 'push 2, push 2, pop, getMin'], ['Empty stack', 'getMin, top, pop'], ['Rising values', 'push 1, push 2, push 3, getMin, pop, getMin']) },
  { id: 'infix-to-postfix', title: 'Infix to postfix', group: GC, blurb: 'Operators wait for weaker ones', file: CV + '01-infix_to_postfix.cpp', fns: ['int prio', 'string infixToPostfix'], build: infixToPostfix, check: infixCheck, inputs: [expr('a+b*(c^d-e)')], examples: ex(['s'], ['Left to right', 'a-b+c'], ['Powers group right', 'a^b^c'], ['Brackets first', '(a+b)*c'], ['One operand', 'x']) },
  { id: 'infix-to-prefix', title: 'Infix to prefix', group: GC, blurb: 'Reverse, convert, reverse', file: CV + '02-infix_to_prefix.cpp', fns: ['int prio', 'string infixToPrefix'], build: infixToPrefix, check: infixCheck, inputs: [expr('(a-b/c)*(a/k-l)')], examples: ex(['s'], ['Left to right', 'a-b+c'], ['Powers group right', 'a^b^c'], ['Precedence', 'a+b*c'], ['One operand', 'x']) },
  { id: 'prefix-to-infix', title: 'Prefix to infix', group: GC, blurb: 'Scan from the right', file: CV + '03-prefix_to_infix.cpp', fns: ['string preToInfix'], build: convert(true, (l, op, r) => `(${l}${op}${r})`, 'stk.push("(" + left + c + right + ")");', 'return stk.top();'), check: fixCheck(true), inputs: [fix('*+ab-cd')], examples: ex(['s'], ['One operator', '+ab'], ['Nested on the left', '-+abc'], ['One operand', 'x']) },
  { id: 'prefix-to-postfix', title: 'Prefix to postfix', group: GC, blurb: 'Move each operator to the back', file: CV + '04-prefix_to_postfix.cpp', fns: ['string preToPost'], build: convert(true, (l, op, r) => l + r + op, 'stk.push(left + right + c);', 'return stk.top();'), check: fixCheck(true), inputs: [fix('*-a/bc-/akl')], examples: ex(['s'], ['One operator', '+ab'], ['Nested on the left', '-+abc'], ['One operand', 'x']) },
  { id: 'postfix-to-prefix', title: 'Postfix to prefix', group: GC, blurb: 'Move each operator to the front', file: CV + '05-postfix_to_prefix.cpp', fns: ['string postToPre'], build: convert(false, (l, op, r) => op + l + r, 'stk.push(c + left + right);', 'return stk.top();'), check: fixCheck(false), inputs: [fix('ab+cd-*')], examples: ex(['s'], ['One operator', 'ab+'], ['Nested on the right', 'abc+-'], ['One operand', 'x']) },
  { id: 'postfix-to-infix', title: 'Postfix to infix', group: GC, blurb: 'Scan from the left', file: CV + '06-postfix_to_infix.cpp', fns: ['string postToInfix'], build: convert(false, (l, op, r) => `(${l}${op}${r})`, 'stk.push("(" + left + c + right + ")");', 'return stk.top();'), check: fixCheck(false), inputs: [fix('ab*c+')], examples: ex(['s'], ['One operator', 'ab+'], ['Nested on the right', 'abc+-'], ['One operand', 'x']) },
  { id: 'next-greater-ii', title: 'Next greater element II', group: GM, blurb: 'Walk the circle twice', file: MS + '02-next_greater_elements_II.cpp', fns: ['vector<int> nextGreaterElements'], build: nextGreater2, inputs: [ints('arr', 'nums', '1, 2, 1', 1, 7)], examples: ex(['arr'], ['Wraps round', '5, 4, 3, 2, 1'], ['All equal', '3, 3, 3'], ['One value', '4'], ['Mixed', '1, 2, 3, 4, 3']) },
  { id: 'next-smaller', title: 'Next smaller element', group: GM, blurb: 'Pop what is not smaller', file: MS + '03-next_smaller_element.cpp', fns: ['vector<int> nextSmallerEle'], build: nextSmaller, inputs: [ints('arr', 'arr', '4, 8, 5, 2, 25', 1, 8)], examples: ex(['arr'], ['Increasing', '1, 2, 3, 4'], ['Decreasing', '9, 7, 5'], ['Repeats', '3, 3, 1, 3']) },
  { id: 'count-greater-right', title: 'Count greater on the right', group: GM, blurb: 'Count once, answer by lookup', file: MS + '04-count_greater_on_right_queries.cpp', fns: ['vector<int> countGreater'], build: countGreater, check: ({ arr, inds }) => (inds.every((i: number) => i < arr.length) ? null : 'Query indices: each must be smaller than the array length.'), inputs: [ints('arr', 'arr', '3, 4, 2, 7, 5, 8, 10, 6'), ints('inds', 'Query indices', '0, 5', 1, 8, [0, 7])], examples: ex(['arr', 'inds'], ['Decreasing', '9, 7, 5, 3', '0, 3'], ['Increasing', '1, 2, 3, 4', '0, 1, 2'], ['Repeats', '2, 2, 3', '0']) },
  { id: 'trapping-rain-water', title: 'Trapping rain water', group: GM, blurb: 'Water level = the lower of the two walls', file: MS + '05-trapping_rain_water.cpp', fns: ['int trap'], build: trap, inputs: [ints('arr', 'Heights', '0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1', 1, 12, [0, 9])], examples: ex(['arr'], ['A valley', '4, 2, 0, 3, 2, 5'], ['No walls', '1, 2, 3, 4'], ['One bar', '5'], ['Flat', '2, 2, 2']) },
  { id: 'sum-subarray-mins', title: 'Sum of subarray minimums', group: GM, blurb: 'How many subarrays each value is the minimum of', file: MS + '06-sum_of_subarray_minimums.cpp', fns: ['vector<int> prevSmallerOrEqual', 'vector<int> nextSmaller', 'int sumSubarrayMins'], build: sumMins, inputs: [ints('arr', 'arr', '3, 1, 2, 4', 1, 7, [1, 99])], examples: ex(['arr'], ['Repeats', '2, 2, 2'], ['Increasing', '1, 2, 3'], ['One value', '7'], ['Valley', '11, 81, 94, 43, 3']) },
  { id: 'asteroid-collision', title: 'Asteroid collision', group: GM, blurb: 'Only left-movers crash into right-movers', file: MS + '07-asteroid_collision.cpp', fns: ['vector<int> asteroidCollision'], build: asteroids, check: ({ arr }) => (arr.includes(0) ? 'Asteroids: none can be 0.' : null), inputs: [ints('arr', 'Asteroids', '5, 10, -5, 8, -8, -12', 1, 8)], examples: ex(['arr'], ['Same size', '8, -8'], ['Moving apart', '-2, -1, 1, 2'], ['A big one clears all', '1, 2, 3, -10'], ['Small one dies', '10, 2, -5']) },
  { id: 'sum-subarray-ranges', title: 'Sum of subarray ranges', group: GM, blurb: 'Sum of maximums minus sum of minimums', file: MS + '08-sum_of_subarray_ranges.cpp', fns: ['vector<int> prevSmallerOrEqual', 'vector<int> nextSmaller', 'vector<int> prevGreaterOrEqual', 'vector<int> nextGreater', 'long long sumOfMins', 'long long sumOfMaxs', 'long long subArrayRanges'], build: ranges, inputs: [ints('arr', 'nums', '1, 3, 3', 1, 6)], examples: ex(['arr'], ['Mixed', '4, -2, -3, 4, 1'], ['One value', '5'], ['Increasing', '1, 2, 3'], ['All equal', '2, 2, 2']) },
  { id: 'remove-k-digits', title: 'Remove k digits', group: GM, blurb: 'Drop a digit before a smaller one', file: MS + '09-remove_k_digits.cpp', fns: ['string removeKdigits'], build: removeK, check: ({ num, k }) => (k <= num.length ? null : 'k: must not be larger than the number of digits.'), inputs: [{ key: 'num', label: 'num', kind: 'text', value: '1432219', max: 12, pattern: /^\d+$/, hint: 'use digits only' }, int('k', 'k', '3', 0, 12)], examples: ex(['num', 'k'], ['Leading zeros', '10200', '1'], ['Remove everything', '10', '2'], ['Increasing digits', '12345', '2'], ['Nothing removed', '987', '0']) },
  { id: 'largest-rectangle', title: 'Largest rectangle in a histogram', group: GM, blurb: 'Each pop closes a rectangle', file: MS + '10-largest_rectangle_in_histogram.cpp', fns: ['int largestRectangleArea'], build: largestRect, inputs: [ints('arr', 'Heights', '2, 1, 5, 6, 2, 3', 1, 10, [0, 9])], examples: ex(['arr'], ['Increasing', '1, 2, 3, 4, 5'], ['All equal', '3, 3, 3'], ['One bar', '4'], ['With a zero', '2, 4, 0, 5, 5']) },
  { id: 'maximal-rectangle', title: 'Maximal rectangle', group: GM, blurb: 'A histogram on every row', file: MS + '11-maximal_rectangle.cpp', fns: ['int largestRectangleArea', 'int maximalRectangle'], build: maximalRect, inputs: [{ key: 'm', label: 'Matrix (rows separated by semicolons)', kind: 'rows', value: '1, 0, 1, 0, 0; 1, 0, 1, 1, 1; 1, 1, 1, 1, 1; 1, 0, 0, 1, 0', max: 5, cols: [1, 6], range: [0, 1] }], examples: ex(['m'], ['All zeros', '0, 0; 0, 0'], ['All ones', '1, 1, 1; 1, 1, 1'], ['One row', '1, 1, 0, 1'], ['A column', '1; 1; 1']) },
  { id: 'stock-span', title: 'Online stock span', group: GM, blurb: 'Pop the days that are not higher', file: S + '04-Hard/02-online_stock_span.cpp', fns: ['class StockSpanner'], build: stockSpan, inputs: [ints('arr', 'Prices', '100, 80, 60, 70, 60, 75, 85', 1, 10, [1, 999])], examples: ex(['arr'], ['Equal prices', '5, 5, 5'], ['Rising', '1, 2, 3, 4'], ['Falling', '9, 8, 7'], ['One day', '42']) },
] satisfies Viz[];
