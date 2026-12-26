import { type Args, cells, Rec, span, type Tones, type Val, type View, type Viz } from './core.ts';

const S = 'Module 09-Stacks & Queues/';

const stackArray = ({ vals }: Args) => {
  const r = new Rec();
  const cap = 5;
  const a: Val[] = Array(cap).fill('');
  let top = -1;
  const view = (tones: Tones = {}): View[] => [
    { k: 'stack', label: 'what the user sees', items: a.slice(0, top + 1) },
    { k: 'array', label: 'arr', cells: cells(a), tones: { ...span(top + 1, cap - 1, 'dim'), ...tones }, ptr: top >= 0 ? { top } : undefined },
  ];
  r.add('top = -1;', `An empty stack with room for ${cap} values. top is the index of the last value pushed.`, view(), { top, capacity: cap });
  for (const x of vals as number[]) {
    if (top === cap - 1) {
      r.add('if (!isFull())', `push(${x}): the array is full, so the call is ignored.`, view(), { top, capacity: cap });
      continue;
    }
    a[++top] = x;
    r.add('arr[++top] = x', `push(${x}): move top to ${top}, then write there.`, view({ [top]: 'change' }), { top, capacity: cap });
  }
  r.add('return arr[top]', `peek() reads arr[${top}] = ${a[top]} and changes nothing.`, view({ [top]: 'active' }), { top, capacity: cap });
  const popped: Val[] = [];
  while (top >= 0) {
    const old = a[top];
    popped.push(old);
    top--;
    r.add('top--;', `pop(): ${old} leaves first because it came last. The value stays in memory but top no longer covers it.`, view({ [top + 1]: 'change' }), { top, capacity: cap });
  }
  r.add('if (!isEmpty())', `top is -1, so another pop() would do nothing. The values left in the order ${popped.join(', ')}: last in, first out.`, view(), { top, capacity: cap, ans: popped.join(', ') });
  return r.frames;
};

const queueArray = ({ vals }: Args) => {
  const r = new Rec();
  const cap = 4;
  const a: Val[] = Array(cap).fill('');
  let front = 0;
  let rear = -1;
  let size = 0;
  const seen = () => Array.from({ length: size }, (_, i) => a[(front + i) % cap]);
  const view = (tones: Tones = {}): View[] => {
    const used = new Set(Array.from({ length: size }, (_, i) => (front + i) % cap));
    const dim = Object.fromEntries(a.map((_, i) => [i, 'dim']).filter(([i]) => !used.has(i as number))) as Tones;
    return [
      { k: 'queue', label: 'what the user sees', items: seen(), ends: ['front', 'rear'] },
      { k: 'array', label: 'arr (a ring)', cells: cells(a), tones: { ...dim, ...tones }, ptr: { front, ...(rear >= 0 ? { rear } : {}) } },
    ];
  };
  const vars = () => ({ front, rear, size, capacity: cap });
  const left: Val[] = [];
  const enq = (x: number) => {
    if (size === cap) return r.add('if (isFull()) return', `enqueue(${x}): all ${cap} slots are taken, so the call is ignored.`, view(), vars());
    const wrap = rear === cap - 1;
    rear = (rear + 1) % cap;
    a[rear] = x;
    size++;
    r.add('arr[rear] = x', `enqueue(${x}): ${wrap ? 'rear wraps around to slot 0, which a dequeue had freed' : `rear moves to slot ${rear}`}.`, view({ [rear]: 'change' }), vars());
  };
  const deq = () => {
    if (!size) return r.add('if (isEmpty()) return;', 'dequeue(): the queue is empty, so nothing happens.', view(), vars());
    const old = front;
    left.push(a[old]);
    front = (front + 1) % cap;
    size--;
    r.add('front = (front + 1) % capacity', `dequeue(): ${a[old]} leaves first because it came first. front moves to slot ${front}.`, view({ [old]: 'change' }), vars());
  };
  r.add('front = 0;', `An empty queue with ${cap} slots, used as a ring.`, view(), vars());
  const xs = vals as number[];
  xs.slice(0, 3).forEach(enq);
  deq();
  deq();
  xs.slice(3).forEach(enq);
  while (size) deq();
  if (!size) r.add('if (isEmpty()) return;', `dequeue(): the queue is empty, so nothing happens. The values left in the order ${left.join(', ')}: first in, first out.`, view(), { ...vars(), ans: left.join(', ') });
  return r.frames;
};

const brackets = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const st: string[] = [];
  const pair: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
  const view = (i: number, tone: 'active' | 'done' | 'change' = 'active'): View[] => [{ k: 'array', cells: cells(c), tones: { ...span(0, i - 1, 'dim'), ...(i < c.length ? { [i]: tone } : {}) } }, { k: 'stack', label: 'stk', items: [...st] }];
  r.add('stack<char> stk', 'The most recently opened bracket must be the first to close. That is what a stack gives.', view(0));
  for (let i = 0; i < c.length; i++) {
    const x = c[i];
    if (!pair[x]) {
      st.push(x);
      r.add('stk.push(c)', `'${x}' opens. Push it and wait for its partner.`, view(i));
      continue;
    }
    if (!st.length) {
      r.add('if (stk.empty()) return false', `'${x}' closes, but nothing is open: false.`, view(i, 'change'), { ans: false });
      return r.frames;
    }
    const top = st.at(-1)!;
    if (top !== pair[x]) {
      r.add('return false;  // wrong type', `'${x}' closes, but '${top}' is the bracket on top. They do not match: false.`, view(i, 'change'), { ans: false });
      return r.frames;
    }
    st.pop();
    r.add('stk.pop()', `'${x}' closes the '${top}' on top. Pop it.`, view(i, 'done'));
  }
  r.add('return stk.empty()', st.length ? `${st.length} bracket${st.length > 1 ? 's were' : ' was'} never closed: false.` : 'The stack is empty, so every bracket found its partner: true.', view(c.length), { ans: !st.length });
  return r.frames;
};

const nextGreater = ({ arr }: Args) => {
  const r = new Rec();
  const st: number[] = [];
  const ans: Val[] = Array(arr.length).fill('');
  const view = (i: number, tones: Tones = {}, at: Tones = {}): View[] => [
    { k: 'array', label: 'arr2', cells: cells(arr), tones: { ...span(i + 1, arr.length - 1, 'dim'), [i]: 'active', ...tones }, ptr: i >= 0 ? { i } : undefined },
    { k: 'stack', label: 'stk', items: [...st] },
    { k: 'array', label: 'nextGreater', cells: cells(ans), tones: at, index: false },
  ];
  r.add('stack<int> stk', 'Walk from right to left. The stack keeps only values that can still be an answer.', view(-1));
  for (let i = arr.length - 1; i >= 0; i--) {
    const x = arr[i];
    while (st.length && st.at(-1)! <= x) {
      const p = st.pop();
      r.add('while (!stk.empty() && stk.top() <= arr2[i])', `Pop ${p}: ${x} is at least as large and stands in front of it, so ${p} can never be an answer again.`, view(i));
    }
    ans[i] = st.length ? st.at(-1)! : -1;
    r.add('nextGreater[arr2[i]] =', st.length ? `The top, ${st.at(-1)}, is the first greater value to the right of ${x}.` : `The stack is empty: nothing to the right of ${x} is greater, so -1.`, view(i, {}, { [i]: 'change' }));
    st.push(x);
    r.add('stk.push(arr2[i])', `Push ${x}. It may be the answer for values further left.`, view(i));
  }
  r.add('for (int x : arr1)', 'Every value has its next greater element. Queries are now simple lookups.', [{ k: 'array', label: 'arr2', cells: cells(arr) }, { k: 'array', label: 'nextGreater', cells: cells(ans), tones: span(0, arr.length - 1, 'done'), index: false }], { ans: ans.join(', ') });
  return r.frames;
};

const windowMax = ({ arr, k }: Args) => {
  const r = new Rec();
  const dq: number[] = [];
  const out: number[] = [];
  const view = (i: number, tones: Tones = {}): View[] => [
    { k: 'array', label: 'nums', cells: cells(arr), tones: { ...Object.fromEntries(dq.map((d) => [d, 'mark'])), ...(i >= 0 ? { [i]: 'active' } : {}), ...tones }, ptr: i >= 0 ? { i } : undefined, range: i >= 0 ? [Math.max(0, i - k + 1), i] : undefined },
    { k: 'queue', label: 'windowIndices (index : value)', items: dq.map((d) => `${d} : ${arr[d]}`), ends: ['front = max', 'back'] },
    { k: 'array', label: 'windowMaxes', cells: cells(out), index: false, empty: 'no full window yet' },
  ];
  r.add('deque<int> windowIndices', 'The deque holds indices whose values decrease from front to back, so the front is always the maximum.', view(-1), { k });
  for (let i = 0; i < arr.length; i++) {
    if (dq.length && dq[0] === i - k) {
      const d = dq.shift()!;
      r.add('windowIndices.pop_front()', `Index ${d} has left the window. Remove it from the front.`, view(i, { [d]: 'dim' }), { i, k });
    }
    while (dq.length && arr[dq.at(-1)!] < arr[i]) {
      const d = dq.pop()!;
      r.add('windowIndices.pop_back()', `${arr[d]} < ${arr[i]}, and ${arr[i]} stays longer. ${arr[d]} can never be a maximum again.`, view(i, { [d]: 'compare' }), { i, k });
    }
    dq.push(i);
    r.add('windowIndices.push_back(i)', `Add index ${i} at the back.`, view(i), { i, k });
    if (i >= k - 1) {
      out.push(arr[dq[0]]);
      r.add('windowMaxes.push_back', `The window ${i - k + 1}..${i} is full. Its maximum is at the front: ${arr[dq[0]]}.`, view(i, { [dq[0]]: 'done' }), { i, k });
    }
  }
  r.add('return windowMaxes', `Every index entered and left the deque at most once: O(n) in total.`, [{ k: 'array', label: 'windowMaxes', cells: cells(out), tones: span(0, out.length - 1, 'done'), index: false }], { ans: out.join(', ') });
  return r.frames;
};

const setBits = ({ n }: Args) => {
  const r = new Rec();
  let x = n as number;
  let count = 0;
  const w = Math.max(4, x.toString(2).length);
  const bits = (v: number) => [...v.toString(2).padStart(w, '0')];
  const idx = Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i));
  const line = (label: string, v: number, tones: Tones = {}): View => ({ k: 'array', label, cells: cells(bits(v)), index: idx, tones });
  const ones = (v: number, tone: 'done' | 'mark') => Object.fromEntries(bits(v).map((b, i) => [i, b === '1' ? tone : undefined]).filter((e) => e[1])) as Tones;
  r.add('int count = 0', `${x} in binary. Count the ones without looking at every bit.`, [line('n', x, ones(x, 'mark'))], { n: x, count });
  while (x) {
    const low = w - 1 - Math.log2(x & -x);
    const nx = x & (x - 1);
    r.add('n = n & (n - 1)', `Subtracting 1 flips the lowest set bit and everything below it. The AND therefore clears exactly that one bit: ${x} becomes ${nx}.`, [line('n', x, { ...ones(x, 'mark'), [low]: 'active' }), line('n - 1', x - 1, span(low, w - 1, 'compare')), line('n & (n - 1)', nx, { ...ones(nx, 'mark'), [low]: 'change' })], { n: x, count });
    x = nx;
    count++;
    r.add('count++', `One set bit removed, count = ${count}.`, [line('n', x, ones(x, 'mark'))], { n: x, count });
  }
  r.add('return count', `n is 0. The loop ran once per set bit: ${count}.`, [line('n', x)], { n: x, count });
  return r.frames;
};

export default [
  { id: 'array-stack', title: 'Stack on an array', group: 'Stacks and queues', blurb: 'Last in, first out', file: S + '01-Learning/01-implement_stack_using_array.cpp', fns: ['class myStack'], build: stackArray, inputs: [{ key: 'vals', label: 'Values to push', kind: 'ints', value: '7, 3, 9, 4', min: 1, max: 7 }], examples: [['One value', '5'], ['Full array', '1, 2, 3, 4, 5'], ['More than fit', '1, 2, 3, 4, 5, 6, 7']].map(([label, vals]) => ({ label, set: { vals } })) },
  { id: 'circular-queue', title: 'Circular queue', group: 'Stacks and queues', blurb: 'First in, first out, on a ring', file: S + '01-Learning/02-implement_queue_using_array.cpp', fns: ['class myQueue'], build: queueArray, inputs: [{ key: 'vals', label: 'Values to enqueue', kind: 'ints', value: '5, 8, 2, 6, 1, 9', min: 1, max: 8 }], examples: [['Three values', '1, 2, 3'], ['Wraps and fills', '1, 2, 3, 4, 5, 6'], ['More than fit', '1, 2, 3, 4, 5, 6, 7, 8']].map(([label, vals]) => ({ label, set: { vals } })) },
  { id: 'balanced-brackets', title: 'Balanced brackets', group: 'Stacks and queues', blurb: 'Match each close with the latest open', file: S + '01-Learning/07-balanced_parenthesis.cpp', fns: ['bool isValid'], build: brackets, inputs: [{ key: 's', label: 'Brackets', kind: 'text', value: '{[()]}[]', max: 14, pattern: /^[()[\]{}]+$/, hint: 'only ( ) [ ] { } are allowed' }], examples: [['Wrong order', '([)]'], ['Close first', ')('], ['Left open', '(()'], ['Side by side', '()[]{}']].map(([label, s]) => ({ label, set: { s } })) },
  { id: 'next-greater', title: 'Monotonic stack', group: 'Stacks and queues', blurb: 'Next greater element in one pass', file: S + '03-Monotonic Stack & Queue/01-next_greater_element.cpp', fns: ['vector<int> nextGreaterElement'], build: nextGreater, inputs: [{ key: 'arr', label: 'arr2', kind: 'ints', value: '4, 1, 3, 2, 6, 5', min: 1, max: 10 }], examples: [['Decreasing', '9, 7, 5, 3'], ['Increasing', '1, 2, 3, 4'], ['One value', '8'], ['Repeats', '2, 2, 1, 2']].map(([label, arr]) => ({ label, set: { arr } })) },
  { id: 'window-max', title: 'Monotonic deque', group: 'Stacks and queues', blurb: 'Maximum of every window', file: S + '04-Hard/01-sliding_window_maximum.cpp', fns: ['vector<int> maxSlidingWindow'], build: windowMax, check: ({ arr, k }) => (k <= arr.length ? null : 'Window size: must not be larger than the array.'), inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '1, 3, -1, -3, 5, 3, 6, 7', min: 1, max: 12 }, { key: 'k', label: 'Window size', kind: 'int', value: '3', min: 1, max: 12 }], examples: [['Window of 1', '4, 2, 7', '1'], ['Whole array', '4, 2, 7, 1', '4'], ['Decreasing', '9, 8, 7, 6, 5', '2'], ['Increasing', '1, 2, 3, 4, 5', '3']].map(([label, arr, k]) => ({ label, set: { arr, k } })) },
  { id: 'set-bits', title: 'Count set bits', group: 'Bits and numbers', blurb: 'Clear the lowest one, again and again', file: 'Module 08-Bit Manipulation/01-Easy/04-count_set_bits.cpp', fns: ['int countSetBits'], build: setBits, inputs: [{ key: 'n', label: 'n', kind: 'int', value: '44', min: 0, max: 1023 }], examples: [['Zero', '0'], ['One set bit', '64'], ['All ones', '31'], ['Alternating bits', '170'], ['Bits far apart', '513'], ['Most rounds', '1023']].map(([label, n]) => ({ label, set: { n } })) },
] satisfies Viz[];
