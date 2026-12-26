// Arrays module: the easy and medium problems on one-dimensional arrays.
import { type Args, cells, type Example, type Input, out, plural, Rec, row, span, type Tones, type Val, type View, type Viz, where } from './core.ts';
import { xorFold, xorCheck } from './bits.ts';

const E = 'Module 03-Arrays/01-Easy/';
const M = 'Module 03-Arrays/02-Medium/';
const inf = (n: number): Val => (n === -Infinity ? 'INT_MIN' : n === Infinity ? 'INT_MAX' : n);
const map = (label: string, mp: Map<number, number>, hot?: number): View => ({ k: 'map', label, entries: [...mp], hot, empty: 'empty' });
export const ints = (value: string, over: Partial<Input> = {}): Input => ({ key: 'arr', label: 'Array', kind: 'ints', value, min: 1, max: 12, ...over });
/** Examples that only change the array. */
export const eg = (...list: [string, string][]): Example[] => list.map(([label, arr]) => ({ label, set: { arr } }));
/** Examples that change the array and one more input. */
export const ek3 = (key: string, ...list: [string, string, string][]): Example[] => list.map(([label, arr, x]) => ({ label, set: { arr, [key]: x } }));
export const sorted = (a: number[]) => a.every((v, i) => !i || a[i - 1] <= v);

const isRotatedSorted = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let point = -1;
  r.add('int point = -1', 'A sorted array that was rotated drops in value at one place at most. Look for that drop.', [row(arr)], { point });
  for (let i = 0; i < n - 1; i++) {
    const drop = arr[i] > arr[i + 1];
    r.add('if (arr[i] > arr[i + 1])', drop ? `${arr[i]} > ${arr[i + 1]}: the values drop here.` : `${arr[i]} ≤ ${arr[i + 1]}: still in order.`, [row(arr, { ...span(0, i - 1, 'mark'), [i]: 'active', [i + 1]: 'compare' }, { i })], { i, point });
    if (drop) {
      point = i;
      r.add('point = i', `Remember index ${i} as the end of the first run.`, [row(arr, span(0, i, 'mark'), { point })], { i, point });
      break;
    }
  }
  if (point === -1) {
    r.add('if (point == -1) return true', 'There is no drop at all. The array is already sorted, which counts as rotated by 0: true.', [row(arr, span(0, n - 1, 'done'))], { point, ans: true });
    return r.frames;
  }
  for (let i = point + 1; i < n - 1; i++) {
    const drop = arr[i] > arr[i + 1];
    r.add('if (arr[i] > arr[i + 1])@2', drop ? `${arr[i]} > ${arr[i + 1]}: a second drop.` : `${arr[i]} ≤ ${arr[i + 1]}: the second run is still in order.`, [row(arr, { ...span(0, point, 'mark'), ...span(point + 1, i - 1, 'done'), [i]: 'active', [i + 1]: 'compare' }, { point, i })], { i, point });
    if (drop) {
      r.add('return false', 'One rotation can only cause one drop, so the answer is false.', [row(arr, { [point]: 'change', [i]: 'change' })], { i, point, ans: false });
      return r.frames;
    }
  }
  for (let i = 0; i <= point; i++) {
    const bad = arr[n - 1] > arr[i];
    r.add('if (arr[arr.size() - 1] > arr[i])', `The last value, ${arr[n - 1]}, must not be larger than anything in the first run. ${arr[i]} ${bad ? 'breaks that rule' : 'is fine'}.`, [row(arr, { ...span(0, i - 1, 'done'), ...span(point + 1, n - 2, 'done'), [i]: 'active', [n - 1]: 'compare' }, { i, point })], { i, point });
    if (bad) {
      r.add('return false;@2', `Moving the second run to the front would put ${arr[n - 1]} before ${arr[i]}. That is not sorted: false.`, [row(arr, { [i]: 'change', [n - 1]: 'change' })], { i, point, ans: false });
      return r.frames;
    }
  }
  r.add('return true;@2', `Put the second run in front of the first and the array is sorted: true.`, [row(arr, span(0, n - 1, 'done')), row([...arr.slice(point + 1), ...arr.slice(0, point + 1)], {}, {}, undefined, 'before the rotation')], { point, ans: true });
  return r.frames;
};

const rotateLeft = ({ arr, k: raw }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const a = cells(arr);
  const k = raw % n;
  const view = (tones: Tones = {}, range?: [number, number]): View => ({ k: 'array', cells: [...a], tones, range: range && range[0] <= range[1] ? range : undefined });
  r.add('k %= n', raw >= n ? `Rotating by ${n} changes nothing, so ${raw} is the same as ${raw} % ${n} = ${k}.` : `Rotate left by ${k}: the first ${plural(k, 'value')} must end up at the back.`, [view(span(0, k - 1, 'mark'))], { n, k });
  const reverse = (at: string, name: string, from: number, to: number) => {
    r.add(at, to > from ? `Reverse ${name}, indices ${from}..${to}.` : `${name[0].toUpperCase() + name.slice(1)} has ${to < from ? 'no values' : 'one value'}, so there is nothing to reverse.`, [view({}, [from, to])], { n, k });
    for (let i = from, j = to; i < j; i++, j--) {
      [a[i], a[j]] = [a[j], a[i]];
      r.add(at, `Swap indices ${i} and ${j}.`, [view({ ...span(from, i - 1, 'mark'), ...span(j + 1, to, 'mark'), [i]: 'change', [j]: 'change' }, [from, to])], { n, k, i, j });
    }
  };
  reverse('reverse(nums.begin(), nums.begin() + k)', 'the first part', 0, k - 1);
  reverse('reverse(nums.begin() + k, nums.end())', 'the second part', k, n - 1);
  reverse('reverse(nums.begin(), nums.end())', 'the whole array', 0, n - 1);
  r.add('reverse(nums.begin(), nums.end())', 'Each part was reversed twice, so it reads forwards again, and the two parts have changed places.', [view(span(0, n - 1, 'done'))], { n, k, ans: a.map((c) => c.v).join(', ') });
  return r.frames;
};

const secondLargest = ({ arr }: Args) => {
  const r = new Rec();
  let mx = -Infinity;
  let sec = -Infinity;
  let mi = -1;
  let si = -1;
  const view = (i: number, tone: 'active' | 'change' = 'active') => row(arr, { ...(si >= 0 ? { [si]: 'mark' } : {}), ...(mi >= 0 ? { [mi]: 'done' } : {}), ...(i >= 0 ? { [i]: tone } : {}) }, { mx: mi, sec: si, i });
  const vars = (i?: number) => ({ ...(i === undefined ? {} : { i }), mx: inf(mx), sec: inf(sec) });
  r.add('int mx = INT_MIN', 'Keep the two best values while walking through once. Both start below every possible value.', [row(arr)], vars());
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    if (x > mx) {
      const old = mx;
      sec = mx;
      mx = x;
      si = mi;
      mi = i;
      r.add('sec = mx;', old === -Infinity ? `${x} is the first value, so it is the largest so far.` : `${x} beats the largest, ${old}. The old largest becomes second and ${x} takes first place.`, [view(i, 'change')], vars(i));
    } else if (x > sec && x !== mx) {
      sec = x;
      si = i;
      r.add('sec = arr[i];', `${x} is below ${mx} but above the old second, so it becomes the second largest.`, [view(i, 'change')], vars(i));
    } else r.add('else if (arr[i] > sec', x === mx ? `${x} equals the largest. A duplicate cannot be second.` : `${x} is not above ${sec}. Nothing changes.`, [view(i)], vars(i));
  }
  if (sec === -Infinity) r.add('if (sec == INT_MIN) return -1', 'sec was never set: all values are equal, so there is no second largest. Return -1.', [view(-1)], { ...vars(), ans: -1 });
  else r.add('return sec;', `The second largest value is ${sec}.`, [view(-1)], { ...vars(), ans: sec });
  return r.frames;
};

const findUnion = ({ a, b }: Args) => {
  const r = new Rec();
  const [n, m] = [a.length, b.length];
  const res: number[] = [];
  let i = 0;
  let j = 0;
  const view = (ta: Tones = {}, tb: Tones = {}): View[] => [row(a, { ...span(0, i - 1, 'dim'), ...ta }, { i }, undefined, 'a'), row(b, { ...span(0, j - 1, 'dim'), ...tb }, { j }, undefined, 'b'), out('res', res, res.length && (Object.values(ta).includes('change') || Object.values(tb).includes('change')) ? { [res.length - 1]: 'change' } : {})];
  r.add('int i = 0, j = 0', 'Both arrays are sorted. Walk them side by side and always take the smaller front value.', view(), { i, j });
  while (i < n && j < m) {
    while (i > 0 && i < n && a[i] === a[i - 1]) {
      i++;
      r.add('while (i > 0 && i < n', `a[${i - 1}] repeats the value before it. Skip it.`, view(), { i, j });
    }
    while (j > 0 && j < m && b[j] === b[j - 1]) {
      j++;
      r.add('while (j > 0 && j < m', `b[${j - 1}] repeats the value before it. Skip it.`, view(), { i, j });
    }
    if (i >= n || j >= m) {
      r.add('if (i >= n || j >= m) break', 'Skipping used up one of the arrays.', view(), { i, j });
      break;
    }
    const [x, y] = [a[i], b[j]];
    res.push(Math.min(x, y));
    if (x < y) r.add('res.push_back(a[i++])', `${x} < ${y}: take ${x} from a.`, view({ [i]: 'change' }, { [j]: 'compare' }), { i, j });
    else if (y < x) r.add('res.push_back(b[j++])', `${y} < ${x}: take ${y} from b.`, view({ [i]: 'compare' }, { [j]: 'change' }), { i, j });
    else r.add('res.push_back(a[i]);', `Both fronts are ${x}. Take it once and move both pointers.`, view({ [i]: 'change' }, { [j]: 'change' }), { i, j });
    if (x <= y) i++;
    if (y <= x) j++;
  }
  for (; i < n; i++) {
    const fresh = i === 0 || a[i] !== a[i - 1];
    if (fresh) res.push(a[i]);
    r.add('if (i == 0 || a[i] != a[i - 1])', fresh ? `b is used up. Copy ${a[i]} from a.` : `${a[i]} was taken already. Skip it.`, view({ [i]: fresh ? 'change' : 'active' }), { i, j });
  }
  for (; j < m; j++) {
    const fresh = j === 0 || b[j] !== b[j - 1];
    if (fresh) res.push(b[j]);
    r.add('if (j == 0 || b[j] != b[j - 1])', fresh ? `a is used up. Copy ${b[j]} from b.` : `${b[j]} was taken already. Skip it.`, view({}, { [j]: fresh ? 'change' : 'active' }), { i, j });
  }
  r.add('return res', `The union has ${plural(res.length, 'distinct value')}, in sorted order.`, view(), { i, j, ans: res.join(', ') });
  return r.frames;
};

const missingNumber = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let sum = (n * (n + 1)) / 2;
  const all = Array.from({ length: n + 1 }, (_, i) => i);
  const view = (i: number): View[] => [row(arr, { ...span(0, i - 1, 'dim'), ...(i >= 0 && i < n ? { [i]: 'active' } : {}) }, { i }), { ...row(all, where(all, (x) => arr.slice(0, i + 1).includes(x), 'dim'), {}, undefined, `0 to ${n}, still unaccounted for`), index: false } as View];
  r.add('int sum = n * (n + 1) / 2', `If nothing were missing, 0 to ${n} would add up to ${n} × ${n + 1} / 2 = ${sum}.`, view(-1), { n, sum });
  arr.forEach((x: number, i: number) => {
    sum -= x;
    r.add('sum -= i', `Take away ${x}. What is left is ${sum}.`, view(i), { n, i: x, sum });
  });
  r.add('return sum', `Every value that is present cancelled out. The ${sum} that remains is the missing number.`, [row(arr, span(0, n - 1, 'dim')), { ...row(all, { ...span(0, n, 'dim'), [sum]: 'done' }, {}, undefined, `0 to ${n}`), index: false } as View], { n, sum, ans: sum });
  return r.frames;
};

const consecutiveOnes = ({ arr }: Args) => {
  const r = new Rec();
  let curr = 0;
  let mx = 0;
  let best: [number, number] = [0, -1];
  const view = (i: number): View => row(arr, { ...span(best[0], best[1], 'done'), [i]: 'active' }, { i }, [i - curr + 1, i]);
  r.add('int curr = 0, mx = 0', 'curr counts the ones in the current run. mx remembers the longest run.', [row(arr)], { curr, mx });
  arr.forEach((x: number, i: number) => {
    if (x === 1) {
      curr++;
      r.add('curr++', `Another 1. The current run has length ${curr}.`, [view(i)], { num: x, curr, mx });
      if (curr > mx) best = [i - curr + 1, i];
      r.add('mx = max(mx, curr)', curr > mx ? `${curr} is longer than ${mx}, so it is the new best.` : `${curr} does not beat ${mx}.`, [view(i)], { num: x, curr, mx: Math.max(mx, curr) });
      mx = Math.max(mx, curr);
    } else {
      curr = 0;
      r.add('curr = 0;', 'A 0 ends the run. Start counting again from 0.', [view(i)], { num: x, curr, mx });
    }
  });
  r.add('return mx', mx ? `The longest run of ones has length ${mx}.` : 'There are no ones at all, so the answer is 0.', [row(arr, span(best[0], best[1], 'done'), {}, best)], { mx, ans: mx });
  return r.frames;
};

/** Longest subarray with sum k. The "sum zero" problem in the hard list is the same code with k = 0. */
export const longestSum = ({ arr, k = 0 }: Args) => {
  const r = new Rec();
  const mp = new Map<number, number>();
  let sum = 0;
  let maxLen = 0;
  let best: [number, number] = [0, -1];
  const view = (i: number, hot?: number, range?: [number, number]): View[] => [row(arr, { ...span(best[0], best[1], 'done'), ...(i >= 0 ? { [i]: 'active' } : {}) }, { i }, range), map('prefixIndex (prefix sum → first index)', mp, hot)];
  r.add('unordered_map<int, int> prefixIndex', `Look for the longest stretch that adds up to ${k}. The map keeps the first index where each running sum appeared.`, view(-1), { k, sum, maxLen });
  for (let i = 0; i < arr.length; i++) {
    sum = sum + arr[i];
    r.add('sum += arr[i]', `Add ${arr[i]}. The sum of indices 0..${i} is ${sum}.`, view(i, undefined, [0, i]), { k, i, sum, maxLen });
    if (sum === k) {
      maxLen = i + 1;
      best = [0, i];
      r.add('maxLen = max(maxLen, i + 1)', `The whole stretch 0..${i} adds up to ${k}. Its length is ${i + 1}, and nothing ending here can be longer.`, view(i, undefined, [0, i]), { k, i, sum, maxLen });
    }
    const p = mp.get(sum - k);
    if (p !== undefined) {
      const len = i - p;
      if (len > maxLen) best = [p + 1, i];
      r.add('maxLen = max(maxLen, i - prefixIndex[sum - k])', `${sum} - ${k} = ${sum - k} was the running sum at index ${p}. So ${p + 1}..${i} adds up to ${k}, with length ${len}${len > maxLen ? ', a new best' : ''}.`, view(i, sum - k, [p + 1, i]), { k, i, sum, maxLen: Math.max(maxLen, len) });
      maxLen = Math.max(maxLen, len);
    }
    if (mp.has(sum)) r.add('if (prefixIndex.find(sum) == prefixIndex.end())', `${sum} is stored already. Keep the earlier index, because it gives longer stretches.`, view(i, sum), { k, i, sum, maxLen });
    else {
      mp.set(sum, i);
      r.add('prefixIndex[sum] = i', `First time the running sum is ${sum}. Store it with index ${i}.`, view(i, sum), { k, i, sum, maxLen });
    }
  }
  r.add('return maxLen', maxLen ? `The longest stretch with sum ${k} is ${best[0]}..${best[1]}, length ${maxLen}.` : `No stretch adds up to ${k}, so the answer is 0.`, [row(arr, span(best[0], best[1], 'done'), {}, best)], { k, maxLen, ans: maxLen });
  return r.frames;
};

const removeDuplicates = ({ arr }: Args) => {
  const r = new Rec();
  const a = [...arr];
  let i = 0;
  r.add('int i = 0', 'The array is sorted, so equal values sit side by side. i marks the last unique value kept.', [row(a, { 0: 'done' }, { i })], { i });
  for (let j = 1; j < a.length; j++) {
    const same = a[j] === a[i];
    r.add('if (nums[j] == nums[i])', `Compare nums[${j}] = ${a[j]} with the last kept value, ${a[i]}: ${same ? 'equal, so it is a duplicate' : 'different, so it is new'}.`, [row(a, { ...span(0, i - 1, 'done'), [i]: 'compare', [j]: 'active' }, { i, j })], { i, j });
    if (same) continue;
    a[++i] = a[j];
    r.add('nums[++i] = nums[j]', `Move i to ${i} and write ${a[j]} there.`, [row(a, { ...span(0, i - 1, 'done'), [i]: 'change' }, { i, j })], { i, j });
  }
  r.add('return i + 1', `The first ${plural(i + 1, 'value')} are the unique ones. Whatever follows them does not matter.`, [row(a, { ...span(0, i, 'done'), ...span(i + 1, a.length - 1, 'dim') })], { i, ans: i + 1 });
  return r.frames;
};

const moveZerosLoop = ({ arr }: Args) => {
  const r = new Rec();
  const a = [...arr];
  let i = 0;
  r.add('int i = 0', 'j reads every value. i is the slot where the next non-zero value goes.', [row(a, {}, { i })], { i });
  for (let j = 0; j < a.length; j++) {
    const x = a[j];
    r.add('if (arr[j] != 0)', x ? `arr[${j}] = ${x} is not zero.` : `arr[${j}] is zero. Only j moves on.`, [row(a, { ...span(0, i - 1, 'done'), [j]: 'active' }, { i, j })], { i, j });
    if (!x) continue;
    a[i++] = x;
    r.add('arr[i++] = arr[j]', i - 1 === j ? `${x} is in the right place already, so it is written onto itself.` : `Copy ${x} to slot ${i - 1}.`, [row(a, { ...span(0, i - 2, 'done'), [i - 1]: 'change' }, { i, j })], { i, j });
  }
  if (i === a.length) r.add('while (i < arr.size())', 'i has reached the end: there were no zeros to put back.', [row(a, span(0, a.length - 1, 'done'))], { i });
  while (i < a.length) {
    a[i++] = 0;
    r.add('arr[i++] = 0', `Fill slot ${i - 1} with 0.`, [row(a, { ...span(0, i - 2, 'done'), [i - 1]: 'change' }, { i })], { i });
  }
  r.add('while (i < arr.size())', 'All zeros are at the back and the other values kept their order.', [row(a, span(0, a.length - 1, 'done'))], { i, ans: a.join(', ') });
  return r.frames;
};

const sortColors = ({ arr }: Args) => {
  const r = new Rec();
  const a = [...arr];
  const c = [0, 0, 0];
  const tally = (hot?: number): View => ({ k: 'map', label: 'counts (z, o, t)', entries: [['z', c[0]], ['o', c[1]], ['t', c[2]]], hot: hot === undefined ? undefined : 'zot'[hot] });
  const vars = () => ({ z: c[0], o: c[1], t: c[2] });
  r.add('int z = 0, o = 0, t = 0', 'There are only three different values, so counting them is enough.', [row(a), tally()], vars());
  arr.forEach((x: number, i: number) => {
    c[x]++;
    r.add(['case 0: z++', 'case 1: o++', 'case 2: t++'][x], `A ${x}. That makes ${c[x]} of them.`, [row(a, { ...span(0, i - 1, 'dim'), [i]: 'active' }), tally(x)], vars());
  });
  const at = ['arr[i] = 0;', 'arr[i + z] = 1', 'arr[i + z + o] = 2'];
  let p = 0;
  for (let v = 0; v < 3; v++) {
    for (let i = 0; i < c[v]; i++, p++) {
      a[p] = v;
      r.add(at[v], `Write ${v} at index ${p}${v ? `, after the ${p - i} smaller value${p - i === 1 ? '' : 's'}` : ''}.`, [row(a, { ...span(0, p - 1, 'done'), [p]: 'change' }), tally(v)], { ...vars(), i });
    }
  }
  r.add(at[2], 'All three counts are written out, so the array is sorted.', [row(a, span(0, a.length - 1, 'done')), tally()], { ...vars(), ans: a.join(', ') });
  return r.frames;
};

const nextPermutation = ({ arr }: Args) => {
  const r = new Rec();
  const a = cells(arr);
  const v = (i: number) => a[i].v as number;
  const n = a.length;
  let ind = -1;
  const view = (tones: Tones = {}, ptr: Record<string, number> = {}): View => ({ k: 'array', cells: [...a], bars: true, tones, ptr });
  const reverse = (at: string, from: number) => {
    for (let i = from, j = n - 1; i < j; i++, j--) {
      [a[i], a[j]] = [a[j], a[i]];
      r.add(at, `Reverse the tail: swap indices ${i} and ${j}.`, [view({ ...span(0, from - 1, 'dim'), [i]: 'change', [j]: 'change' })], { ind });
    }
  };
  r.add('int n = arr.size(), ind = -1', 'Find the next larger arrangement by changing the array as far to the right as possible.', [view()], { ind });
  for (let i = n - 2; i >= 0; i--) {
    const dip = v(i) < v(i + 1);
    r.add('if (arr[i] < arr[i + 1])', dip ? `${v(i)} < ${v(i + 1)}: found the dip. Everything after it falls from left to right.` : `${v(i)} ≥ ${v(i + 1)}: this tail is already in its largest order.`, [view({ ...span(i + 2, n - 1, 'mark'), [i]: 'active', [i + 1]: 'compare' }, { i })], { i, ind });
    if (dip) {
      ind = i;
      break;
    }
  }
  if (ind < 0) {
    r.add('if (ind == -1)', 'There is no dip: this is the last arrangement of all. Wrap around to the first one.', [view(span(0, n - 1, 'mark'))], { ind });
    reverse('reverse(begin(arr), end(arr))', 0);
    r.add('reverse(begin(arr), end(arr))', 'Reversed, the values stand in their smallest order.', [view(span(0, n - 1, 'done'))], { ind, ans: a.map((c) => c.v).join(', ') });
    return r.frames;
  }
  for (let i = n - 1; i > ind; i--) {
    const ok = v(i) > v(ind);
    r.add('if (arr[i] > arr[ind])', ok ? `${v(i)} is the smallest value in the tail that is larger than ${v(ind)}.` : `${v(i)} is not larger than ${v(ind)}. Keep looking to the left.`, [view({ ...span(ind + 1, n - 1, 'mark'), [ind]: 'compare', [i]: 'active' }, { ind, i })], { i, ind });
    if (ok) {
      [a[i], a[ind]] = [a[ind], a[i]];
      r.add('swap(arr[i], arr[ind])', `Swap them. ${v(ind)} now leads, and the tail is still falling.`, [view({ ...span(ind + 1, n - 1, 'mark'), [ind]: 'change', [i]: 'change' }, { ind, i })], { i, ind });
      break;
    }
  }
  reverse('reverse(arr.begin() + ind + 1', ind + 1);
  r.add('reverse(arr.begin() + ind + 1', 'With the tail in rising order, this is the very next arrangement.', [view(span(0, n - 1, 'done'))], { ind, ans: a.map((c) => c.v).join(', ') });
  return r.frames;
};

const stock = ({ arr }: Args) => {
  const r = new Rec();
  let mn = Infinity;
  let mp = 0;
  let low = -1;
  let deal: number[] = [];
  const view = (i: number): View => ({ k: 'array', cells: cells(arr), bars: true, tones: { ...(i >= 0 ? span(i + 1, arr.length - 1, 'dim') : {}), ...Object.fromEntries(deal.map((d) => [d, 'done'])), ...(low >= 0 ? { [low]: 'mark' } : {}), ...(i >= 0 ? { [i]: 'active' } : {}) } as Tones, ptr: { ...(low >= 0 ? { buy: low } : {}), ...(i >= 0 ? { today: i } : {}) } });
  r.add('int mn = INT_MAX', 'Each bar is one day. For every day ask: what if I sell today, having bought at the lowest price so far?', [view(-1)], { mn: 'INT_MAX', mp });
  arr.forEach((price: number, i: number) => {
    const lower = price < mn;
    if (lower) {
      mn = price;
      low = i;
    }
    r.add('mn = min(mn, price)', lower ? `${price} is the lowest price so far. Buying here is the best option from now on.` : `${price} is not below ${mn}. The best day to buy stays day ${low}.`, [view(i)], { price, mn, mp });
    const gain = price - mn;
    if (gain > mp) deal = [low, i];
    r.add('mp = max(mp, price - mn)', gain > mp ? `Selling today earns ${price} - ${mn} = ${gain}. That is a new best.` : `Selling today earns ${price} - ${mn} = ${gain}, not more than ${mp}.`, [view(i)], { price, mn, mp: Math.max(mp, gain) });
    mp = Math.max(mp, gain);
  });
  r.add('return mp', mp ? `Buy on day ${deal[0]} at ${arr[deal[0]]}, sell on day ${deal[1]} at ${arr[deal[1]]}: profit ${mp}.` : 'The price never rises after a purchase. The best choice is not to trade: profit 0.', [{ k: 'array', cells: cells(arr), bars: true, tones: Object.fromEntries(deal.map((d) => [d, 'done'])) as Tones, ptr: mp ? { buy: deal[0], sell: deal[1] } : undefined }], { mn, mp, ans: mp });
  return r.frames;
};

const rearrange = ({ arr }: Args) => {
  const r = new Rec();
  const res: Val[] = Array(arr.length).fill('');
  let pos = 0;
  let neg = 1;
  const view = (i: number, hit?: number): View[] => [row(arr, { ...span(0, i - 1, 'dim'), ...(i >= 0 ? { [i]: 'active' } : {}) }), row(res, { ...where(res, (x) => x !== '', 'done'), ...(hit === undefined ? {} : { [hit]: 'change' }) }, { pos, neg }, undefined, 'res')];
  r.add('int pos = 0, neg = 1', 'Positive values go to the even indices, negative ones to the odd indices.', view(-1), { pos, neg });
  arr.forEach((x: number, i: number) => {
    const at = x > 0 ? pos : neg;
    res[at] = x;
    r.add(x > 0 ? 'res[pos] = i' : 'res[neg] = i', `${x} is ${x > 0 ? 'positive' : 'negative'}: write it at index ${at}.`, view(i, at), { i: x, pos, neg });
    if (x > 0) pos += 2;
    else neg += 2;
    r.add(x > 0 ? 'pos += 2' : 'neg += 2', `The next ${x > 0 ? 'positive' : 'negative'} value goes to index ${x > 0 ? pos : neg}.`, view(i), { i: x, pos, neg });
  });
  r.add('return res', 'The signs alternate, and values of the same sign kept their order.', [row(res, span(0, res.length - 1, 'done'), {}, undefined, 'res')], { ans: res.join(', ') });
  return r.frames;
};

const adjacentPairs = ({ arr }: Args) => {
  const r = new Rec();
  let ans = -Infinity;
  let best = -1;
  r.add('int ans = INT_MIN', 'The two smallest values of a subarray add up to the most when the subarray is just two neighbours. So only neighbours need checking.', [row(arr)], { ans: 'INT_MIN' });
  for (let i = 0; i < arr.length - 1; i++) {
    const curr = arr[i] + arr[i + 1];
    const view = (): View => row(arr, { ...(best >= 0 ? span(best, best + 1, 'mark') : {}), [i]: 'active', [i + 1]: 'active' }, { i }, [i, i + 1]);
    r.add('int curr = arr[i] + arr[i + 1]', `${arr[i]} + ${arr[i + 1]} = ${curr}.`, [view()], { i, curr, ans: inf(ans) });
    const up = curr > ans;
    if (up) best = i;
    r.add('ans = max(ans, curr)', up ? `${curr} is the largest pair so far.` : `${curr} does not beat ${ans}.`, [view()], { i, curr, ans: Math.max(ans, curr) });
    ans = Math.max(ans, curr);
  }
  r.add('return ans', `The best pair is ${arr[best]} + ${arr[best + 1]} = ${ans}.`, [row(arr, span(best, best + 1, 'done'), {}, [best, best + 1])], { ans });
  return r.frames;
};

const leaders = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let h = arr[n - 1];
  const res: number[] = [];
  const found: Tones = {};
  r.add('int h = arr[n - 1]', 'A leader is at least as large as everything to its right. Walk from the right and keep the largest value seen.', [row(arr), out('res', res)], { h });
  for (let i = n - 1; i >= 0; i--) {
    const old = h;
    h = Math.max(h, arr[i]);
    r.add('h = max(h, arr[i])', arr[i] > old ? `${arr[i]} is larger than ${old}, so h becomes ${h}.` : `${arr[i]} is not larger than ${old}. h stays ${h}.`, [row(arr, { ...found, [i]: 'active' }, { i }), out('res', res)], { i, h });
    if (arr[i] >= h) {
      res.push(arr[i]);
      found[i] = 'done';
      r.add('res.push_back(arr[i])', `Nothing to the right is larger than ${arr[i]}. It is a leader.`, [row(arr, { ...found, [i]: 'change' }, { i }), out('res', res, { [res.length - 1]: 'change' })], { i, h });
    }
  }
  res.reverse();
  r.add('reverse(begin(res)', 'The leaders were collected from right to left. Reverse them.', [row(arr, found), out('res', res)], { h });
  r.add('return res', `${plural(res.length, 'leader')}: ${res.join(', ')}.`, [row(arr, found), out('res', res, span(0, res.length - 1, 'done'))], { h, ans: res.join(', ') });
  return r.frames;
};

const consecutive = ({ arr }: Args) => {
  const r = new Rec();
  const s: number[] = [...new Set<number>(arr)];
  let longest = 0;
  let best: number[] = [];
  const view = (tones: Tones = {}): View[] => [row(arr, {}, {}, undefined, 'nums'), { ...row(s, tones, {}, undefined, 's (hash set)'), index: false } as View];
  r.add('unordered_set<int> s', `Put every value into a hash set${s.length < arr.length ? ', which drops the duplicates' : ''}. The set may visit them in any order. Here it is the order of the array.`, view(), { longest });
  s.forEach((num, i) => {
    const has = s.indexOf(num - 1);
    r.add('if (s.find(num - 1) == s.end())', has >= 0 ? `${num - 1} is in the set, so ${num} is not the start of a run. Skip it.` : `${num - 1} is not in the set, so a run starts at ${num}.`, view({ [i]: 'active', ...(has >= 0 ? { [has]: 'compare' } : {}) }), { num, longest });
    if (has >= 0) return;
    const run = [i];
    let currNum = num;
    for (let p; (p = s.indexOf(currNum + 1)) >= 0; ) {
      currNum++;
      run.push(p);
      r.add('streak++', `${currNum} is in the set too. The run has length ${run.length}.`, view({ ...Object.fromEntries(run.map((q) => [q, 'mark' as const])), [p]: 'active' }), { num, currNum, streak: run.length, longest });
    }
    const up = run.length > longest;
    if (up) best = run;
    r.add('longest = max(longest, streak)', `${currNum + 1} is missing, so the run ends with length ${run.length}. ${up ? 'It is the longest so far.' : `The longest is still ${longest}.`}`, view(Object.fromEntries(run.map((q) => [q, up ? 'done' : 'mark']))), { num, currNum, streak: run.length, longest: Math.max(longest, run.length) });
    longest = Math.max(longest, run.length);
  });
  r.add('return longest', `The longest run is ${best.map((i) => s[i]).join(', ')}: length ${longest}.`, view(Object.fromEntries(best.map((i) => [i, 'done']))), { longest, ans: longest });
  return r.frames;
};

const subarraySum = ({ arr, k }: Args) => {
  const r = new Rec();
  const mp = new Map<number, number>([[0, 1]]);
  const pre: number[] = [];
  let curr = 0;
  let c = 0;
  const view = (i: number, tones: Tones = {}, hot?: number): View[] => [row(arr, i >= 0 ? { [i]: 'active' } : {}), row(pre, tones, {}, undefined, 'curr after each value'), map('mp (prefix sum → how often)', mp, hot)];
  r.add('mp[0] = 1', `Count the subarrays that add up to ${k}. The empty prefix has sum 0, so 0 is in the map from the start.`, view(-1, {}, 0), { k, curr, c });
  arr.forEach((x: number, i: number) => {
    curr = curr + x;
    pre.push(curr);
    r.add('curr += x', `Add ${x}: the prefix sum is ${curr}.`, view(i, { [i]: 'change' }), { k, x, curr, c });
    const need = curr - k;
    const hits = mp.get(need) ?? 0;
    if (hits) {
      c += hits;
      r.add('c += mp[curr - k]', `${curr} - ${k} = ${need} was a prefix sum ${hits === 1 ? 'once' : `${hits} times`}${need === 0 ? ' (counting the empty prefix)' : ''}. Each time marks one subarray that ends here: count = ${c}.`, view(i, { ...where(pre.slice(0, i), (p) => p === need, 'compare'), [i]: 'active' }, need), { k, x, curr, c });
    } else r.add('if (mp.find(curr - k)', `${curr} - ${k} = ${need} was never a prefix sum. No subarray ending here fits.`, view(i, { [i]: 'active' }), { k, x, curr, c });
    mp.set(curr, (mp.get(curr) ?? 0) + 1);
    r.add('mp[curr]++', `Record the prefix sum ${curr} for later.`, view(i, { [i]: 'active' }, curr), { k, x, curr, c });
  });
  r.add('return c;', `${plural(c, 'subarray')} ${c === 1 ? 'adds' : 'add'} up to ${k}.`, view(-1), { k, curr, c, ans: c });
  return r.frames;
};

const target = (value: string): Input => ({ key: 'k', label: 'k', kind: 'int', value, min: -198, max: 198 });
const ek = (...list: [string, string, string][]) => ek3('k', ...list);
const inOrder = ({ arr }: Args) => (sorted(arr) ? null : 'Array: this method needs the values in ascending order.');
const group = 'Arrays';
const sums = 'Subarrays and prefix sums';

export default [
  { id: 'rotated-sorted-check', title: 'Is it sorted and rotated?', group, blurb: 'A rotation leaves one drop at most', file: E + '01-is_rotated_and_sorted.cpp', fns: ['bool check'], build: isRotatedSorted, inputs: [ints('3, 4, 5, 1, 2')], examples: eg(['Already sorted', '1, 2, 3, 4, 5'], ['Two drops', '2, 1, 3, 4, 1'], ['One drop, still false', '2, 3, 1, 4'], ['Duplicates', '2, 2, 3, 1, 2'], ['Falling pair', '2, 1'], ['Single value', '7']) },
  { id: 'rotate-array', title: 'Rotate an array', group, blurb: 'Three reversals make a rotation', file: E + '02-rotate_array.cpp', fns: ['void rotateLeft'], build: rotateLeft, inputs: [ints('1, 2, 3, 4, 5, 6, 7'), { key: 'k', label: 'k', kind: 'int', value: '2', min: 0, max: 50 }], examples: ek(['k = 0', '1, 2, 3, 4, 5', '0'], ['k larger than n', '1, 2, 3, 4, 5', '12'], ['k equals n', '4, 8, 15, 16', '4'], ['All but one', '10, 20, 30, 40, 50, 60', '5'], ['Even split', '1, 2, 3, 4, 5, 6', '3']) },
  { id: 'second-largest', title: 'Second largest', group, blurb: 'Track the best two in one pass', file: E + '03-second_largest.cpp', fns: ['int getSecondLargest'], build: secondLargest, inputs: [ints('8, 8, 7, 6, 5')], examples: eg(['Rising', '1, 2, 3, 4, 5'], ['Falling', '9, 7, 5, 3'], ['All equal', '4, 4, 4, 4'], ['Largest at the end', '12, 35, 1, 10, 34, 40'], ['Negative values', '-5, -2, -9, -2, -3']) },
  { id: 'union', title: 'Union of sorted arrays', group, blurb: 'Merge two arrays without repeats', file: E + '05-find_union.cpp', fns: ['vector<int> findUnion(vector<int>& a'], build: findUnion, check: ({ a, b }) => (sorted(a) && sorted(b) ? null : 'a and b: both need their values in ascending order.'), inputs: [ints('1, 2, 2, 3, 4', { key: 'a', label: 'a', max: 9 }), ints('2, 3, 3, 5', { key: 'b', label: 'b', max: 9 })], examples: [{ label: 'Nothing shared', set: { a: '1, 3, 5', b: '2, 4, 6' } }, { label: 'Identical', set: { a: '1, 2, 3', b: '1, 2, 3' } }, { label: 'Many repeats', set: { a: '1, 1, 1, 2, 2', b: '1, 1, 2, 2, 2' } }, { label: 'One runs out early', set: { a: '1, 2', b: '3, 4, 4, 5, 6' } }, { label: 'Negative values', set: { a: '-7, -3, 0', b: '-3, -3, 2' } }] },
  { id: 'missing-number', title: 'Missing number', group, blurb: 'Subtract from the sum it should have', file: E + '06-missing_number.cpp', fns: ['int missingNumber'], build: missingNumber, check: ({ arr }) => (new Set(arr).size === arr.length && arr.every((x: number) => x <= arr.length) ? null : 'Array: use different values from 0 to n, where n is how many there are.'), inputs: [ints('3, 0, 1', { range: [0, 12], max: 11 })], examples: eg(['Longer array', '9, 6, 4, 2, 3, 5, 7, 0, 1'], ['0 is missing', '1, 2, 3, 4'], ['n is missing', '0, 1, 2, 3, 4'], ['Single value', '0'], ['In order', '0, 1, 2, 4, 5, 6']) },
  { id: 'consecutive-ones', title: 'Longest run of ones', group, blurb: 'Count up, reset on zero', file: E + '07-max_consecutive_ones.cpp', fns: ['int findMaxConsecutiveOnes'], build: consecutiveOnes, inputs: [ints('1, 1, 0, 1, 1, 1, 0, 1, 1', { label: 'Zeros and ones', range: [0, 1], max: 14 })], examples: eg(['All ones', '1, 1, 1, 1, 1'], ['No ones', '0, 0, 0'], ['Best run at the end', '1, 0, 1, 1, 0, 1, 1, 1'], ['Best run at the start', '1, 1, 1, 0, 1, 1, 0'], ['Alternating', '1, 0, 1, 0, 1, 0']) },
  { id: 'single-number', title: 'Single number', group, blurb: 'Pairs cancel under XOR', file: E + '08-single_number.cpp', fns: ['int singleNumber'], build: xorFold('first'), check: xorCheck, inputs: [ints('4, 1, 2, 1, 2', { range: [0, 63], max: 11 })], examples: eg(['Only one value', '7'], ['Pairs side by side', '5, 5, 9, 9, 3'], ['Single one first', '6, 8, 8, 2, 2'], ['Larger numbers', '33, 60, 17, 60, 33'], ['0 is the single one', '3, 0, 3']) },
  { id: 'longest-sum-k', title: 'Longest subarray with sum K', group: sums, blurb: 'First index of every prefix sum', file: E + '09-longest_subarray_with_sum_k.cpp', fns: ['int longestSubarray'], build: longestSum, inputs: [ints('10, 5, 2, 7, 1, -10', { max: 10 }), target('15')], examples: ek(['No match', '1, 2, 3', '10'], ['Whole array', '2, 3, 5', '10'], ['Zeros stretch it', '2, 0, 0, 3', '3'], ['Negative values', '-1, 2, -1, 4, -2', '1'], ['Several matches', '1, 1, 1, 1, 1', '2'], ['k = 0', '3, -3, 2, -2, 5', '0']) },
  { id: 'remove-duplicates', title: 'Remove duplicates', group, blurb: 'Keep one copy of each, in place', file: E + '10-remove_duplicates.cpp', fns: ['int removeDuplicates'], build: removeDuplicates, check: inOrder, inputs: [ints('1, 1, 2, 2, 3, 3, 4')], examples: eg(['No duplicates', '1, 2, 3, 4'], ['All the same', '5, 5, 5, 5'], ['Long run in the middle', '0, 1, 1, 1, 1, 2'], ['Negative values', '-3, -3, -1, 0, 0'], ['Single value', '9']) },
  { id: 'move-zeros-loop', title: 'Move zeros with a second loop', group, blurb: 'Compact first, then fill', file: E + '11-move_zeros.cpp', fns: ['void moveZeroes'], build: moveZerosLoop, inputs: [ints('0, 1, 0, 3, 12')], examples: eg(['No zeros', '4, 2, 7'], ['Only zeros', '0, 0, 0'], ['Zeros at the end', '5, 6, 0, 0'], ['Zeros at the front', '0, 0, 5, 6'], ['Negative values', '-1, 0, -2, 0, 3']) },
  { id: 'sort-colors', title: 'Sort colors', group, blurb: 'Count the 0s, 1s and 2s, write them back', file: M + '02-sort_colors.cpp', fns: ['void sortColors'], build: sortColors, inputs: [ints('2, 0, 2, 1, 1, 0', { label: 'Colors', range: [0, 2] })], examples: eg(['Already sorted', '0, 0, 1, 1, 2, 2'], ['Reversed', '2, 2, 1, 1, 0, 0'], ['One color missing', '2, 0, 2, 0, 0'], ['All the same', '1, 1, 1'], ['Shortest mix', '2, 0, 1']) },
  { id: 'next-permutation', title: 'Next permutation', group, blurb: 'Find the dip, swap, reverse the tail', file: M + '05-next_permutation.cpp', fns: ['void nextPermutation'], build: nextPermutation, inputs: [ints('1, 3, 5, 4, 2', { range: [0, 30], max: 10 })], examples: eg(['Swap at the end', '1, 2, 3'], ['Last arrangement', '3, 2, 1'], ['Repeated values', '1, 1, 5'], ['Duplicates in the tail', '2, 3, 3, 1'], ['Long falling tail', '1, 9, 8, 7, 6, 5']) },
  { id: 'stock', title: 'Buy and sell stock', group, blurb: 'Lowest price so far, best profit so far', file: M + '06-buy_and_sell_stock.cpp', fns: ['int maxProfit'], build: stock, inputs: [ints('7, 1, 5, 3, 6, 4', { label: 'Prices', range: [0, 99] })], examples: eg(['Always falling', '7, 6, 4, 3, 1'], ['Always rising', '1, 2, 3, 4, 5'], ['Lowest price comes last', '4, 9, 6, 1'], ['New low, better deal', '5, 8, 2, 4, 9'], ['Flat', '3, 3, 3']) },
  { id: 'rearrange-signs', title: 'Alternate the signs', group, blurb: 'Even slots for +, odd slots for −', file: M + '07-rearrange_array.cpp', fns: ['vector<int> rearrangeArray'], build: rearrange, check: ({ arr }) => (arr.every(Boolean) && arr.filter((x: number) => x > 0).length * 2 === arr.length ? null : 'Array: use as many positive as negative values, and no zeros.'), inputs: [ints('3, 1, -2, -5, 2, -4', { min: 2 })], examples: eg(['Negative first', '-1, 1'], ['All positives first', '1, 2, 3, -4, -5, -6'], ['Already alternating', '4, -1, 6, -2'], ['Signs swapped', '-3, 7, -8, 2']) },
  { id: 'adjacent-pairs', title: 'Best pair of minimums', group, blurb: 'Only neighbours can win', file: M + '08-max_sum_2_min_elements.cpp', fns: ['int maxSum'], build: adjacentPairs, inputs: [ints('3, 7, 4, 2, 8', { min: 2 })], examples: eg(['Best pair first', '9, 8, 1, 2'], ['Best pair last', '1, 2, 8, 9'], ['Just two values', '5, 4'], ['All negative', '-4, -1, -7, -2'], ['Large values apart', '50, 1, 49, 2, 48']) },
  { id: 'leaders', title: 'Leaders in an array', group, blurb: 'Scan from the right with a running maximum', file: M + '09-leaders.cpp', fns: ['vector<int> leaders'], build: leaders, inputs: [ints('10, 22, 12, 3, 0, 6')], examples: eg(['Falling: all lead', '5, 4, 3, 2, 1'], ['Rising: only the last', '1, 2, 3, 4, 5'], ['Equal values', '7, 7, 7'], ['Largest first', '16, 17, 4, 3, 5, 2'], ['Negative values', '-3, -1, -4, -2']) },
  { id: 'longest-consecutive', title: 'Longest consecutive run', group, blurb: 'Only count from where a run starts', file: M + '10-longest_consecutive.cpp', fns: ['int longestConsecutive'], build: consecutive, inputs: [ints('100, 4, 200, 1, 3, 2', { range: [-999, 999], max: 10 })], examples: eg(['With duplicates', '1, 2, 0, 1, 2'], ['No neighbours', '10, 20, 30'], ['Everything in one run', '5, 3, 4, 1, 2'], ['Two runs', '9, 1, 8, 2, 7, 3, 6'], ['Across zero', '-1, 1, 0, -2']) },
  { id: 'subarray-sum-count', title: 'Count subarrays with sum K', group: sums, blurb: 'How often each prefix sum appeared', file: M + '14-subarray_sum.cpp', fns: ['int subarraySum'], build: subarraySum, inputs: [ints('1, -1, 0', { max: 10 }), target('0')], examples: ek(['All ones', '1, 1, 1, 1', '2'], ['Plain values', '1, 2, 3', '3'], ['No match', '2, 4, 6', '5'], ['All zeros', '0, 0, 0', '0'], ['Mixed signs', '3, 4, -7, 1, 3, 3, 1, -4', '7']) },
] satisfies Viz[];
