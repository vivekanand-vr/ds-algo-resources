// Binary Search module: searches on 1D arrays, on 2D arrays, and on the answer space.
import { type Args, type Example, type Input, out, plural, Rec, row, span, type Tone, type Tones, type Val, type View, type Viz, where } from './core.ts';

const B1 = 'Module 04-Binary Search/01-BS on 1D Arrays/';
const B2 = 'Module 04-Binary Search/02-BS on 2D Arrays/';
const B3 = 'Module 04-Binary Search/03-BS on Answers/';

// ---------- shared helpers ----------

/** Dims everything outside the live range lo..hi. */
const live = (n: number, lo: number, hi: number, extra: Tones = {}): Tones => ({ ...span(0, lo - 1, 'dim'), ...span(hi + 1, n - 1, 'dim'), ...extra });
/** The array with its live range lo..hi drawn and the rest dimmed. */
const look = (a: Val[], lo: number, hi: number, extra: Tones = {}, ptr: Record<string, number> = {}, label?: string): View => row(a, live(a.length, lo, hi, extra), ptr, [lo, hi], label);
const next = (lo: number, hi: number) => (lo <= hi ? `Search ${lo}..${hi} next.` : 'Nothing is left to search.');
const inf = (v: number): Val => (v === -Infinity ? 'INT_MIN' : v === Infinity ? 'INT_MAX' : v);
const fix = (x: number) => Number(x.toFixed(4));
/** The answer space as a number line: the live range, and mid inside it. */
const space = (lo: number, hi: number, max: number, mid?: number, tone: Tone = 'mark'): View => ({
  k: 'spans',
  label: 'candidate answers low..high',
  items: lo <= hi ? [[fix(lo), fix(hi)], ...(mid === undefined ? [] : [[fix(mid), fix(mid)] as [number, number]])] : [],
  max: Math.max(1, Math.ceil(max)),
  tones: { 0: tone, 1: 'active' },
  empty: 'no candidates left',
});
const grid = (m: number[][], tones: Tones = {}, label?: string): View => ({ k: 'grid', label, rows: m, tones, rowHead: m.map((_, i) => i), colHead: m[0].map((_, j) => j) });
const cellsWhere = (m: number[][], test: (v: number, i: number, j: number) => boolean, tone: Tone): Tones => {
  const t: Tones = {};
  m.forEach((r, i) => r.forEach((v, j) => { if (test(v, i, j)) t[`${i},${j}`] = tone; }));
  return t;
};
/** Greedy packing in order, never over limit: which part each item lands in, and each part's total. */
const pack = (a: number[], limit: number) => {
  const part: number[] = [];
  const loads: number[] = [];
  for (const x of a) {
    if (!loads.length || loads.at(-1)! + x > limit) loads.push(0);
    loads[loads.length - 1] += x;
    part.push(loads.length - 1);
  }
  return { part, loads, tones: Object.fromEntries(part.map((p, i) => [i, p % 2 ? 'compare' : 'mark'])) as Tones };
};

const asc = (a: number[]) => a.every((v, i) => !i || a[i - 1] <= v);
const rising = (a: number[]) => a.every((v, i) => !i || a[i - 1] < v);
const ints = (key: string, label: string, value: string, over: Partial<Input> = {}): Input => ({ key, label, kind: 'ints', value, min: 1, max: 12, ...over });
const int = (key: string, label: string, value: string, min: number, max: number): Input => ({ key, label, kind: 'int', value, min, max });
const rows = (key: string, label: string, value: string, range: [number, number], over: Partial<Input> = {}): Input => ({ key, label, kind: 'rows', value, min: 1, max: 6, cols: [1, 8], range, ...over });
/** Examples as [label, value of keys[0], value of keys[1], ...]. */
const ex = (keys: string[], ...list: string[][]): Example[] => list.map(([label, ...vals]) => ({ label, set: Object.fromEntries(keys.map((k, i) => [k, vals[i]]).filter(([, v]) => v !== undefined)) }));
const sortedMsg = (label: string) => `${label}: binary search needs the values in ascending order.`;
const drops = (a: number[]) => a.filter((v, i) => v > a[(i + 1) % a.length]).length;

// ---------- 1D arrays ----------

const binarySearch = ({ arr, target }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int left = 0, right = n - 1', `The array is sorted. Look for ${target} between both ends.`, [look(a, l, h, {}, { left: l, right: h })], { left: l, right: h, target });
  while (l <= h) {
    const mid = l + Math.floor((h - l) / 2);
    r.add('int mid = left', `The middle of ${l}..${h} is index ${mid}, which holds ${a[mid]}.`, [look(a, l, h, { [mid]: 'active' }, { left: l, mid, right: h })], { left: l, right: h, mid, target });
    if (a[mid] === target) {
      r.add('return mid', `Found ${target} at index ${mid}.`, [row(a, live(a.length, l, h, { [mid]: 'done' }), { mid })], { mid, ans: mid });
      return r.frames;
    }
    const right = a[mid] < target;
    const old = a[mid];
    if (right) l = mid + 1;
    else h = mid - 1;
    r.add(right ? 'left = mid + 1' : 'right = mid - 1', `${old} ${right ? '<' : '>'} ${target}: the answer can only be to the ${right ? 'right' : 'left'}. ${next(l, h)}`, [look(a, l, h, {}, l <= h ? { left: l, right: h } : {})], { left: l, right: h, target });
  }
  r.add('return -1', `left passed right, so nothing is left to search. ${target} is not here.`, [row(a, span(0, a.length - 1, 'dim'))], { left: l, right: h, ans: -1 });
  return r.frames;
};

const findFloor = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const n = a.length;
  let low = 0;
  let high = n - 1;
  let lowb = -1;
  const v = (extra: Tones = {}, ptr: Record<string, number> = {}) => look(a, low, high, { ...(lowb >= 0 ? { [lowb]: 'mark' } : {}), ...extra }, ptr);
  r.add('int lowb = -1', `The floor of ${x} is the last value that is ≤ ${x}. lowb keeps the best index found so far; -1 means none yet.`, [v({}, { low, high })], { low, high, lowb, x });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `mid = ${mid}, which holds ${a[mid]}.`, [v({ [mid]: 'active' }, { low, mid, high })], { low, mid, high, lowb });
    if (a[mid] <= x) {
      lowb = mid;
      r.add('lowb = mid', `${a[mid]} ≤ ${x}, so index ${mid} could be the floor. Remember it.`, [v({ [mid]: 'change' }, { low, mid, high })], { low, mid, high, lowb });
      low = mid + 1;
      r.add('low = mid + 1', `A larger value that is still ≤ ${x} can only be further right. ${next(low, high)}`, [v({}, { low, high })], { low, high, lowb });
    } else {
      high = mid - 1;
      r.add('high = mid - 1', `${a[mid]} > ${x} is too big, so the floor is further left. ${next(low, high)}`, [v({}, { low, high })], { low, high, lowb });
    }
  }
  r.add('return lowb', lowb < 0 ? `Every value is bigger than ${x}, so there is no floor: -1.` : `The floor of ${x} is ${a[lowb]}, at index ${lowb}.`, [row(a, lowb >= 0 ? { [lowb]: 'done' } : span(0, n - 1, 'dim'), lowb >= 0 ? { lowb } : {})], { lowb, ans: lowb });
  return r.frames;
};

const searchInsert = ({ arr, t }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  let ans = 0;
  r.add('int ans = 0', `Find ${t}, or the index where inserting it keeps the array sorted. ans starts at 0.`, [look(a, l, h, {}, { l, h })], { l, h, ans, t });
  while (l <= h) {
    const mid = l + Math.floor((h - l) / 2);
    r.add('int mid = l', `mid = ${mid}, which holds ${a[mid]}.`, [look(a, l, h, { [mid]: 'active' }, { l, mid, h })], { l, mid, h, ans });
    if (a[mid] === t) {
      r.add('return mid', `Found ${t} at index ${mid}.`, [row(a, { [mid]: 'done' }, { mid })], { mid, ans: mid });
      return r.frames;
    }
    if (a[mid] < t) {
      l = mid + 1;
      r.add('l = mid + 1', `${a[mid]} < ${t}: ${t} belongs to the right of index ${mid}. ${next(l, h)}`, [look(a, l, h, {}, { l, h })], { l, h, ans });
      ans = l;
      r.add('ans = l', `So it would go at index ${l} or later. ans = ${l}.`, [look(a, l, h, {}, { l, h })], { l, h, ans });
    } else {
      h = mid - 1;
      r.add('h = mid - 1', `${a[mid]} > ${t}: ${t} belongs at index ${mid} or further left. ans stays ${ans}. ${next(l, h)}`, [look(a, l, h, {}, { l, h })], { l, h, ans });
    }
  }
  r.add('return ans', `${t} is not in the array. Inserting it at index ${ans} keeps the order${ans === a.length ? ' (that is the end)' : `, just before ${a[ans]}`}.`, [row(a, ans < a.length ? { [ans]: 'done' } : {}, ans < a.length ? { ans } : {})], { ans });
  return r.frames;
};

const floorCeilUnsorted = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let fl = -1;
  let ce = -1;
  let fi = -1;
  let ci = -1;
  const v = (extra: Tones = {}, i?: number) => row(a, { ...(fi >= 0 ? { [fi]: 'mark' } : {}), ...(ci >= 0 ? { [ci]: 'mark' } : {}), ...extra }, i === undefined ? {} : { i });
  r.add('int floorVal = -1, ceilVal = -1', `The array is not sorted, so look at every value. The floor is the largest value ≤ ${x}, the ceil the smallest value ≥ ${x}.`, [v()], { x, floorVal: fl, ceilVal: ce });
  a.forEach((num, i) => {
    const takeF = num <= x && (fi < 0 || num > fl);
    r.add('if (num <= x && (!hasFloor', num > x ? `${num} > ${x}, so it cannot be the floor.` : !takeF ? `${num} ≤ ${x}, but ${fl} is already closer.` : fi < 0 ? `${num} ≤ ${x}: the first floor candidate.` : `${num} ≤ ${x} and closer than ${fl}: a better floor.`, [v({ [i]: 'active' }, i)], { x, num, floorVal: fl, ceilVal: ce });
    if (takeF) {
      fl = num;
      fi = i;
      r.add('floorVal = num', `floorVal = ${num}.`, [v({ [i]: 'change' }, i)], { x, num, floorVal: fl, ceilVal: ce });
    }
    const takeC = num >= x && (ci < 0 || num < ce);
    r.add('if (num >= x && (!hasCeil', num < x ? `${num} < ${x}, so it cannot be the ceil.` : !takeC ? `${num} ≥ ${x}, but ${ce} is already closer.` : ci < 0 ? `${num} ≥ ${x}: the first ceil candidate.` : `${num} ≥ ${x} and closer than ${ce}: a better ceil.`, [v({ [i]: 'active' }, i)], { x, num, floorVal: fl, ceilVal: ce });
    if (takeC) {
      ce = num;
      ci = i;
      r.add('ceilVal = num', `ceilVal = ${num}.`, [v({ [i]: 'change' }, i)], { x, num, floorVal: fl, ceilVal: ce });
    }
  });
  r.add('return {floorVal, ceilVal}', `Floor ${fl}, ceil ${ce}${fl < 0 || ce < 0 ? ' (-1 means there is none)' : ''}.`, [row(a, { ...(fi >= 0 ? { [fi]: 'done' } : {}), ...(ci >= 0 ? { [ci]: 'done' } : {}) })], { floorVal: fl, ceilVal: ce, ans: `${fl}, ${ce}` });
  return r.frames;
};

const floorCeilSorted = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let low = 0;
  let high = a.length - 1;
  let fl = -1;
  let ce = -1;
  r.add('int floorVal = -1, ceilVal = -1', `One search finds both: values < ${x} are floor candidates, values > ${x} ceil candidates.`, [look(a, low, high, {}, { low, high })], { x, floorVal: fl, ceilVal: ce });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `mid = ${mid}, which holds ${a[mid]}.`, [look(a, low, high, { [mid]: 'active' }, { low, mid, high })], { low, mid, high, floorVal: fl, ceilVal: ce });
    if (a[mid] === x) {
      r.add('return {x, x}', `${x} is in the array, so it is both its own floor and its own ceil.`, [row(a, { [mid]: 'done' }, { mid })], { floorVal: x, ceilVal: x, ans: `${x}, ${x}` });
      return r.frames;
    }
    if (a[mid] < x) {
      fl = a[mid];
      r.add('floorVal = arr[mid]', `${a[mid]} < ${x}: the best floor so far. Anything closer is to the right.`, [look(a, low, high, { [mid]: 'change' }, { low, mid, high })], { low, mid, high, floorVal: fl, ceilVal: ce });
      low = mid + 1;
      r.add('low = mid + 1', next(low, high), [look(a, low, high, {}, { low, high })], { low, high, floorVal: fl, ceilVal: ce });
    } else {
      ce = a[mid];
      r.add('ceilVal = arr[mid]', `${a[mid]} > ${x}: the best ceil so far. Anything closer is to the left.`, [look(a, low, high, { [mid]: 'change' }, { low, mid, high })], { low, mid, high, floorVal: fl, ceilVal: ce });
      high = mid - 1;
      r.add('high = mid - 1', next(low, high), [look(a, low, high, {}, { low, high })], { low, high, floorVal: fl, ceilVal: ce });
    }
  }
  r.add('return {floorVal, ceilVal}', `Floor ${fl}, ceil ${ce}${fl < 0 || ce < 0 ? ' (-1 means there is none)' : ''}.`, [row(a, where(a, (v) => v === fl || v === ce, 'done'))], { floorVal: fl, ceilVal: ce, ans: `${fl}, ${ce}` });
  return r.frames;
};

const findCeil = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const n = a.length;
  let low = 0;
  let high = n - 1;
  let highb = -1;
  const v = (extra: Tones = {}, ptr: Record<string, number> = {}) => look(a, low, high, { ...(highb >= 0 ? { [highb]: 'mark' } : {}), ...extra }, ptr);
  r.add('int highb = -1', `The ceil of ${x} is the first value that is ≥ ${x}. highb keeps the best index found so far; -1 means none yet.`, [v({}, { low, high })], { low, high, highb, x });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `mid = ${mid}, which holds ${a[mid]}.`, [v({ [mid]: 'active' }, { low, mid, high })], { low, mid, high, highb });
    if (a[mid] < x) {
      low = mid + 1;
      r.add('low = mid + 1', `${a[mid]} < ${x} is too small to be the ceil. The answer is further right. ${next(low, high)}`, [v({}, { low, high })], { low, high, highb });
    } else {
      highb = mid;
      r.add('highb = mid', `${a[mid]} ≥ ${x}, so index ${mid} could be the ceil. Remember it.`, [v({ [mid]: 'change' }, { low, mid, high })], { low, mid, high, highb });
      high = mid - 1;
      r.add('high = mid - 1', `A smaller value that is still ≥ ${x} can only be further left. ${next(low, high)}`, [v({}, { low, high })], { low, high, highb });
    }
  }
  r.add('return highb', highb < 0 ? `Every value is smaller than ${x}, so there is no ceil: -1.` : `The ceil of ${x} is ${a[highb]}, at index ${highb}.`, [row(a, highb >= 0 ? { [highb]: 'done' } : span(0, n - 1, 'dim'), highb >= 0 ? { highb } : {})], { highb, ans: highb });
  return r.frames;
};

/** Records the lower-bound helper of 07 and 08: the first index whose value is ≥ x. */
const lowerBound = (r: Rec, a: number[], x: number, keep: Tones = {}): number => {
  const n = a.length;
  let low = 0;
  let high = n - 1;
  const v = (extra: Tones = {}, ptr: Record<string, number> = {}) => look(a, low, high, { ...keep, ...extra }, ptr);
  r.add('int low = 0, high = n - 1', `binarySearch(${x}) looks for the first index whose value is ≥ ${x}.`, [v({}, { low, high })], { x, low, high });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `mid = ${mid}, which holds ${a[mid]}.`, [v({ [mid]: 'active' }, { low, mid, high })], { x, low, mid, high });
    if (a[mid] < x) {
      low = mid + 1;
      r.add('low = mid + 1', `${a[mid]} < ${x}: the first value ≥ ${x} is further right. ${next(low, high)}`, [v({}, { low, high })], { x, low, high });
    } else {
      high = mid - 1;
      r.add('high = mid - 1', `${a[mid]} ≥ ${x}: index ${mid} could be the answer, but look further left. ${next(low, high)}`, [v({}, { low, high })], { x, low, high });
    }
  }
  r.add('return low', low < n ? `low = ${low}: the first value ≥ ${x} is ${a[low]}, at index ${low}.` : `low = ${n}: every value is smaller than ${x}.`, [row(a, { ...keep, ...(low < n ? { [low]: 'change' } : {}) }, { low })], { x, low });
  return low;
};

const searchRange = ({ arr, target: t }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const n = a.length;
  r.add('int first = binarySearch(nums, target)', `The first copy of ${t} is the first value ≥ ${t}, if that value is ${t}.`, [row(a)], { target: t });
  const first = lowerBound(r, a, t);
  const keep: Tones = first < n ? { [first]: 'mark' } : {};
  r.add('int first = binarySearch(nums, target)', `first = ${first}.`, [row(a, keep, first < n ? { first } : {})], { target: t, first });
  r.add('int last = binarySearch(nums, target + 1) - 1', `The last copy of ${t} sits just before the first value ≥ ${t + 1}.`, [row(a, keep)], { target: t, first });
  const ub = lowerBound(r, a, t + 1, keep);
  const last = ub - 1;
  r.add('int last = binarySearch(nums, target + 1) - 1', `That index is ${ub}, so last = ${ub} - 1 = ${last}.`, [row(a, { ...keep, ...(last >= 0 ? { [last]: 'mark' } : {}) }, { ...(first < n ? { first } : {}), ...(last >= 0 ? { last } : {}) })], { target: t, first, last });
  const ok = first < n && a[first] === t;
  r.add('if (first < n && nums[first] == target)', ok ? `nums[${first}] = ${t}, so ${t} is present.` : first >= n ? `first = ${n} is past the end, so ${t} is not in the array.` : `nums[${first}] = ${a[first]}, not ${t}, so ${t} is not in the array.`, [row(a, keep)], { first, last });
  if (ok) r.add('return {first, last}', `${t} fills indices ${first} to ${last}.`, [row(a, span(first, last, 'done'), { first, last })], { first, last, ans: `${first}, ${last}` });
  else r.add('return {-1, -1}', `${t} is missing, so return {-1, -1}.`, [row(a, span(0, n - 1, 'dim'))], { first, last, ans: '-1, -1' });
  return r.frames;
};

const countFreq = ({ arr, target: t }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const at = 'return binarySearch(nums, target + 1) - binarySearch(nums, target)';
  r.add(at, `Copies of ${t} = (values ≤ ${t}) − (values < ${t}). Both counts are lower bounds: of ${t + 1} and of ${t}.`, [row(a)], { target: t });
  const up = lowerBound(r, a, t + 1);
  r.add(at, `${plural(up, 'value')} ${up === 1 ? 'is' : 'are'} ≤ ${t}.`, [row(a, span(0, up - 1, 'mark'))], { target: t, upper: up });
  const lo = lowerBound(r, a, t, span(0, up - 1, 'mark'));
  const c = up - lo;
  r.add(at, `${plural(lo, 'value')} ${lo === 1 ? 'is' : 'are'} < ${t}, so ${t} appears ${up} - ${lo} = ${plural(c, 'time')}.`, [row(a, { ...span(0, lo - 1, 'dim'), ...span(lo, up - 1, 'done') })], { upper: up, lower: lo, ans: c });
  return r.frames;
};

const rotated = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int low = 0, high = n - 1', `Two sorted runs joined together. Look for ${x}.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h, x });
  while (l <= h) {
    const m = l + Math.floor((h - l) / 2);
    r.add('int mid = low', `mid = ${m}, holding ${a[m]}.`, [look(a, l, h, { [m]: 'active' }, { low: l, mid: m, high: h })], { low: l, mid: m, high: h, x });
    if (a[m] === x) {
      r.add('return mid', `Found ${x} at index ${m}.`, [row(a, live(a.length, l, h, { [m]: 'done' }), { mid: m })], { mid: m, ans: m });
      return r.frames;
    }
    const leftSorted = a[m] >= a[l];
    const half: [number, number] = leftSorted ? [l, m] : [m, h];
    const inside = a[half[0]] <= x && x <= a[half[1]];
    r.add(leftSorted ? 'else if (arr[mid] >= arr[low])' : 'if (arr[mid] <= x && arr[high] >= x)', `Indices ${half[0]}..${half[1]} are the sorted half. Is ${x} between ${a[half[0]]} and ${a[half[1]]}? ${inside ? 'Yes.' : 'No.'}`, [row(a, live(a.length, l, h, { ...span(half[0], half[1], 'mark'), [m]: 'active' }), { low: l, mid: m, high: h }, half)], { low: l, mid: m, high: h, x });
    const goLeft = leftSorted ? inside : !inside;
    if (goLeft) h = m - 1;
    else l = m + 1;
    r.add(goLeft ? (leftSorted ? 'high = mid - 1' : 'high = mid - 1@2') : leftSorted ? 'low = mid + 1' : 'low = mid + 1@2', `Keep the ${goLeft ? 'left' : 'right'} side. ${next(l, h)}`, [look(a, l, h, {}, l <= h ? { low: l, high: h } : {})], { low: l, high: h, x });
  }
  r.add('return -1', `The range is empty. ${x} is not in the array.`, [row(a, span(0, a.length - 1, 'dim'))], { ans: -1 });
  return r.frames;
};

const rotatedDups = ({ arr, x }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int low = 0, high = n - 1', `A sorted array with repeats, rotated at one point. Is ${x} in it?`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h, x });
  while (l <= h) {
    const m = l + Math.floor((h - l) / 2);
    const ptr = { low: l, mid: m, high: h };
    r.add('int mid = low', `mid = ${m}, holding ${a[m]}.`, [look(a, l, h, { [m]: 'active' }, ptr)], { ...ptr, x });
    if (a[m] === x) {
      r.add('return true', `Found ${x} at index ${m}: true.`, [row(a, { [m]: 'done' }, { mid: m })], { mid: m, ans: true });
      return r.frames;
    }
    if (a[l] === a[m] && a[m] === a[h]) {
      r.add('else if (arr[low] == arr[mid] && arr[mid] == arr[high])', `arr[low], arr[mid] and arr[high] are all ${a[m]}, so there is no telling which half is sorted.`, [look(a, l, h, { [l]: 'compare', [m]: 'active', [h]: 'compare' }, ptr)], { ...ptr, x });
      l++;
      r.add('low++', `None of them is ${x}. Drop the low end.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h, x });
      h--;
      r.add('high--', `Drop the high end too. ${next(l, h)}`, [look(a, l, h, {}, l <= h ? { low: l, high: h } : {})], { low: l, high: h, x });
      continue;
    }
    const leftSorted = a[m] >= a[l];
    const half: [number, number] = leftSorted ? [l, m] : [m, h];
    const inside = a[half[0]] <= x && x <= a[half[1]];
    r.add(leftSorted ? 'else if (arr[mid] >= arr[low])' : 'if (arr[mid] <= x && arr[high] >= x)', `Indices ${half[0]}..${half[1]} are the sorted half. Is ${x} between ${a[half[0]]} and ${a[half[1]]}? ${inside ? 'Yes.' : 'No.'}`, [row(a, live(a.length, l, h, { ...span(half[0], half[1], 'mark'), [m]: 'active' }), ptr, half)], { ...ptr, x });
    const goLeft = leftSorted ? inside : !inside;
    if (goLeft) h = m - 1;
    else l = m + 1;
    r.add(goLeft ? (leftSorted ? 'high = mid - 1' : 'high = mid - 1@2') : leftSorted ? 'low = mid + 1' : 'low = mid + 1@2', `Keep the ${goLeft ? 'left' : 'right'} side. ${next(l, h)}`, [look(a, l, h, {}, l <= h ? { low: l, high: h } : {})], { low: l, high: h, x });
  }
  r.add('return false', `The range is empty. ${x} is not in the array: false.`, [row(a, span(0, a.length - 1, 'dim'))], { ans: false });
  return r.frames;
};

const rotatedMin = ({ arr }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int low = 0, high = n - 1', 'A sorted array rotated at one point. The smallest value sits right after the drop.', [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
  while (l < h) {
    const m = l + Math.floor((h - l) / 2);
    const ptr = { low: l, mid: m, high: h };
    r.add('int mid = low', `mid = ${m} holds ${a[m]}. Compare it with arr[high] = ${a[h]}.`, [look(a, l, h, { [m]: 'active', [h]: 'compare' }, ptr)], ptr);
    if (a[m] > a[h]) {
      const old = [a[m], a[h]];
      l = m + 1;
      r.add('low = mid + 1', `${old[0]} > ${old[1]}: mid is in the higher run, so the drop, and the minimum, is right of mid.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    } else {
      const old = [a[m], a[h]];
      h = m;
      r.add('high = mid;', `${old[0]} ≤ ${old[1]}: mid..high is sorted, so the minimum is mid or left of it.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    }
  }
  r.add('return arr[low]', `low and high meet at index ${l}. The minimum is ${a[l]}.`, [row(a, { [l]: 'done' }, { low: l })], { low: l, ans: a[l] });
  return r.frames;
};

const singleElement = ({ arr }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const n = a.length;
  let l = 0;
  let h = n - 1;
  r.add('int low = 0, high = n - 1', 'Every value appears twice except one. Before the single value, each pair starts at an even index; after it, at an odd one.', [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
  while (l < h) {
    let m = l + Math.floor((h - l) / 2);
    r.add('int mid = low', `mid = ${m}.`, [look(a, l, h, { [m]: 'active' }, { low: l, mid: m, high: h })], { low: l, mid: m, high: h });
    if (m & 1) {
      m--;
      r.add('mid--', `${m + 1} is odd. Step back to ${m}, the even index where a pair should start.`, [look(a, l, h, { [m]: 'active' }, { low: l, mid: m, high: h })], { low: l, mid: m, high: h });
    }
    const intact = m < n - 1 && a[m] === a[m + 1];
    if (intact) {
      l = m + 2;
      r.add('low = mid + 2', `arr[${m}] = arr[${m + 1}] = ${a[m]}: this pair is in step, so the single value is further right. ${next(l, h)}`, [look(a, l, h, { [m]: 'compare', [m + 1]: 'compare' }, { low: l, high: h })], { low: l, high: h });
    } else {
      h = m;
      r.add('high = mid;', `arr[${m}] = ${a[m]} but arr[${m + 1}] = ${a[m + 1]}: the pairing is already out of step. The single value is at ${m} or left of it.`, [look(a, l, h, { [m]: 'compare' }, { low: l, high: h })], { low: l, high: h });
    }
  }
  r.add('return arr[low]', `low and high meet at index ${l}. ${a[l]} has no partner.`, [row(a, { [l]: 'done' }, { low: l })], { low: l, ans: a[l] });
  return r.frames;
};

const kthRotation = ({ arr }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int low = 0, high = n - 1', 'The number of rotations equals the index of the smallest value.', [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
  while (l < h) {
    const m = l + Math.floor((h - l) / 2);
    const ptr = { low: l, mid: m, high: h };
    r.add('int mid = low', `mid = ${m}, holding ${a[m]}.`, [look(a, l, h, { [m]: 'active' }, ptr)], ptr);
    if (a[l] < a[h]) {
      r.add('return low;', `arr[low] = ${a[l]} < arr[high] = ${a[h]}: low..high has no drop, so its first index, ${l}, holds the minimum. Rotated ${plural(l, 'time')}.`, [row(a, { ...span(l, h, 'mark'), [l]: 'done' }, { low: l })], { low: l, ans: l });
      return r.frames;
    }
    const lowVal = a[l];
    if (a[m] < lowVal) {
      h = m;
      r.add('high = mid;', `${a[m]} < arr[low] = ${lowVal}: the drop is at mid or before it.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    } else {
      l = m + 1;
      r.add('low = mid + 1', `${a[m]} ≥ arr[low] = ${lowVal}: mid is still in the higher run, so the drop is after it.`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    }
  }
  r.add('return low;@2', `low and high meet at index ${l}, which holds the minimum ${a[l]}. Rotated ${plural(l, 'time')}.`, [row(a, { [l]: 'done' }, { low: l })], { low: l, ans: l });
  return r.frames;
};

const peak = ({ arr }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let l = 0;
  let h = a.length - 1;
  r.add('int low = 0, high = n - 1', 'A peak is bigger than both neighbours; anything outside the array counts as minus infinity.', [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
  while (l < h) {
    const m = l + Math.floor((h - l) / 2);
    r.add('int mid = low', `mid = ${m}. Compare arr[mid] = ${a[m]} with its right neighbour, ${a[m + 1]}.`, [look(a, l, h, { [m]: 'active', [m + 1]: 'compare' }, { low: l, mid: m, high: h })], { low: l, mid: m, high: h });
    if (a[m] < a[m + 1]) {
      const old = [a[m], a[m + 1]];
      l = m + 1;
      r.add('low = mid + 1', `${old[0]} < ${old[1]}: uphill to the right, so a peak lies past mid. ${next(l, h)}`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    } else {
      const old = [a[m], a[m + 1]];
      h = m;
      r.add('high = mid;', `${old[0]} > ${old[1]}: downhill to the right, so mid or something left of it is a peak. ${next(l, h)}`, [look(a, l, h, {}, { low: l, high: h })], { low: l, high: h });
    }
  }
  r.add('return low', `low and high meet at index ${l}. ${a[l]} is a peak.`, [row(a, { [l]: 'done' }, { low: l })], { low: l, ans: l });
  return r.frames;
};

// ---------- 2D arrays ----------

const rowMaxOnes = ({ m: mat }: Args) => {
  const r = new Rec();
  const cols = mat[0].length;
  let ansRow = -1;
  let maxOnes = 0;
  const g = (extra: Tones = {}) => grid(mat, { ...(ansRow >= 0 ? cellsWhere(mat, (_, i) => i === ansRow, 'mark') : {}), ...extra });
  const inRow = (i: number, lo: number, hi: number, mid?: number): Tones => cellsWhere(mat, (_, x, j) => x === i && (j < lo || j > hi || j === mid), 'dim');
  r.add('int ansRow = -1, maxOnes = 0', 'Each row is sorted: 0s, then 1s. Find the row with the most 1s by searching each row for its first 1.', [g()], { ansRow, maxOnes });
  for (let i = 0; i < mat.length; i++) {
    const rowv: number[] = mat[i];
    r.add('int ones = countOnes(mat[i])', `Row ${i}: binary search for its first 1.`, [g(cellsWhere(mat, (_, x) => x === i, 'active'))], { i, ansRow, maxOnes });
    let low = 0;
    let high = cols - 1;
    r.add('int low = 0, high = m - 1', `Search columns ${low}..${high} of row ${i}.`, [g(inRow(i, low, high))], { i, low, high });
    while (low < high) {
      const mid = low + Math.floor((high - low) / 2);
      r.add('int mid = low', `mid = ${mid}: row[${mid}] = ${rowv[mid]}.`, [g({ ...inRow(i, low, high), [`${i},${mid}`]: 'active' })], { i, low, mid, high });
      if (rowv[mid] === 1) {
        high = mid;
        r.add('high = mid;', `It is a 1, so the first 1 is at column ${mid} or left of it.`, [g(inRow(i, low, high))], { i, low, high });
      } else {
        low = mid + 1;
        r.add('low = mid + 1;', 'It is a 0, so the first 1 is further right.', [g(inRow(i, low, high))], { i, low, high });
      }
    }
    const ones = rowv[low] === 1 ? cols - low : 0;
    r.add('return row[low] == 1 ? m - low : 0', ones ? `The first 1 is at column ${low}, so row ${i} has ${cols} - ${low} = ${ones}.` : `row[${low}] is 0, so row ${i} has no 1s.`, [g(cellsWhere(mat, (v, x, j) => x === i && v === 1 && j >= low, 'change'))], { i, low, ones });
    r.add('if(ones > maxOnes)', ones > maxOnes ? `${ones} > ${maxOnes}: a new best.` : `${ones} is not more than the best, ${maxOnes}${ones === maxOnes && ones ? '; a tie keeps the earlier row' : ''}.`, [g(cellsWhere(mat, (_, x) => x === i, 'active'))], { i, ones, ansRow, maxOnes });
    if (ones > maxOnes) {
      maxOnes = ones;
      ansRow = i;
      r.add('maxOnes = ones', `Row ${i} is the best so far, with ${ones}.`, [g()], { i, ansRow, maxOnes });
    }
  }
  r.add('return ansRow', ansRow < 0 ? 'No row has a 1: -1.' : `Row ${ansRow} has the most 1s: ${maxOnes}.`, [grid(mat, ansRow >= 0 ? cellsWhere(mat, (_, i) => i === ansRow, 'done') : {})], { ansRow, maxOnes, ans: ansRow });
  return r.frames;
};

const searchMatrix = ({ m: mat, x }: Args) => {
  const r = new Rec();
  const n = mat.length;
  const cols = mat[0].length;
  let low = 0;
  let high = n - 1;
  const rowsDim = (extra: Tones = {}) => ({ ...cellsWhere(mat, (_, i) => i < low || i > high, 'dim'), ...extra });
  r.add('int low = 0, high = n - 1', `Each row starts after the previous one ends. First find the one row that could hold ${x}.`, [grid(mat, rowsDim())], { low, high, x });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const [first, last] = [mat[mid][0], mat[mid][cols - 1]];
    r.add('int mid = low', `Row ${mid} holds ${first} to ${last}.`, [grid(mat, rowsDim(cellsWhere(mat, (_, i) => i === mid, 'mark')))], { low, mid, high, x });
    if (x >= first && x <= last) {
      r.add('if(x >= matrix[mid][0] && x <= matrix[mid][m - 1])', `${x} is between ${first} and ${last}, so only row ${mid} can hold it.`, [grid(mat, cellsWhere(mat, (_, i) => i !== mid, 'dim'))], { mid, x });
      r.add('return searchRow(matrix[mid], x)', `Binary search inside row ${mid}.`, [grid(mat, cellsWhere(mat, (_, i) => i !== mid, 'dim'))], { mid, x });
      const rw: number[] = mat[mid];
      let lo = 0;
      let hi = cols - 1;
      const inRow = (extra: Tones = {}) => ({ ...cellsWhere(mat, (_, i, j) => i !== mid || j < lo || j > hi, 'dim'), ...extra });
      r.add('int low = 0, high = row.size() - 1', `Search columns ${lo}..${hi}.`, [grid(mat, inRow())], { low: lo, high: hi, x });
      while (lo <= hi) {
        const md = lo + Math.floor((hi - lo) / 2);
        r.add('int mid = low@2', `row[${md}] = ${rw[md]}.`, [grid(mat, inRow({ [`${mid},${md}`]: 'active' }))], { low: lo, mid: md, high: hi, x });
        if (rw[md] === x) {
          r.add('return true', `Found ${x} at row ${mid}, column ${md}: true.`, [grid(mat, { [`${mid},${md}`]: 'done' })], { ans: true });
          return r.frames;
        }
        const bigger = rw[md] > x;
        if (bigger) hi = md - 1;
        else lo = md + 1;
        r.add(bigger ? 'high = mid - 1;@2' : 'low = mid + 1;@2', `${rw[md]} ${bigger ? '>' : '<'} ${x}: go ${bigger ? 'left' : 'right'}. ${next(lo, hi)}`, [grid(mat, inRow())], { low: lo, high: hi, x });
      }
      r.add('return false;@2', `${x} is not in row ${mid}.`, [grid(mat, cellsWhere(mat, () => true, 'dim'))], { x });
      r.add('return searchRow(matrix[mid], x)', `So ${x} is not in the matrix: false.`, [grid(mat, cellsWhere(mat, () => true, 'dim'))], { x, ans: false });
      return r.frames;
    }
    const lower = x > last;
    if (lower) low = mid + 1;
    else high = mid - 1;
    r.add(lower ? 'low = mid + 1;' : 'high = mid - 1;', lower ? `${x} > ${last}: it can only be in a lower row.` : `${x} < ${first}: it can only be in a higher row.`, [grid(mat, rowsDim())], { low, high, x });
  }
  r.add('return false;', `No row's range contains ${x}: false.`, [grid(mat, cellsWhere(mat, () => true, 'dim'))], { x, ans: false });
  return r.frames;
};

const searchMatrixII = ({ m: mat, x }: Args) => {
  const r = new Rec();
  const n = mat.length;
  let rw = 0;
  let col = mat[0].length - 1;
  const g = (tone: Tone = 'active') => grid(mat, { ...cellsWhere(mat, (_, i, j) => i < rw || j > col, 'dim'), ...(rw < n && col >= 0 ? { [`${rw},${col}`]: tone } : {}) });
  r.add('int row = 0, col = m - 1', 'Start at the top-right corner: the largest value in its row and the smallest in its column.', [g()], { row: rw, col, x });
  while (rw < n && col >= 0) {
    const curr = mat[rw][col];
    r.add('int curr = matrix[row][col]', `matrix[${rw}][${col}] = ${curr}.`, [g()], { row: rw, col, curr, x });
    if (curr === x) {
      r.add('return true', `Found ${x}: true.`, [grid(mat, { [`${rw},${col}`]: 'done' })], { row: rw, col, ans: true });
      return r.frames;
    }
    if (curr > x) {
      col--;
      r.add('col--', `${curr} > ${x}: everything below it in column ${col + 1} is even bigger. Drop that column.`, [g()], { row: rw, col, x });
    } else {
      rw++;
      r.add('row++', `${curr} < ${x}: everything left of it in row ${rw - 1} is even smaller. Drop that row.`, [g()], { row: rw, col, x });
    }
  }
  r.add('return false', `The walk left the matrix, so ${x} is not in it: false.`, [grid(mat, cellsWhere(mat, () => true, 'dim'))], { x, ans: false });
  return r.frames;
};

const peak2D = ({ m: mat }: Args) => {
  const r = new Rec();
  const cols = mat[0].length;
  let low = 0;
  let high = cols - 1;
  const outside = (extra: Tones = {}) => ({ ...cellsWhere(mat, (_, __, j) => j < low || j > high, 'dim'), ...extra });
  r.add('int low = 0, high = m - 1', 'Binary search over the columns. In the middle column take its largest value, then compare it with its left and right neighbours.', [grid(mat, outside())], { low, high });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `The middle column is ${mid}.`, [grid(mat, outside(cellsWhere(mat, (_, __, j) => j === mid, 'mark')))], { low, mid, high });
    let mr = 0;
    for (let i = 1; i < mat.length; i++) if (mat[i][mid] > mat[mr][mid]) mr = i;
    const cur = mat[mr][mid];
    r.add('int maxRow = maxRowInColumn(mat, mid)', `The largest value in column ${mid} is ${cur}, in row ${mr}. It already beats the cells above and below it.`, [grid(mat, outside({ ...cellsWhere(mat, (_, __, j) => j === mid, 'mark'), [`${mr},${mid}`]: 'active' }))], { low, mid, high, maxRow: mr, curr: cur });
    const left = mid === 0 ? -Infinity : mat[mr][mid - 1];
    const right = mid === cols - 1 ? -Infinity : mat[mr][mid + 1];
    const nb: Tones = { ...(mid > 0 ? { [`${mr},${mid - 1}`]: 'compare' } : {}), ...(mid < cols - 1 ? { [`${mr},${mid + 1}`]: 'compare' } : {}) };
    r.add('if(curr > left && curr > right)', `Left neighbour ${inf(left)}, right neighbour ${inf(right)}.`, [grid(mat, outside({ ...nb, [`${mr},${mid}`]: 'active' }))], { maxRow: mr, curr: cur, left: inf(left), right: inf(right) });
    if (cur > left && cur > right) {
      r.add('return { maxRow, mid }', `${cur} beats all four neighbours, so (${mr}, ${mid}) is a peak.`, [grid(mat, { [`${mr},${mid}`]: 'done' })], { maxRow: mr, mid, ans: `${mr}, ${mid}` });
      return r.frames;
    }
    if (left > cur) {
      high = mid - 1;
      r.add('high = mid - 1', `${left} > ${cur}: climb left. A peak must exist in columns ${low}..${high}.`, [grid(mat, outside())], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1', `${right} > ${cur}: climb right. A peak must exist in columns ${low}..${high}.`, [grid(mat, outside())], { low, high });
    }
  }
  r.add('return { -1, -1 }', 'Unreachable for a valid grid: every grid has a peak.', [grid(mat)], { ans: '-1, -1' });
  return r.frames;
};

const matrixMedian = ({ m: mat }: Args) => {
  const r = new Rec();
  const n = mat.length;
  const cols = mat[0].length;
  const required = Math.floor((n * cols) / 2) + 1;
  r.add('int required = (n * m) / 2 + 1', `${n * cols} values in all. The median is the smallest value with at least ${required} values ≤ it.`, [grid(mat)], { required });
  let low = Math.min(...mat.map((x: number[]) => x[0]));
  let high = Math.max(...mat.map((x: number[]) => x[cols - 1]));
  const top = high;
  r.add('high = max(high, mat[i][m - 1])', `The median lies between the smallest first value, ${low}, and the largest last value, ${high}.`, [grid(mat), space(low, high, top)], { low, high, required });
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try mid = ${mid}.`, [grid(mat), space(low, high, top, mid)], { low, mid, high });
    const counts = mat.map((x: number[]) => x.filter((v) => v <= mid).length);
    const count = counts.reduce((p: number, q: number) => p + q, 0);
    r.add('count += countLessEqual(mat[i], mid)', `Count the values ≤ ${mid}, one binary search per row: ${counts.join(' + ')} = ${count}.`, [grid(mat, cellsWhere(mat, (v) => v <= mid, 'mark')), space(low, high, top, mid)], { mid, count, required });
    if (count < required) {
      low = mid + 1;
      r.add('low = mid + 1;', `${count} < ${required}: too few, so the median is bigger than ${mid}.`, [grid(mat), space(low, high, top)], { low, high });
    } else {
      high = mid;
      r.add('high = mid;', `${count} ≥ ${required}: ${mid} is the median or above it.`, [grid(mat), space(low, high, top)], { low, high });
    }
  }
  r.add('return low;', `low and high meet: the median is ${low}.`, [grid(mat, cellsWhere(mat, (v) => v === low, 'done')), space(low, low, top, undefined, 'done')], { ans: low });
  return r.frames;
};

// ---------- binary search on answers ----------

const mySqrt = ({ x }: Args) => {
  const r = new Rec();
  r.add('int mySqrt(int x)', `Find the largest whole number whose square is at most ${x}.`, [space(0, x, x)], { x });
  if (x <= 1) {
    r.add('if (x <= 1) return x', `${x} is its own square root.`, [space(x, x, Math.max(x, 1), undefined, 'done')], { x, ans: x });
    return r.frames;
  }
  let low = 1;
  let high = x;
  r.add('int low = 1, high = x', `The answer is between 1 and ${x}.`, [space(low, high, x)], { low, high });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const sq = mid * mid;
    r.add('int mid = low', `mid = ${mid}, and ${mid}² = ${sq}.`, [space(low, high, x, mid)], { low, mid, high, sq });
    if (sq === x) {
      r.add('return mid', `${sq} = ${x}: a perfect square. The root is ${mid}.`, [space(mid, mid, x, undefined, 'done')], { mid, ans: mid });
      return r.frames;
    }
    if (sq < x) {
      low = mid + 1;
      r.add('low = mid + 1', `${sq} < ${x}: ${mid} fits, look for a bigger one.`, [space(low, high, x)], { low, high });
    } else {
      high = mid - 1;
      r.add('high = mid - 1', `${sq} > ${x}: ${mid} is too big.`, [space(low, high, x)], { low, high });
    }
  }
  r.add('return high', `low passed high. ${high} is the last value whose square, ${high * high}, is ≤ ${x}.`, [space(high, high, x, undefined, 'done')], { low, high, ans: high });
  return r.frames;
};

const nthRoot = ({ n, m }: Args) => {
  const r = new Rec();
  r.add('int nthRoot(int n, int m)', `Find a whole number whose ${n}th power is exactly ${m}, or -1 if there is none.`, [space(0, m, m)], { n, m });
  if (m === 0) {
    r.add('if (m == 0) return 0', `0 to any power is 0, so the root is 0.`, [space(0, 0, 1, undefined, 'done')], { ans: 0 });
    return r.frames;
  }
  let low = 1;
  let high = m;
  r.add('int low = 1, high = m', `The root is between 1 and ${m}.`, [space(low, high, m)], { low, high });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try mid = ${mid}.`, [space(low, high, m, mid)], { low, mid, high });
    let power = 1;
    let stopped = 0;
    for (let i = 1; i <= n; i++) {
      if (power > Math.floor(m / mid)) {
        power = m + 1;
        stopped = i;
        break;
      }
      power *= mid;
    }
    if (stopped) r.add('power = (long long)m + 1', `After ${plural(stopped - 1, 'multiplication')}, one more by ${mid} would pass ${m}. Stop early: ${mid}^${n} > ${m}.`, [space(low, high, m, mid)], { mid, power: `> ${m}` });
    else r.add('power *= mid', `${mid}^${n} = ${power}.`, [space(low, high, m, mid)], { mid, power });
    if (power === m) {
      r.add('return mid', `${mid}^${n} = ${m} exactly. The root is ${mid}.`, [space(mid, mid, m, undefined, 'done')], { mid, ans: mid });
      return r.frames;
    }
    if (power > m) {
      high = mid - 1;
      r.add('high = mid - 1', `Too big, so try smaller roots.`, [space(low, high, m)], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1', `${power} < ${m}: too small, so try bigger roots.`, [space(low, high, m)], { low, high });
    }
  }
  r.add('return -1', `No whole number works: ${m} is not a perfect ${n}th power. Return -1.`, [space(1, 0, m)], { ans: -1 });
  return r.frames;
};

const koko = ({ arr, h }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let low = 1;
  r.add('int low = 1', `Find the slowest eating speed that finishes every pile within ${h} hours.`, [row(a, {}, {}, undefined, 'piles')], { h });
  let high = Math.max(...a);
  const top = high;
  r.add('int high = *max_element', `At speed ${high}, the biggest pile, every pile takes one hour. So the answer is between 1 and ${high}.`, [row(a, {}, {}, undefined, 'piles'), space(low, high, top)], { low, high, h });
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try speed ${mid}.`, [row(a, {}, {}, undefined, 'piles'), space(low, high, top, mid)], { low, mid, high });
    const hrs = a.map((p) => Math.ceil(p / mid));
    const count = hrs.reduce((p, q) => p + q, 0);
    r.add('count += ceil((double)i / mid)', `Hours per pile at speed ${mid}: ${hrs.join(' + ')} = ${count}.`, [row(a, {}, {}, undefined, 'piles'), out('hours per pile', hrs), space(low, high, top, mid)], { mid, count, h });
    if (count <= h) {
      high = mid;
      r.add('high = mid;', `${count} ≤ ${h}: fast enough. Try slower.`, [row(a, {}, {}, undefined, 'piles'), space(low, high, top)], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1;', `${count} > ${h}: too slow.`, [row(a, {}, {}, undefined, 'piles'), space(low, high, top)], { low, high });
    }
  }
  r.add('return low', `low and high meet: the slowest speed that works is ${low}.`, [row(a, {}, {}, undefined, 'piles'), out('hours per pile', a.map((p) => Math.ceil(p / low))), space(low, low, top, undefined, 'done')], { ans: low });
  return r.frames;
};

const bouquets = ({ arr, m, k }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const n = a.length;
  r.add('if ((long long)m * k > n)', `${plural(m, 'bouquet')} of ${k} adjacent flowers need ${m * k} flowers; there ${n === 1 ? 'is' : 'are'} ${n}.`, [row(a, {}, {}, undefined, 'bloom day')], { m, k, n });
  if (m * k > n) {
    r.add('return -1', 'Not enough flowers, even if all of them bloom: -1.', [row(a, span(0, n - 1, 'dim'), {}, undefined, 'bloom day')], { ans: -1 });
    return r.frames;
  }
  let low = 1;
  let high = Math.max(...a);
  const top = high;
  r.add('int low = 1, high = *max_element', `By day ${high} everything has bloomed, so the answer is between 1 and ${high}.`, [row(a, {}, {}, undefined, 'bloom day'), space(low, high, top)], { low, high });
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try day ${mid}.`, [row(a, {}, {}, undefined, 'bloom day'), space(low, high, top, mid)], { low, mid, high });
    const tones: Tones = {};
    let c = 0;
    let b = 0;
    a.forEach((d, i) => {
      if (d <= mid) {
        c++;
        tones[i] = 'mark';
        if (c === k) {
          b++;
          for (let j = i - k + 1; j <= i; j++) tones[j] = b % 2 ? 'done' : 'change';
          c = 0;
        }
      } else {
        c = 0;
        tones[i] = 'dim';
      }
    });
    r.add('for (int i : arr)', `By day ${mid}, the bloomed flowers (lit) form ${plural(b, 'bouquet')} of ${k} adjacent ones.`, [row(a, tones, {}, undefined, 'bloom day'), space(low, high, top, mid)], { mid, bouquets: b, m });
    if (b >= m) {
      high = mid;
      r.add('high = mid;', `${b} ≥ ${m}: enough. Try an earlier day.`, [row(a, {}, {}, undefined, 'bloom day'), space(low, high, top)], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1;', `${b} < ${m}: too early.`, [row(a, {}, {}, undefined, 'bloom day'), space(low, high, top)], { low, high });
    }
  }
  r.add('return low', `low and high meet: day ${low} is the first day with ${plural(m, 'bouquet')}.`, [row(a, where(a, (d) => d <= low, 'done'), {}, undefined, 'bloom day'), space(low, low, top, undefined, 'done')], { ans: low });
  return r.frames;
};

const smallestDivisor = ({ arr, threshold: t }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  r.add('int smallestDivisor', `Find the smallest divisor for which the rounded-up quotients add up to at most ${t}.`, [row(a)], { threshold: t });
  let low = 1;
  let high = Math.max(...a);
  const top = high;
  r.add('int low = 1, high = *max_element', `Dividing by ${high}, the biggest value, makes every quotient 1. So the answer is between 1 and ${high}.`, [row(a), space(low, high, top)], { low, high });
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try divisor ${mid}.`, [row(a), space(low, high, top, mid)], { low, mid, high });
    const q = a.map((v) => Math.ceil(v / mid));
    const sum = q.reduce((p, x) => p + x, 0);
    r.add('sum += ceil((double)num / mid)', `Rounded-up quotients: ${q.join(' + ')} = ${sum}.`, [row(a), out('quotients', q), space(low, high, top, mid)], { mid, sum, threshold: t });
    if (sum <= t) {
      high = mid;
      r.add('high = mid;', `${sum} ≤ ${t}: big enough. Try a smaller divisor.`, [row(a), space(low, high, top)], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1;', `${sum} > ${t}: too small.`, [row(a), space(low, high, top)], { low, high });
    }
  }
  r.add('return low', `low and high meet: the smallest divisor that works is ${low}.`, [row(a), out('quotients', a.map((v) => Math.ceil(v / low))), space(low, low, top, undefined, 'done')], { ans: low });
  return r.frames;
};

const ship = ({ arr, days }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  let low = Math.max(...a);
  r.add('int low = *max_element', `The ship must at least carry the heaviest package, ${low}.`, [row(a, {}, {}, undefined, 'weights')], { low, days });
  let high = a.reduce((p, q) => p + q, 0);
  const top = high;
  r.add('int high = accumulate', `A capacity of ${high}, everything at once, always works. The answer is between ${low} and ${high}.`, [row(a, {}, {}, undefined, 'weights'), space(low, high, top)], { low, high, days });
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try capacity ${mid}.`, [row(a, {}, {}, undefined, 'weights'), space(low, high, top, mid)], { low, mid, high });
    const p = pack(a, mid);
    r.add('for (int weight : weights)', `Loading in order with capacity ${mid} takes ${plural(p.loads.length, 'day')}: ${p.loads.join(', ')}.`, [row(a, p.tones, {}, undefined, 'weights (shaded by day)'), out('load per day', p.loads), space(low, high, top, mid)], { mid, daysNeeded: p.loads.length, days });
    if (p.loads.length <= days) {
      high = mid;
      r.add('high = mid;', `${p.loads.length} ≤ ${days}: enough. Try a smaller ship.`, [row(a, {}, {}, undefined, 'weights'), space(low, high, top)], { low, high });
    } else {
      low = mid + 1;
      r.add('low = mid + 1;', `${p.loads.length} > ${days}: too small.`, [row(a, {}, {}, undefined, 'weights'), space(low, high, top)], { low, high });
    }
  }
  const p = pack(a, high);
  r.add('return high', `low and high meet: the smallest capacity is ${high}.`, [row(a, p.tones, {}, undefined, 'weights (shaded by day)'), out('load per day', p.loads), space(high, high, top, undefined, 'done')], { ans: high });
  return r.frames;
};

const kthMissing = ({ arr, k }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  const miss = a.map((v, i) => v - (i + 1));
  const views = (lo: number, hi: number, extra: Tones = {}, ptr: Record<string, number> = {}): View[] => [look(a, lo, hi, extra, ptr), row(miss, live(a.length, lo, hi, extra), {}, undefined, 'missing before arr[i]')];
  let low = 0;
  let high = a.length - 1;
  r.add('int low = 0, high = n - 1', `Before arr[i], arr[i] - (i + 1) positive numbers are missing. Find where that count reaches ${k}.`, views(low, high, {}, { low, high }), { low, high, k });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int missing = arr[mid] - (mid + 1)', `mid = ${mid}: arr[${mid}] = ${a[mid]}, so ${plural(miss[mid], 'number')} ${miss[mid] === 1 ? 'is' : 'are'} missing before it.`, views(low, high, { [mid]: 'active' }, { low, mid, high }), { low, mid, high, missing: miss[mid], k });
    if (miss[mid] < k) {
      low = mid + 1;
      r.add('low = mid + 1', `${miss[mid]} < ${k}: the ${k}th missing number comes after arr[${mid}]. ${next(low, high)}`, views(low, high, {}, { low, high }), { low, high });
    } else {
      high = mid - 1;
      r.add('high = mid - 1', `${miss[mid]} ≥ ${k}: it comes before arr[${mid}]. ${next(low, high)}`, views(low, high, {}, { low, high }), { low, high });
    }
  }
  r.add('return low + k', `low = ${low}: ${plural(low, 'array value')} ${low === 1 ? 'is' : 'are'} below the answer, so it is ${low} + ${k} = ${low + k}.`, [row(a, span(0, low - 1, 'mark')), row(miss, span(0, low - 1, 'mark'), {}, undefined, 'missing before arr[i]')], { low, ans: low + k });
  return r.frames;
};

const cows = ({ arr, k }: Args) => {
  const r = new Rec();
  const s = [...(arr as number[])].sort((x, y) => x - y);
  const n = s.length;
  r.add('sort(stalls.begin(), stalls.end())', `Sort the stalls: ${s.join(', ')}. Place ${k} cows so the closest two are as far apart as possible.`, [row(s, {}, {}, undefined, 'stalls')], { k });
  let low = 1;
  let high = s[n - 1] - s[0];
  const top = high;
  r.add('int low = 1, high = stalls[n - 1] - stalls[0]', `The smallest gap is between 1 and ${high}, the distance from the first stall to the last.`, [row(s, {}, {}, undefined, 'stalls'), space(low, high, top)], { low, high });
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add('int mid = low', `Try a minimum distance of ${mid}.`, [row(s, {}, {}, undefined, 'stalls'), space(low, high, top, mid)], { low, mid, high });
    const placed = [0];
    for (let i = 1; i < n && placed.length < k; i++) if (s[i] - s[placed.at(-1)!] >= mid) placed.push(i);
    const ok = placed.length >= k;
    const tones: Tones = Object.fromEntries(placed.map((i) => [i, ok ? 'done' : 'mark']));
    r.add('if (canPlace(stalls, mid, k))', ok ? `Placing cows greedily, each at least ${mid} after the last: all ${k} fit, at ${placed.map((i) => s[i]).join(', ')}.` : `Placing cows greedily, each at least ${mid} after the last: only ${placed.length} of ${k} fit.`, [row(s, tones, {}, undefined, 'stalls'), space(low, high, top, mid)], { mid, cows: placed.length, k });
    if (ok) {
      low = mid + 1;
      r.add('low = mid + 1', `${mid} works. Try a larger distance.`, [row(s, {}, {}, undefined, 'stalls'), space(low, high, top)], { low, high });
    } else {
      high = mid - 1;
      r.add('high = mid - 1', `${mid} is too far apart. Try smaller.`, [row(s, {}, {}, undefined, 'stalls'), space(low, high, top)], { low, high });
    }
  }
  r.add('return high', `low passed high. ${high} is the largest distance at which all ${k} cows fit.`, [row(s, {}, {}, undefined, 'stalls'), space(high, high, top, undefined, 'done')], { ans: high });
  return r.frames;
};

/** Pages, split array and painters: the same search over the largest part. */
const partition = (r: Rec, a: number[], k: number, who: string, at: { mid: string; loop: string; high: string; low: string }, label: string) => {
  let low = Math.max(...a);
  let high = a.reduce((p, q) => p + q, 0);
  const top = high;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    r.add(at.mid, `Try a largest share of ${mid}.`, [row(a, {}, {}, undefined, label), space(low, high, top, mid)], { low, mid, high });
    const p = pack(a, mid);
    r.add(at.loop, `Filling in order, no share above ${mid}, needs ${plural(p.loads.length, who)}: ${p.loads.join(', ')}.`, [row(a, p.tones, {}, undefined, `${label} (shaded by ${who})`), out(`total per ${who}`, p.loads), space(low, high, top, mid)], { mid, needed: p.loads.length, k });
    if (p.loads.length <= k) {
      high = mid;
      r.add(at.high, `${p.loads.length} ≤ ${k}: ${mid} works. Try smaller.`, [row(a, {}, {}, undefined, label), space(low, high, top)], { low, high });
    } else {
      low = mid + 1;
      r.add(at.low, `${p.loads.length} > ${k}: ${mid} is too small.`, [row(a, {}, {}, undefined, label), space(low, high, top)], { low, high });
    }
  }
  return { low, top };
};

const pages = ({ arr, k }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  r.add('int findPages', `Give each of ${k} students a run of books in order, so that the most pages anyone reads is as small as possible.`, [row(a, {}, {}, undefined, 'pages')], { k, n: a.length });
  if (k > a.length) {
    r.add('if (k > n) return -1', `${k} students but only ${plural(a.length, 'book')}: someone gets nothing, so -1.`, [row(a, span(0, a.length - 1, 'dim'), {}, undefined, 'pages')], { ans: -1 });
    return r.frames;
  }
  const lo = Math.max(...a);
  r.add('long long low = *max_element', `Someone has to read the thickest book, ${lo} pages.`, [row(a, where(a, (v) => v === lo, 'mark'), {}, undefined, 'pages')], { low: lo });
  const hi = a.reduce((p, q) => p + q, 0);
  r.add('long long high = accumulate', `One student reading all ${hi} pages always works. The answer is between ${lo} and ${hi}.`, [row(a, {}, {}, undefined, 'pages'), space(lo, hi, hi)], { low: lo, high: hi });
  const { low, top } = partition(r, a, k, 'student', { mid: 'long long mid = low', loop: 'for (int pages : books)', high: 'high = mid;', low: 'low = mid + 1;' }, 'pages');
  const p = pack(a, low);
  r.add('return low;', `low and high meet: the smallest possible maximum is ${low} pages.`, [row(a, p.tones, {}, undefined, 'pages (shaded by student)'), out('total per student', p.loads), space(low, low, top, undefined, 'done')], { ans: low });
  return r.frames;
};

const splitArray = ({ arr, k }: Args) => {
  const r = new Rec();
  const a: number[] = arr;
  r.add('int splitArray', `Split the array into ${k} runs so that the largest run sum is as small as possible.`, [row(a)], { k });
  const lo = Math.max(...a);
  r.add('long long low = *max_element', `Some run contains the biggest value, ${lo}.`, [row(a, where(a, (v) => v === lo, 'mark'))], { low: lo });
  const hi = a.reduce((p, q) => p + q, 0);
  r.add('long long high = accumulate', `One run holding everything sums to ${hi}. The answer is between ${lo} and ${hi}.`, [row(a), space(lo, hi, Math.max(hi, 1))], { low: lo, high: hi });
  const { low, top } = partition(r, a, k, 'run', { mid: 'long long mid = low', loop: 'for (int num : arr)', high: 'high = mid;', low: 'low = mid + 1;' }, 'array');
  const p = pack(a, low);
  r.add('return low;', `low and high meet: the smallest possible largest sum is ${low}.`, [row(a, p.tones, {}, undefined, 'array (shaded by run)'), out('sum per run', p.loads), space(low, low, Math.max(top, 1), undefined, 'done')], { ans: low });
  return r.frames;
};

const painters = ({ arr, painters: k, unit }: Args) => {
  const r = new Rec();
  const times = (arr as number[]).map((x) => x * unit);
  r.add('long long low = 0', `Each board takes length × ${unit} time. Split the boards in order among ${plural(k, 'painter')} so the slowest painter finishes as early as possible.`, [row(arr, {}, {}, undefined, 'board lengths')], { painters: k, unitTime: unit });
  const lo = Math.max(...times);
  const hi = times.reduce((p, q) => p + q, 0);
  r.add('high += boardTime', `Times per board: ${times.join(', ')}. The answer is between the longest board, ${lo}, and one painter doing everything, ${hi}.`, [row(times, {}, {}, undefined, 'time per board'), space(lo, hi, hi)], { low: lo, high: hi });
  const { low, top } = partition(r, times, k, 'painter', { mid: 'long long mid = low', loop: 'if (paintersNeeded <= painters)', high: 'high = mid;', low: 'low = mid + 1;' }, 'time per board');
  const p = pack(times, low);
  r.add('return low % MOD', `low and high meet: the job takes ${low}${low >= 10000003 ? `, which is ${low % 10000003} modulo 10000003` : ''}.`, [row(times, p.tones, {}, undefined, 'time per board (shaded by painter)'), out('time per painter', p.loads), space(low, low, top, undefined, 'done')], { ans: low % 10000003 });
  return r.frames;
};

const gasStation = ({ arr, k }: Args) => {
  const r = new Rec();
  const st: number[] = arr;
  const gaps = st.slice(1).map((v, i) => v - st[i]);
  const f = (x: number) => String(fix(x));
  let low = 0;
  let high = 0;
  r.add('double low = 0, high = 0', `Add ${plural(k, 'station')} anywhere so that the largest gap between neighbours is as small as possible.`, [row(st, {}, {}, undefined, 'stations'), out('gaps', gaps)], { k });
  high = Math.max(...gaps);
  const top = high;
  r.add('high = max(high, (double)(stations[i] - stations[i - 1]))', `The largest gap now is ${high}, so the answer is between 0 and ${high}. The answer can be a fraction, so the search halves a real range until it is narrower than 0.000001.`, [row(st, {}, {}, undefined, 'stations'), out('gaps', gaps, where(gaps, (g) => g === high, 'mark')), space(low, high, top)], { low, high });
  while (high - low > 1e-6) {
    const mid = low + (high - low) / 2;
    r.add('double mid = low', `Try a largest gap of ${f(mid)}.`, [row(st, {}, {}, undefined, 'stations'), space(low, high, top, mid)], { low: f(low), mid: f(mid), high: f(high) });
    const need = gaps.map((g) => Math.ceil(g / mid) - 1);
    const total = need.reduce((p, q) => p + q, 0);
    r.add('if (stationsNeeded(stations, mid) <= k)', `To bring every gap down to ${f(mid)}, the gaps need ${need.join(' + ')} = ${plural(total, 'new station')}.`, [row(st, {}, {}, undefined, 'stations'), out('stations needed per gap', need), space(low, high, top, mid)], { mid: f(mid), needed: total, k });
    if (total <= k) {
      high = mid;
      r.add('high = mid;', `${total} ≤ ${k}: ${f(mid)} is reachable. Try smaller.`, [row(st, {}, {}, undefined, 'stations'), space(low, high, top)], { low: f(low), high: f(high) });
    } else {
      low = mid;
      r.add('low = mid;', `${total} > ${k}: ${f(mid)} is too small.`, [row(st, {}, {}, undefined, 'stations'), space(low, high, top)], { low: f(low), high: f(high) });
    }
  }
  r.add('return high;', `The range is narrower than 0.000001. The smallest possible largest gap is ${f(high)}.`, [row(st, {}, {}, undefined, 'stations'), out('stations per gap', gaps.map((g) => Math.ceil(g / high) - 1)), space(high, high, top, undefined, 'done')], { ans: high });
  return r.frames;
};

/** The cut in a and b for the two-array partition searches. */
const cutViews = (a: number[], b: number[], cutA: number, cutB: number, tone: Tone = 'compare'): View[] => [
  row(a, { ...span(0, cutA - 1, 'mark'), ...(cutA > 0 ? { [cutA - 1]: tone } : {}), ...(cutA < a.length ? { [cutA]: tone } : {}) }, { aLeft: cutA - 1, aRight: cutA }, undefined, `a: ${cutA} on the left`),
  row(b, { ...span(0, cutB - 1, 'mark'), ...(cutB > 0 ? { [cutB - 1]: tone } : {}), ...(cutB < b.length ? { [cutB]: tone } : {}) }, { bLeft: cutB - 1, bRight: cutB }, undefined, `b: ${cutB} on the left`),
];

const twoArrays = (r: Rec, a: number[], b: number[], left: number, low: number, high: number) => {
  const n = a.length;
  const m = b.length;
  while (low <= high) {
    const cutA = low + Math.floor((high - low) / 2);
    const cutB = left - cutA;
    r.add('int cutA = low', `Try taking ${cutA} from a and ${left} - ${cutA} = ${cutB} from b for the left side.`, cutViews(a, b, cutA, cutB, 'mark'), { low, high, cutA, cutB });
    const aL = cutA === 0 ? -Infinity : a[cutA - 1];
    const aR = cutA === n ? Infinity : a[cutA];
    const bL = cutB === 0 ? -Infinity : b[cutB - 1];
    const bR = cutB === m ? Infinity : b[cutB];
    const ok = aL <= bR && bL <= aR;
    const vars = { cutA, cutB, aLeft: inf(aL), aRight: inf(aR), bLeft: inf(bL), bRight: inf(bR) };
    r.add('if (aLeft <= bRight && bLeft <= aRight)', `aLeft = ${inf(aL)} ≤ bRight = ${inf(bR)}? ${aL <= bR ? 'Yes' : 'No'}. bLeft = ${inf(bL)} ≤ aRight = ${inf(aR)}? ${bL <= aR ? 'Yes' : 'No'}.`, cutViews(a, b, cutA, cutB), vars);
    if (ok) return { aL, aR, bL, bR, cutA, cutB };
    if (aL > bR) {
      high = cutA - 1;
      r.add('high = cutA - 1', `${aL} > ${bR}: too many came from a. Try fewer.`, cutViews(a, b, cutA, cutB), { low, high });
    } else {
      low = cutA + 1;
      r.add('low = cutA + 1', `${bL} > ${aR}: too few came from a. Try more.`, cutViews(a, b, cutA, cutB), { low, high });
    }
  }
  return null;
};

const medianTwo = ({ a: a0, b: b0 }: Args) => {
  const r = new Rec();
  let a: number[] = a0;
  let b: number[] = b0;
  r.add('double findMedianSortedArrays', 'Find the median of both arrays together without merging them. Split the merged order into a left and a right half by choosing how many values come from each array.', [row(a, {}, {}, undefined, 'a'), row(b, {}, {}, undefined, 'b')], {});
  if (a.length > b.length) {
    r.add('return findMedianSortedArrays(b, a)', 'a is the longer one, so swap: always binary search the shorter array.', [row(b, {}, {}, undefined, 'a (was b)'), row(a, {}, {}, undefined, 'b (was a)')], {});
    [a, b] = [b, a];
  }
  const n = a.length;
  const m = b.length;
  const left = Math.floor((n + m + 1) / 2);
  r.add('int leftSize = (n + m + 1) / 2', `${n + m} values in all, so the left half holds ${left}. cutA, the number taken from a, is between 0 and ${n}.`, [row(a, {}, {}, undefined, 'a'), row(b, {}, {}, undefined, 'b')], { leftSize: left, low: 0, high: n });
  const hit = twoArrays(r, a, b, left, 0, n);
  if (!hit) {
    r.add('return 0.0', 'Unreachable for sorted input.', [], { ans: 0 });
    return r.frames;
  }
  const lmax = Math.max(hit.aL, hit.bL);
  const done = cutViews(a, b, hit.cutA, hit.cutB, 'done');
  if ((n + m) % 2 === 1) r.add('return max(aLeft, bLeft)', `Valid split. The total is odd, so the median is the largest value on the left: ${lmax}.`, done, { ans: lmax });
  else {
    const rmin = Math.min(hit.aR, hit.bR);
    r.add('return ((double)max(aLeft, bLeft) + min(aRight, bRight)) / 2.0', `Valid split. The total is even, so average the largest on the left and the smallest on the right: (${lmax} + ${rmin}) / 2 = ${(lmax + rmin) / 2}.`, done, { ans: (lmax + rmin) / 2 });
  }
  return r.frames;
};

const kthTwo = ({ a: a0, b: b0, k }: Args) => {
  const r = new Rec();
  let a: number[] = a0;
  let b: number[] = b0;
  r.add('int kthElement', `Find the value at position ${k} of both arrays merged, without merging them. The first ${k} merged values are a prefix of a plus a prefix of b.`, [row(a, {}, {}, undefined, 'a'), row(b, {}, {}, undefined, 'b')], { k });
  if (a.length > b.length) {
    r.add('return kthElement(b, a, k)', 'a is the longer one, so swap: always binary search the shorter array.', [row(b, {}, {}, undefined, 'a (was b)'), row(a, {}, {}, undefined, 'b (was a)')], { k });
    [a, b] = [b, a];
  }
  const n = a.length;
  const m = b.length;
  const low = Math.max(0, k - m);
  const high = Math.min(k, n);
  r.add('int low = max(0, k - m)', `cutA, the number taken from a, is between ${low} (b has only ${m}) and ${high} (a has ${n}, and no more than ${k} in total).`, [row(a, {}, {}, undefined, 'a'), row(b, {}, {}, undefined, 'b')], { k, low, high });
  const hit = twoArrays(r, a, b, k, low, high);
  if (!hit) {
    r.add('return -1', `k = ${k} is out of range: -1.`, [row(a, {}, {}, undefined, 'a'), row(b, {}, {}, undefined, 'b')], { ans: -1 });
    return r.frames;
  }
  const ans = Math.max(hit.aL, hit.bL);
  r.add('return max(aLeft, bLeft)', `Valid split. The ${k}th value is the largest one on the left side: ${ans}.`, cutViews(a, b, hit.cutA, hit.cutB, 'done'), { ans });
  return r.frames;
};

// ---------- input checks ----------

const sortedArr = ({ arr }: Args) => (asc(arr) ? null : sortedMsg('Array'));
const distinctSorted = ({ arr }: Args) => (rising(arr) ? null : 'Array: use distinct values in ascending order.');
const isRotated = ({ arr }: Args) => (new Set(arr).size === arr.length && drops(arr) <= 1 ? null : 'Rotated array: use distinct values in ascending order, rotated at one point.');
const isRotatedDups = ({ arr }: Args) => (drops(arr) <= 1 ? null : 'Rotated array: use values in ascending order (repeats allowed), rotated at one point.');
const onePair = ({ arr }: Args) => {
  if (!asc(arr)) return sortedMsg('Array');
  const counts = new Map<number, number>();
  for (const v of arr) counts.set(v, (counts.get(v) ?? 0) + 1);
  const c = [...counts.values()];
  return c.filter((x) => x === 1).length === 1 && c.every((x) => x <= 2) ? null : 'Array: every value twice except exactly one.';
};
const noFlat = ({ arr }: Args) => (arr.every((v: number, i: number) => !i || arr[i - 1] !== v) ? null : 'Array: neighbours must differ, or a peak may not exist.');
const binaryRows = ({ m }: Args) => (m.every((x: number[]) => asc(x)) ? null : 'Matrix: each row needs its 0s before its 1s.');
const flatSorted = ({ m }: Args) => (asc(m.flat()) ? null : 'Matrix: each row sorted, and each row starting after the previous one ends.');
const bothSorted = ({ m }: Args) => (m.every((x: number[]) => asc(x)) && m[0].every((_: number, j: number) => asc(m.map((x: number[]) => x[j]))) ? null : 'Matrix: every row and every column must be in ascending order.');
const noFlat2D = ({ m }: Args) => (m.every((x: number[], i: number) => x.every((v, j) => (j === 0 || x[j - 1] !== v) && (i === 0 || m[i - 1][j] !== v))) ? null : 'Matrix: neighbouring cells must differ.');
const oddSortedRows = ({ m }: Args) => (!m.every((x: number[]) => asc(x)) ? 'Matrix: every row must be in ascending order.' : (m.length * m[0].length) % 2 ? null : 'Matrix: use an odd number of values in all.');
const twoSorted = ({ a, b }: Args) => (!asc(a) || !asc(b) ? 'Arrays: both need their values in ascending order.' : a.length + b.length ? null : 'Arrays: give at least one value.');

// ---------- registry ----------

const g1 = 'Binary search: arrays';
const g2 = 'Binary search: matrices';
const g3 = 'Binary search on the answer';
const sorted = '1, 2, 8, 10, 10, 12, 19';

export default [
  { id: 'binary-search', title: 'Binary search', group: g1, blurb: 'Halve the range on every step', file: B1 + '01-binary_search.cpp', fns: ['int binarySearch'], check: sortedArr, build: binarySearch, inputs: [ints('arr', 'Array', '2, 5, 8, 12, 16, 23, 38, 56, 72, 91'), int('target', 'Target', '23', -99, 99)], examples: ex(['arr', 'target'], ['First value', '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', '2'], ['Last value', '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', '91'], ['Target missing', '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', '50'], ['Single value', '7', '7']) },
  { id: 'bs-floor', title: 'Floor in a sorted array', group: g1, blurb: 'Remember the last value that fits', file: B1 + '02-find_floor.cpp', fns: ['int findFloor'], check: sortedArr, build: findFloor, inputs: [ints('arr', 'Sorted array', sorted), int('x', 'x', '5', -99, 99)], examples: ex(['arr', 'x'], ['Exact match', sorted, '10'], ['Smaller than all', sorted, '0'], ['Larger than all', sorted, '25'], ['Single value', '7', '3']) },
  { id: 'bs-search-insert', title: 'Search insert position', group: g1, blurb: 'Where the value is, or where it would go', file: B1 + '03-search_insert_position.cpp', fns: ['int searchInsert'], check: distinctSorted, build: searchInsert, inputs: [ints('arr', 'Sorted array', '1, 3, 5, 6'), int('t', 'Target', '5', -99, 99)], examples: ex(['arr', 't'], ['Insert in the middle', '1, 3, 5, 6', '2'], ['Insert at the end', '1, 3, 5, 6', '7'], ['Insert at the start', '1, 3, 5, 6', '0'], ['Single value', '4', '4']) },
  { id: 'bs-floor-ceil-unsorted', title: 'Floor and ceil, unsorted', group: g1, blurb: 'One pass keeps the closest on each side', file: B1 + '04-find_floor_and_ceil_unsorted.cpp', fns: ['vector<int> getFloorAndCeil'], build: floorCeilUnsorted, inputs: [ints('arr', 'Array', '5, 6, 8, 9, 6, 5, 5, 6', { range: [0, 99] }), int('x', 'x', '7', 0, 99)], examples: ex(['arr', 'x'], ['x is in the array', '5, 6, 8, 9, 6, 5, 5, 6', '8'], ['No floor', '5, 6, 8, 9, 6, 5, 5, 6', '1'], ['No ceil', '5, 6, 8, 9, 6, 5, 5, 6', '10'], ['Single value', '4', '4']) },
  { id: 'bs-floor-ceil', title: 'Floor and ceil, sorted', group: g1, blurb: 'One search keeps both candidates', file: B1 + '05-find_floor_and_ceil.cpp', fns: ['vector<int> getFloorAndCeil'], check: sortedArr, build: floorCeilSorted, inputs: [ints('arr', 'Sorted array', sorted, { range: [0, 99] }), int('x', 'x', '5', 0, 99)], examples: ex(['arr', 'x'], ['Exact match', sorted, '10'], ['No floor', sorted, '0'], ['No ceil', sorted, '20'], ['Single value', '6', '3']) },
  { id: 'bs-ceil', title: 'Ceil in a sorted array', group: g1, blurb: 'Remember the first value that is at least x', file: B1 + '06-find_ceil.cpp', fns: ['int findCeil'], check: sortedArr, build: findCeil, inputs: [ints('arr', 'Sorted array', '1, 2, 8, 10, 11, 12, 19'), int('x', 'x', '5', -99, 99)], examples: ex(['arr', 'x'], ['Exact match', '1, 2, 8, 10, 11, 12, 19', '10'], ['Smaller than all', '1, 2, 8, 10, 11, 12, 19', '0'], ['Larger than all', '1, 2, 8, 10, 11, 12, 19', '20'], ['Single value', '3', '1']) },
  { id: 'bs-first-last', title: 'First and last position', group: g1, blurb: 'Two lower bounds bracket every copy', file: B1 + '07-first_last_position_in_sorted.cpp', fns: ['int binarySearch', 'vector<int> searchRange'], check: sortedArr, build: searchRange, inputs: [ints('arr', 'Sorted array', '5, 7, 7, 8, 8, 8, 10'), int('target', 'Target', '8', -98, 98)], examples: ex(['arr', 'target'], ['Target missing', '5, 7, 7, 8, 8, 8, 10', '6'], ['One copy', '5, 7, 7, 8, 8, 8, 10', '10'], ['All the same', '2, 2, 2, 2', '2'], ['Larger than all', '5, 7, 7, 8, 8, 8, 10', '11']) },
  { id: 'bs-count', title: 'Count occurrences', group: g1, blurb: 'Difference of two lower bounds', file: B1 + '08-count_occurences_in_sorted_array.cpp', fns: ['int binarySearch', 'int countFreq'], check: sortedArr, build: countFreq, inputs: [ints('arr', 'Sorted array', '1, 1, 2, 2, 2, 2, 3'), int('target', 'Target', '2', -98, 98)], examples: ex(['arr', 'target'], ['Target missing', '1, 1, 2, 2, 2, 2, 3', '4'], ['At the start', '1, 1, 2, 2, 2, 2, 3', '1'], ['All the same', '5, 5, 5', '5'], ['Smaller than all', '1, 1, 2, 2, 2, 2, 3', '0']) },
  { id: 'rotated-search', title: 'Search in a rotated array', group: g1, blurb: 'One half is always sorted', file: B1 + '09-search_in_rotated_sorted.cpp', fns: ['int search'], check: isRotated, build: rotated, inputs: [ints('arr', 'Rotated array', '4, 5, 6, 7, 0, 1, 2'), int('x', 'Target', '0', -99, 99)], examples: ex(['arr', 'x'], ['Not rotated', '1, 2, 3, 4, 5, 6', '5'], ['Target in the first run', '4, 5, 6, 7, 0, 1, 2', '5'], ['Target missing', '4, 5, 6, 7, 0, 1, 2', '3'], ['Single value', '1', '0']) },
  { id: 'bs-rotated-dups', title: 'Rotated search with repeats', group: g1, blurb: 'Shrink both ends when they tie with mid', file: B1 + '10-search_in_rotated_sorted_II.cpp', fns: ['bool search'], check: isRotatedDups, build: rotatedDups, inputs: [ints('arr', 'Rotated array', '2, 5, 6, 0, 0, 1, 2'), int('x', 'Target', '1', -99, 99)], examples: ex(['arr', 'x'], ['Target missing', '2, 5, 6, 0, 0, 1, 2', '3'], ['Ends tie with mid', '1, 0, 1, 1, 1', '0'], ['All the same', '3, 3, 3, 3', '2'], ['Not rotated', '1, 2, 2, 3, 4', '4']) },
  { id: 'bs-rotated-min', title: 'Minimum in a rotated array', group: g1, blurb: 'Compare mid with the right end', file: B1 + '11-find_minimum_in_rotated_sorted.cpp', fns: ['int findMin(vector'], check: isRotated, build: rotatedMin, inputs: [ints('arr', 'Rotated array', '4, 5, 6, 7, 0, 1, 2')], examples: ex(['arr'], ['Not rotated', '1, 2, 3, 4, 5'], ['Rotated by one', '5, 1, 2, 3, 4'], ['Minimum at the end', '2, 3, 4, 5, 1'], ['Single value', '9']) },
  { id: 'bs-single', title: 'Single element in a sorted array', group: g1, blurb: 'Pairs shift from even to odd starts', file: B1 + '12-single_element_in_sorted.cpp', fns: ['int singleNonDuplicate('], check: onePair, build: singleElement, inputs: [ints('arr', 'Sorted array', '1, 1, 2, 3, 3, 4, 4, 8, 8', { max: 13 })], examples: ex(['arr'], ['Single at the start', '1, 2, 2, 3, 3'], ['Single at the end', '1, 1, 2, 2, 3'], ['Only one value', '7'], ['Near the middle', '3, 3, 7, 7, 10, 11, 11']) },
  { id: 'bs-rotation-count', title: 'Count rotations', group: g1, blurb: 'The index of the minimum', file: B1 + '13-find_kth_rotation.cpp', fns: ['int findKRotation('], check: isRotated, build: kthRotation, inputs: [ints('arr', 'Rotated array', '5, 6, 7, 1, 2, 3, 4')], examples: ex(['arr'], ['Not rotated', '1, 2, 3, 4'], ['Rotated by one', '4, 1, 2, 3'], ['Drop near the end', '2, 3, 4, 5, 6, 1'], ['Single value', '3']) },
  { id: 'bs-peak', title: 'Find a peak element', group: g1, blurb: 'Walk uphill by halves', file: B1 + '14-find_peak_element.cpp', fns: ['int findPeakElement('], check: noFlat, build: peak, inputs: [ints('arr', 'Array', '1, 2, 1, 3, 5, 6, 4')], examples: ex(['arr'], ['Rising', '1, 2, 3, 4, 5'], ['Falling', '5, 4, 3, 2, 1'], ['Valley in the middle', '3, 1, 4'], ['Single value', '3']) },

  { id: 'bs-row-max-ones', title: 'Row with the most 1s', group: g2, blurb: 'Find each row\'s first 1 by halves', file: B2 + '01-row_with_max_ones.cpp', fns: ['int countOnes', 'int rowWithMax1s'], check: binaryRows, build: rowMaxOnes, inputs: [rows('m', 'Matrix of 0s and 1s', '0, 1, 1, 1; 0, 0, 1, 1; 1, 1, 1, 1; 0, 0, 0, 0', [0, 1])], examples: ex(['m'], ['No ones', '0, 0; 0, 0'], ['Tie keeps the first', '0, 1, 1; 0, 1, 1; 0, 0, 1'], ['One row', '0, 0, 1'], ['All ones', '1, 1; 1, 1']) },
  { id: 'bs-matrix', title: 'Search a sorted matrix', group: g2, blurb: 'Find the row, then search inside it', file: B2 + '02-search_in_2D_matrix.cpp', fns: ['bool searchMatrix', 'bool searchRow'], check: flatSorted, build: searchMatrix, inputs: [rows('m', 'Matrix', '1, 3, 5, 7; 10, 11, 16, 20; 23, 30, 34, 60', [-99, 99], { max: 5, cols: [1, 6] }), int('x', 'Target', '3', -99, 99)], examples: ex(['m', 'x'], ['Target missing', '1, 3, 5, 7; 10, 11, 16, 20; 23, 30, 34, 60', '13'], ['Last value', '1, 3, 5, 7; 10, 11, 16, 20; 23, 30, 34, 60', '60'], ['Smaller than all', '1, 3, 5, 7; 10, 11, 16, 20; 23, 30, 34, 60', '0'], ['One row', '1, 4, 9', '9']) },
  { id: 'bs-matrix-ii', title: 'Search a row and column sorted matrix', group: g2, blurb: 'Walk from the top-right corner', file: B2 + '03-search_in_2D_matrix_II.cpp', fns: ['bool searchMatrix'], check: bothSorted, build: searchMatrixII, inputs: [rows('m', 'Matrix', '1, 4, 7, 11; 2, 5, 8, 12; 3, 6, 9, 16; 10, 13, 14, 17', [-99, 99], { max: 5, cols: [1, 6] }), int('x', 'Target', '5', -99, 99)], examples: ex(['m', 'x'], ['Target missing', '1, 4, 7, 11; 2, 5, 8, 12; 3, 6, 9, 16; 10, 13, 14, 17', '15'], ['Top-right corner', '1, 4, 7, 11; 2, 5, 8, 12; 3, 6, 9, 16; 10, 13, 14, 17', '11'], ['Bottom-left corner', '1, 4, 7, 11; 2, 5, 8, 12; 3, 6, 9, 16; 10, 13, 14, 17', '10'], ['Larger than all', '1, 4, 7, 11; 2, 5, 8, 12; 3, 6, 9, 16; 10, 13, 14, 17', '20']) },
  { id: 'bs-peak-2d', title: 'Find a peak in a grid', group: g2, blurb: 'Column maximum, then climb sideways', file: B2 + '04-find_peak_element_II.cpp', fns: ['vector<int> findPeakGrid', 'int maxRowInColumn'], check: noFlat2D, build: peak2D, inputs: [rows('m', 'Grid', '10, 20, 15; 21, 30, 14; 7, 16, 32', [-99, 99], { max: 5, cols: [1, 6] })], examples: ex(['m'], ['One cell', '5'], ['One row', '1, 3, 2, 5, 4'], ['One column', '1; 3; 2'], ['Rising to the right', '1, 2, 3; 4, 5, 6']) },
  { id: 'bs-matrix-median', title: 'Median of a row-sorted matrix', group: g2, blurb: 'Search values, count by rows', file: B2 + '05-median_in_row_sorted_matrix.cpp', fns: ['int median', 'int countLessEqual'], check: oddSortedRows, build: matrixMedian, inputs: [rows('m', 'Matrix', '1, 3, 5; 2, 6, 9; 3, 6, 9', [0, 99], { max: 5, cols: [1, 7] })], examples: ex(['m'], ['One row', '1, 2, 3, 4, 5'], ['One column', '1; 3; 2'], ['Repeated values', '1, 1, 2; 2, 2, 3; 3, 3, 3'], ['Single value', '7']) },

  { id: 'bs-sqrt', title: 'Square root', group: g3, blurb: 'Largest number whose square fits', file: B3 + '01-sqrt.cpp', fns: ['int mySqrt'], build: mySqrt, inputs: [int('x', 'x', '28', 0, 1000)], examples: ex(['x'], ['Perfect square', '49'], ['Zero', '0'], ['One', '1'], ['Just below a square', '63']) },
  { id: 'bs-nth-root', title: 'Nth root', group: g3, blurb: 'Stop multiplying once it passes m', file: B3 + '02-nth_root_of_m.cpp', fns: ['int nthRoot'], build: nthRoot, inputs: [int('n', 'n', '3', 1, 10), int('m', 'm', '27', 0, 1000)], examples: ex(['n', 'm'], ['No whole root', '4', '69'], ['First power', '1', '7'], ['m is zero', '3', '0'], ['Square root', '2', '16']) },
  { id: 'bs-koko', title: 'Koko eating bananas', group: g3, blurb: 'Slowest speed that still finishes', file: B3 + '03-koko_eating_bananas.cpp', fns: ['int minEatingSpeed'], check: ({ arr, h }) => (h >= arr.length ? null : 'Hours: at least one hour per pile is needed.'), build: koko, inputs: [ints('arr', 'Piles', '3, 6, 7, 11', { max: 8, range: [1, 99] }), int('h', 'Hours', '8', 1, 60)], examples: ex(['arr', 'h'], ['One hour per pile', '30, 11, 23, 4, 20', '5'], ['One spare hour', '30, 11, 23, 4, 20', '6'], ['One pile', '10', '3'], ['Plenty of time', '3, 6, 7, 11', '27']) },
  { id: 'bs-bouquets', title: 'Minimum days for bouquets', group: g3, blurb: 'First day with enough adjacent blooms', file: B3 + '04-min_days_for_m_bouquets.cpp', fns: ['int minDays'], build: bouquets, inputs: [ints('arr', 'Bloom days', '1, 10, 3, 10, 2', { range: [1, 99] }), int('m', 'Bouquets m', '3', 1, 12), int('k', 'Flowers each k', '1', 1, 12)], examples: ex(['arr', 'm', 'k'], ['Not enough flowers', '1, 10, 3, 10, 2', '3', '2'], ['Runs of three', '7, 7, 7, 7, 12, 7, 7', '2', '3'], ['One flower', '5', '1', '1'], ['Two pairs', '1, 10, 3, 10, 2', '2', '2']) },
  { id: 'bs-divisor', title: 'Smallest divisor under a threshold', group: g3, blurb: 'Smallest divisor that keeps the sum low', file: B3 + '05-smallest_divisor_given_threshold.cpp', fns: ['int smallestDivisor'], check: ({ arr, threshold }) => (threshold >= arr.length ? null : 'Threshold: every quotient is at least 1, so use at least as many as there are values.'), build: smallestDivisor, inputs: [ints('arr', 'Values', '1, 2, 5, 9', { max: 8, range: [1, 99] }), int('threshold', 'Threshold', '6', 1, 99)], examples: ex(['arr', 'threshold'], ['Tight threshold', '44, 22, 33, 11, 1', '5'], ['Loose threshold', '1, 2, 5, 9', '17'], ['One value', '7', '2'], ['Equal values', '6, 6, 6', '6']) },
  { id: 'bs-ship', title: 'Ship packages within D days', group: g3, blurb: 'Smallest capacity that meets the deadline', file: B3 + '06-ship_within_d_days.cpp', fns: ['int shipWithinDays'], build: ship, inputs: [ints('arr', 'Weights', '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', { max: 10, range: [1, 50] }), int('days', 'Days', '5', 1, 10)], examples: ex(['arr', 'days'], ['Three days', '3, 2, 2, 4, 1, 4', '3'], ['Four days', '1, 2, 3, 1, 1', '4'], ['One day', '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', '1'], ['One package', '7', '2']) },
  { id: 'bs-kth-missing', title: 'Kth missing positive number', group: g3, blurb: 'Count the gaps before each value', file: B3 + '07-kth_missing_positive_number.cpp', fns: ['int findKthPositive'], check: ({ arr }) => (rising(arr) && arr[0] >= 1 ? null : 'Array: use distinct positive values in ascending order.'), build: kthMissing, inputs: [ints('arr', 'Array', '2, 3, 4, 7, 11', { range: [1, 60] }), int('k', 'k', '5', 1, 30)], examples: ex(['arr', 'k'], ['After the last value', '1, 2, 3, 4', '2'], ['Before the first value', '5, 6, 7', '3'], ['Single value', '1', '1'], ['Between values', '2, 3, 4, 7, 11', '2']) },
  { id: 'bs-cows', title: 'Aggressive cows', group: g3, blurb: 'Largest gap that still fits every cow', file: B3 + '08-aggressive_cows.cpp', fns: ['int aggressiveCows', 'bool canPlace'], check: ({ arr, k }) => (new Set(arr).size !== arr.length ? 'Stalls: use distinct positions.' : k <= arr.length ? null : 'Cows: no more cows than stalls.'), build: cows, inputs: [ints('arr', 'Stalls', '0, 3, 4, 7, 10, 9', { min: 2, max: 10, range: [0, 99] }), int('k', 'Cows', '4', 2, 10)], examples: ex(['arr', 'k'], ['Two cows', '4, 2, 1, 3, 6', '2'], ['Three cows', '10, 1, 2, 7, 5', '3'], ['A cow in every stall', '1, 2, 4, 8', '4'], ['Unsorted stalls', '9, 1, 5, 3', '3']) },
  { id: 'bs-pages', title: 'Allocate minimum pages', group: g3, blurb: 'Smallest maximum for k readers', file: B3 + '09-allocate_minimum_pages.cpp', fns: ['int findPages'], build: pages, inputs: [ints('arr', 'Pages per book', '12, 34, 67, 90', { max: 8, range: [1, 99] }), int('k', 'Students', '2', 1, 10)], examples: ex(['arr', 'k'], ['Three books', '15, 17, 20', '2'], ['More students than books', '12, 34', '3'], ['One student', '12, 34, 67, 90', '1'], ['One book each', '5, 1, 3', '3']) },
  { id: 'bs-split-array', title: 'Split array largest sum', group: g3, blurb: 'Smallest largest sum over k runs', file: B3 + '10-split_array_largest_sum.cpp', fns: ['int splitArray'], check: ({ arr, k }) => (k <= arr.length ? null : 'k: no more runs than values.'), build: splitArray, inputs: [ints('arr', 'Array', '7, 2, 5, 10, 8', { max: 8, range: [0, 99] }), int('k', 'Runs k', '2', 1, 8)], examples: ex(['arr', 'k'], ['Three runs', '1, 2, 3, 4, 5', '3'], ['One run', '7, 2, 5, 10, 8', '1'], ['One value per run', '1, 4, 4', '3'], ['Zeros', '0, 3, 0, 4', '2']) },
  { id: 'bs-painters', title: "Painter's partition", group: g3, blurb: 'Split boards so the slowest finishes first', file: B3 + '11-painters_partition.cpp', fns: ['int paint'], build: painters, inputs: [ints('arr', 'Board lengths', '5, 10, 30, 20, 15', { max: 8, range: [1, 99] }), int('painters', 'Painters', '3', 1, 10), int('unit', 'Time per unit', '1', 1, 10)], examples: ex(['arr', 'painters', 'unit'], ['Two painters', '10, 20, 30, 40', '2', '1'], ['Slow painting', '5, 10, 30, 20, 15', '3', '5'], ['One painter', '5, 10, 30, 20, 15', '1', '1'], ['More painters than boards', '5, 10, 30, 20, 15', '8', '1']) },
  { id: 'bs-gas-station', title: 'Minimize the largest gas station gap', group: g3, blurb: 'Halve a real range to a tolerance', file: B3 + '12-minimize_max_distance_to_gas_station.cpp', fns: ['double minmaxGasDist', 'long long stationsNeeded'], check: ({ arr }) => (rising(arr) ? null : 'Stations: use distinct positions in ascending order.'), build: gasStation, inputs: [ints('arr', 'Stations', '1, 7', { min: 2, max: 10, range: [0, 99] }), int('k', 'New stations', '2', 0, 20)], examples: ex(['arr', 'k'], ['Evenly spaced', '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', '9'], ['Largest gap moves', '23, 24, 36, 39, 46, 56, 57, 65, 84, 98', '1'], ['No new stations', '1, 7', '0'], ['Two gaps', '0, 10, 14', '3']) },
  { id: 'bs-median-two', title: 'Median of two sorted arrays', group: g3, blurb: 'Search the cut in the shorter array', file: B3 + '13-median_of_2_sorted_arrays.cpp', fns: ['double findMedianSortedArrays'], check: twoSorted, build: medianTwo, inputs: [ints('a', 'a', '1, 3, 8, 9, 15', { min: 0, max: 8, range: [-999, 999] }), ints('b', 'b', '7, 11, 18, 19, 21', { min: 0, max: 8, range: [-999, 999] })], examples: ex(['a', 'b'], ['Odd total', '1, 3', '2'], ['Even total', '1, 2', '3, 4'], ['One array empty', '', '1'], ['Longer first', '1, 2, 3, 4', '5']) },
  { id: 'bs-kth-two', title: 'Kth element of two sorted arrays', group: g3, blurb: 'The same cut, for any position k', file: B3 + '14-kth_element_of_2_sorted_arrays.cpp', fns: ['int kthElement'], check: (args) => twoSorted(args) ?? (args.k <= args.a.length + args.b.length ? null : 'k: at most the number of values in both arrays.'), build: kthTwo, inputs: [ints('a', 'a', '2, 3, 6, 7, 9', { min: 0, max: 8, range: [-999, 999] }), ints('b', 'b', '1, 4, 8, 10', { min: 0, max: 8, range: [-999, 999] }), int('k', 'k', '5', 1, 16)], examples: ex(['a', 'b', 'k'], ['Larger arrays', '100, 112, 256, 349, 770', '72, 86, 113, 119, 265, 445, 892', '7'], ['First position', '2, 3, 6, 7, 9', '1, 4, 8, 10', '1'], ['Last position', '2, 3, 6, 7, 9', '1, 4, 8, 10', '9'], ['One array empty', '', '1, 5, 9', '2']) },
] satisfies Viz[];
