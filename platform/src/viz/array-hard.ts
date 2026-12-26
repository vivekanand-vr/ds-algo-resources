// Arrays module: matrices and the hard problems.
import { eg, ek3, ints, longestSum, sorted } from './array-basics.ts';
import { type Args, type Cell, cells, type Input, out, plural, Rec, row, span, type Tones, type Val, type View, type Viz, where } from './core.ts';

const M = 'Module 03-Arrays/02-Medium/';
const H = 'Module 03-Arrays/03-Hard/';
const matrix = (value: string, over: Partial<Input> = {}): Input => ({ key: 'm', label: 'Matrix, rows split by ;', kind: 'rows', value, min: 1, max: 5, cols: [1, 6], ...over });
const em = (...list: [string, string][]) => list.map(([label, m]) => ({ label, set: { m } }));
const grid = (rows: Val[][], tones: Tones = {}, label?: string): View => ({ k: 'grid', rows: rows.map((x) => [...x]), tones, label, rowHead: rows.map((_, i) => i), colHead: rows[0].map((_, i) => i) });
const show = (rows: Val[][]) => rows.map((x) => x.join(', ')).join('; ');

const setZeros = ({ m: src }: Args) => {
  const r = new Rec();
  const a: number[][] = src.map((x: number[]) => [...x]);
  const [n, m] = [a.length, a[0].length];
  let rowZero = 1;
  const marks = (): Tones => ({ ...Object.fromEntries(a.flatMap((x, i) => (i && x[0] === 0 ? [[`${i},0`, 'mark']] : []))), ...Object.fromEntries(a[0].flatMap((x, j) => (x === 0 ? [[`0,${j}`, 'mark']] : []))) }) as Tones;
  r.add('int rowZero = 1', 'The first row and first column will hold the markers, so no extra memory is needed. rowZero remembers the first row itself.', [grid(a)], { rowZero });
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      if (a[i][j] !== 0) continue;
      r.add('if (arr[i][j] == 0)', `Found a 0 at row ${i}, column ${j}.`, [grid(a, { ...marks(), [`${i},${j}`]: 'active' })], { i, j, rowZero });
      if (i === 0) {
        rowZero = 0;
        r.add('rowZero = 0', 'It is in the first row, so that row must be cleared at the end.', [grid(a, { ...marks(), [`0,${j}`]: 'active' })], { i, j, rowZero });
      } else {
        a[i][0] = 0;
        r.add('arr[i][0] = 0;', `Mark row ${i} by writing 0 at its start.`, [grid(a, { ...marks(), [`${i},${j}`]: 'active', [`${i},0`]: 'change' })], { i, j, rowZero });
      }
      a[0][j] = 0;
      r.add('arr[0][j] = 0;', `Mark column ${j} by writing 0 at its top.`, [grid(a, { ...marks(), [`${i},${j}`]: 'active', [`0,${j}`]: 'change' })], { i, j, rowZero });
    }
  }
  for (let i = 1; i < n; i++) {
    for (let j = 1; j < m; j++) {
      const hit = a[i][0] === 0 || a[0][j] === 0;
      if (hit) a[i][j] = 0;
      r.add(hit ? 'arr[i][j] = 0;' : 'if (arr[i][0] == 0 ||', hit ? `${a[i][0] === 0 ? `Row ${i}` : `Column ${j}`} is marked, so this cell becomes 0.` : `Neither row ${i} nor column ${j} is marked. Keep ${a[i][j]}.`, [grid(a, { ...marks(), [`${i},0`]: 'compare', [`0,${j}`]: 'compare', [`${i},${j}`]: hit ? 'change' : 'active' })], { i, j, rowZero });
    }
  }
  if (a[0][0] === 0) {
    for (let i = 0; i < n; i++) a[i][0] = 0;
    r.add('arr[i][0] = 0;@2', 'The corner is 0, which marks the first column. Clear it.', [grid(a, Object.fromEntries(a.map((_, i) => [`${i},0`, 'change'])))], { rowZero });
  } else r.add('if (arr[0][0] == 0)', 'The corner is not 0, so the first column stays.', [grid(a, { '0,0': 'active' })], { rowZero });
  if (rowZero === 0) {
    a[0].fill(0);
    r.add('arr[0][j] = 0;@2', 'rowZero is 0: clear the first row last, now that its markers are no longer needed.', [grid(a, Object.fromEntries(a[0].map((_, j) => [`0,${j}`, 'change'])))], { rowZero });
  } else r.add('if (rowZero == 0)', 'The first row had no 0 of its own, so it stays.', [grid(a)], { rowZero });
  r.add('if (rowZero == 0)', 'Every row and column that held a 0 is cleared.', [grid(a, Object.fromEntries(a.flatMap((x, i) => x.flatMap((y, j) => (y === 0 ? [[`${i},${j}`, 'done']] : [])))) as Tones)], { rowZero, ans: show(a) });
  return r.frames;
};

const rotateMatrix = ({ m: src }: Args) => {
  const r = new Rec();
  const a: number[][] = src.map((x: number[]) => [...x]);
  const n = a.length;
  const diagonal = Object.fromEntries(a.map((_, i) => [`${i},${i}`, 'mark'])) as Tones;
  r.add('int n = arr.size()', 'A quarter turn clockwise is a flip across the diagonal, then a flip from left to right.', [grid(a, diagonal)], { n });
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      [a[i][j], a[j][i]] = [a[j][i], a[i][j]];
      r.add('swap(arr[i][j], arr[j][i])', `Swap (${i}, ${j}) with (${j}, ${i}), its mirror image across the diagonal.`, [grid(a, { ...diagonal, [`${i},${j}`]: 'change', [`${j},${i}`]: 'change' })], { n, i, j });
    }
  }
  r.add('swap(arr[i][j], arr[j][i])', 'Rows have become columns. A cell on the diagonal only swaps with itself.', [grid(a, diagonal)], { n });
  for (let i = 0; i < n; i++) {
    a[i].reverse();
    r.add('reverse(arr[i].begin(), arr[i].end())', `Reverse row ${i}.`, [grid(a, { ...Object.fromEntries(a.flatMap((x, q) => (q < i ? x.map((_, j) => [`${q},${j}`, 'done']) : []))), ...Object.fromEntries(a[i].map((_, j) => [`${i},${j}`, 'change'])) } as Tones)], { n, i });
  }
  r.add('reverse(arr[i].begin(), arr[i].end())', 'The first column of the input is now the first row, read from the bottom up.', [grid(src, {}, 'before'), grid(a, {}, 'after')], { n, ans: show(a) });
  return r.frames;
};

const spiral = ({ m: a }: Args) => {
  const r = new Rec();
  const [n, m] = [a.length, a[0].length];
  let [left, right, top, bottom] = [0, m - 1, 0, n - 1];
  const res: number[] = [];
  const seen: Tones = {};
  const vars = () => ({ left, right, top, bottom, ind: res.length });
  const view = (extra: Tones = {}): View[] => [grid(a, { ...seen, ...extra }), out('res', res)];
  const take = (at: string, i: number, j: number, way: string) => {
    res.push(a[i][j]);
    r.add(at, `Going ${way}: take ${a[i][j]}.`, view({ [`${i},${j}`]: 'active' }), vars());
    seen[`${i},${j}`] = 'dim';
  };
  r.add('int left = 0, right = m - 1', 'Four borders enclose what is still unread. Walk along them and pull each one in after use.', view(), vars());
  while (res.length < n * m) {
    for (let i = left; i <= right; i++) take('res[ind++] = arr[top][i]', top, i, 'right');
    top++;
    r.add('top++;', `The top row is finished. Move the top border down to ${top}.`, view(), vars());
    for (let i = top; i <= bottom; i++) take('res[ind++] = arr[i][right]', i, right, 'down');
    right--;
    r.add('right--;', `The right column is finished. Move the right border in to ${right}.`, view(), vars());
    for (let i = right; i >= left && res.length < n * m; i--) take('res[ind++] = arr[bottom][i]', bottom, i, 'left');
    bottom--;
    r.add('bottom--;', `The bottom row is finished. Move the bottom border up to ${bottom}.`, view(), vars());
    for (let i = bottom; i >= top && res.length < n * m; i--) take('res[ind++] = arr[i][left]', i, left, 'up');
    left++;
    r.add('left++;', `The left column is finished. Move the left border in to ${left}.`, view(), vars());
  }
  r.add('return res', `All ${n * m} cells are read.`, view(), { ...vars(), ans: res.join(', ') });
  return r.frames;
};

const pascal = ({ n }: Args) => {
  const r = new Rec();
  const res: Val[][] = Array.from({ length: n }, () => Array(n).fill(''));
  const blank = () => Object.fromEntries(res.flatMap((x, i) => x.flatMap((y, j) => (y === '' ? [[`${i},${j}`, 'dim']] : [])))) as Tones;
  const view = (extra: Tones = {}): View[] => [grid(res, { ...blank(), ...extra })];
  r.add('vector<vector<int>> res', 'Each row starts and ends with 1. Every value between is the sum of the two above it.', view(), { n });
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) res[i][j] = 1;
    r.add('vector<int> row(i + 1, 1)', `Row ${i} has ${plural(i + 1, 'value')}. Fill it with ones.`, view(Object.fromEntries(Array.from({ length: i + 1 }, (_, j) => [`${i},${j}`, 'change']))), { n, i });
    for (let j = 1; j < i; j++) {
      const [x, y] = [res[i - 1][j - 1] as number, res[i - 1][j] as number];
      res[i][j] = x + y;
      r.add('row[j] = res[i - 1][j - 1]', `${x} + ${y} = ${x + y}.`, view({ [`${i - 1},${j - 1}`]: 'compare', [`${i - 1},${j}`]: 'compare', [`${i},${j}`]: 'change' }), { n, i, j });
    }
    r.add('res.push_back(row)', `Row ${i} is finished.`, view(Object.fromEntries(Array.from({ length: i + 1 }, (_, j) => [`${i},${j}`, 'done']))), { n, i });
  }
  r.add('return res', `${plural(n, 'row')} built. Row i adds up to 2 to the power i.`, view(), { n, ans: res.at(-1)!.join(', ') });
  return r.frames;
};

const majorityTwo = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let [cand1, cand2, cnt1, cnt2] = [0, 0, 0, 0];
  const vars = (num?: number) => ({ ...(num === undefined ? {} : { num }), cand1, cnt1, cand2, cnt2 });
  const view = (i: number): View => row(arr, { ...where(arr.slice(0, Math.max(0, i)), (x) => x === cand1 && cnt1 > 0, 'mark'), ...where(arr.slice(0, Math.max(0, i)), (x) => x === cand2 && cnt2 > 0, 'compare'), ...(i >= 0 ? { [i]: 'active' } : {}) }, { i });
  r.add('int cand1 = 0, cand2 = 0', `At most two values can each fill more than a third of ${n}. Keep two candidates with a vote count each.`, [view(-1)], vars());
  arr.forEach((num: number, i: number) => {
    let at: string;
    let note: string;
    if (num === cand1) [at, note] = ['cnt1++;', `${num} matches the first candidate: ${++cnt1} vote${cnt1 === 1 ? '' : 's'}.`];
    else if (num === cand2) [at, note] = ['cnt2++;', `${num} matches the second candidate: ${++cnt2} vote${cnt2 === 1 ? '' : 's'}.`];
    else if (cnt1 === 0) {
      [cand1, cnt1] = [num, 1];
      [at, note] = ['cand1 = num;', `The first place is free. ${num} becomes the first candidate.`];
    } else if (cnt2 === 0) {
      [cand2, cnt2] = [num, 1];
      [at, note] = ['cand2 = num;', `The second place is free. ${num} becomes the second candidate.`];
    } else {
      cnt1--;
      cnt2--;
      [at, note] = ['cnt1--;', `${num} matches neither. Three different values cancel out: both counts drop by 1.`];
    }
    r.add(at, note, [view(i)], vars(num));
  });
  cnt1 = cnt2 = 0;
  r.add('cnt1 = cnt2 = 0', 'The votes only show who could win. Count both candidates properly.', [row(arr)], vars());
  arr.forEach((num: number, i: number) => {
    if (num === cand1) cnt1++;
    else if (num === cand2) cnt2++;
    r.add(num === cand1 ? 'if (num == cand1) cnt1++' : 'else if (num == cand2) cnt2++', num === cand1 ? `${num} is the first candidate: ${cnt1}.` : num === cand2 ? `${num} is the second candidate: ${cnt2}.` : `${num} is neither.`, [view(i)], vars(num));
  });
  const third = Math.floor(n / 3);
  const res: number[] = [];
  if (cnt1 > third) res.push(cand1);
  r.add('if (cnt1 > n / 3)', `${cand1} appears ${cnt1} time${cnt1 === 1 ? '' : 's'}. ${cnt1 > third ? `More than ${third}, so keep it.` : `Not more than ${third}, so drop it.`}`, [row(arr, where(arr, (x) => x === cand1, 'active')), out('res', res)], vars());
  if (cnt2 > third) res.push(cand2);
  r.add('if (cnt2 > n / 3)', `${cand2} ${cnt2 ? `appears ${cnt2} time${cnt2 === 1 ? '' : 's'}` : 'got no votes of its own'}. ${cnt2 > third ? `More than ${third}, so keep it.` : `Not more than ${third}, so drop it.`}`, [row(arr, where(arr, (x) => x === cand2, 'active')), out('res', res)], vars());
  r.add('return res', res.length ? `Appearing more than n / 3 times: ${res.join(' and ')}.` : 'No value appears more than n / 3 times.', [row(arr, where(arr, (x) => res.includes(x as number), 'done')), out('res', res, span(0, res.length - 1, 'done'))], { ...vars(), ans: res.join(', ') });
  return r.frames;
};

/** Three sum and four sum share the inner loop: two pointers closing in on what is still needed. */
const pairUp = (r: Rec, a: number[], fixed: Record<string, number>, goal: number, res: string[], push: string, cmp: string) => {
  const held = Object.values(fixed);
  const base = held.reduce((s, i) => s + a[i], 0);
  let l = held.at(-1)! + 1;
  let h = a.length - 1;
  const view = (tone: 'active' | 'done' = 'active'): View[] => [row(a, { ...span(0, held.at(-1)!, 'dim'), ...Object.fromEntries(held.map((i) => [i, 'mark' as const])), ...(l < h ? { [l]: tone, [h]: tone } : {}) }, { ...fixed, l, r: h }), out('res', res, tone === 'done' ? { [res.length - 1]: 'change' } : {})];
  while (l < h) {
    const sum = base + a[l] + a[h];
    const vars = { ...fixed, l, r: h, sum };
    const text = `${[...held.map((i) => a[i]), a[l], a[h]].join(' + ').replace(/\+ -/g, '- ')} = ${sum}`;
    if (sum === goal) {
      res.push(`[${[...held.map((i) => a[i]), a[l], a[h]].join(', ')}]`);
      r.add(push, `${text}. That is a match.`, view('done'), vars);
      l++;
      h--;
      const from = [l, h];
      while (l < h && a[l] === a[l - 1]) l++;
      if (l > from[0]) r.add('nums[l] == nums[l - 1]) l++', `Skip ${plural(l - from[0], 'copy').replace('copys', 'copies')} of ${a[l - 1]} on the left. They would repeat the same answer.`, view(), { ...fixed, l, r: h });
      while (l < h && a[h] === a[h + 1]) h--;
      if (h < from[1]) r.add('nums[r] == nums[r + 1]) r--', `Skip ${plural(from[1] - h, 'copy').replace('copys', 'copies')} of ${a[h + 1]} on the right.`, view(), { ...fixed, l, r: h });
    } else if (sum < goal) {
      r.add(cmp, `${text}, which is too small. Move l right to a larger value.`, view(), vars);
      l++;
    } else {
      r.add('r--;@3', `${text}, which is too large. Move r left to a smaller value.`, view(), vars);
      h--;
    }
  }
};

const threeSum = ({ arr }: Args) => {
  const r = new Rec();
  const a = [...arr].sort((x, y) => x - y);
  const res: string[] = [];
  r.add('sort(nums.begin()', 'Sort first. Then a sum that is too small or too large tells which pointer to move.', [row(arr, {}, {}, undefined, 'input'), row(a, {}, {}, undefined, 'sorted')]);
  for (let i = 0; i < a.length; i++) {
    if (i > 0 && a[i] === a[i - 1]) {
      r.add('if (i > 0 && nums[i] == nums[i - 1]) continue', `${a[i]} was the first value of the last round already. Skip it.`, [row(a, { ...span(0, i - 1, 'dim'), [i]: 'compare' }, { i }), out('res', res)], { i });
      continue;
    }
    if (i + 2 >= a.length) continue;
    r.add('int l = i + 1', `Fix ${a[i]}. Find two values after it that add up to ${-a[i] + 0}.`, [row(a, { ...span(0, i - 1, 'dim'), [i]: 'mark' }, { i, l: i + 1, r: a.length - 1 }), out('res', res)], { i });
    pairUp(r, a, { i }, 0, res, 'res.push_back({nums[i], nums[l], nums[r]})', 'else if (sum < 0)');
  }
  r.add('return res', res.length ? `${plural(res.length, 'different triplet')} with sum 0.` : 'No three values add up to 0.', [row(a), out('res', res, span(0, res.length - 1, 'done'))], { ans: res.join(' ') });
  return r.frames;
};

const fourSum = ({ arr, target }: Args) => {
  const r = new Rec();
  const a = [...arr].sort((x, y) => x - y);
  const n = a.length;
  const res: string[] = [];
  r.add('sort(nums.begin()', `Find four values that add up to ${target}. Sort first, fix two values, then close in with two pointers.`, [row(arr, {}, {}, undefined, 'input'), row(a, {}, {}, undefined, 'sorted')], { target });
  for (let i = 0; i < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) {
      if (i + 3 < n) r.add('if (i > 0 && nums[i] == nums[i - 1]) continue', `${a[i]} was the first value already. Skip it.`, [row(a, { ...span(0, i - 1, 'dim'), [i]: 'compare' }, { i }), out('res', res)], { i });
      continue;
    }
    for (let j = i + 1; j < n; j++) {
      if (j > i + 1 && a[j] === a[j - 1]) {
        if (j + 2 < n) r.add('if (j > i + 1 && nums[j]', `${a[j]} was the second value for this i already. Skip it.`, [row(a, { ...span(0, j - 1, 'dim'), [i]: 'mark', [j]: 'compare' }, { i, j }), out('res', res)], { i, j });
        continue;
      }
      if (j + 2 >= n) continue;
      r.add('int l = j + 1', `Fix ${a[i]} and ${a[j]}. The other two must add up to ${target - a[i] - a[j]}.`, [row(a, { ...span(0, j - 1, 'dim'), [i]: 'mark', [j]: 'mark' }, { i, j, l: j + 1, r: n - 1 }), out('res', res)], { i, j });
      pairUp(r, a, { i, j }, target, res, 'res.push_back({nums[i], nums[j]', 'else if (sum < target)');
    }
  }
  r.add('return res', res.length ? `${plural(res.length, 'different quadruplet')} with sum ${target}.` : `No four values add up to ${target}.`, [row(a), out('res', res, span(0, res.length - 1, 'done'))], { target, ans: res.join(' ') });
  return r.frames;
};

const xorSubarrays = ({ arr, k }: Args) => {
  const r = new Rec();
  const freq = new Map<number, number>();
  const pre: number[] = [];
  let count = 0;
  let xorSum = 0;
  const view = (i: number, tones: Tones = {}, hot?: number): View[] => [row(arr, i >= 0 ? { [i]: 'active' } : {}), row(pre, tones, {}, undefined, 'xorSum after each value'), { k: 'map', label: 'freq (prefix XOR → how often)', entries: [...freq], hot, empty: 'empty' }];
  r.add('unordered_map<int, int> freq', `Count the subarrays whose XOR is ${k}. The XOR of a stretch is the XOR of the two prefixes around it.`, view(-1), { k, xorSum, count });
  arr.forEach((x: number, i: number) => {
    const old = xorSum;
    xorSum ^= x;
    pre.push(xorSum);
    r.add('xorSum ^= arr[i]', `${old} ^ ${x} = ${xorSum}.`, view(i, { [i]: 'change' }), { k, i, xorSum, count });
    if (xorSum === k) {
      count++;
      r.add('if (xorSum == k) count++', `The prefix 0..${i} has XOR ${k} by itself: count = ${count}.`, view(i, { [i]: 'done' }), { k, i, xorSum, count });
    }
    const need = xorSum ^ k;
    const hits = freq.get(need) ?? 0;
    count += hits;
    if (hits) r.add('count += freq[target]', `target = ${xorSum} ^ ${k} = ${need}, seen ${hits === 1 ? 'once' : `${hits} times`} before. Each is a subarray that ends here: count = ${count}.`, view(i, { ...where(pre.slice(0, i), (p) => p === need, 'compare'), [i]: 'active' }, need), { k, i, xorSum, target: need, count });
    else r.add('int target = xorSum ^ k', `target = ${xorSum} ^ ${k} = ${need}, which has not been a prefix XOR yet.`, view(i, { [i]: 'active' }), { k, i, xorSum, target: need, count });
    freq.set(xorSum, (freq.get(xorSum) ?? 0) + 1);
    r.add('freq[xorSum]++', `Record the prefix XOR ${xorSum}.`, view(i, { [i]: 'active' }, xorSum), { k, i, xorSum, count });
  });
  r.add('return count', `${plural(count, 'subarray')} ${count === 1 ? 'has' : 'have'} XOR ${k}.`, view(-1), { k, xorSum, count, ans: count });
  return r.frames;
};

const mergeIntervals = ({ m }: Args) => {
  const r = new Rec();
  const a: [number, number][] = [...m].sort((x: number[], y: number[]) => x[0] - y[0] || x[1] - y[1]);
  const max = Math.max(...a.map((x) => x[1]));
  const list: [number, number][] = [];
  const view = (i: number, tone?: Tones[string]): View[] => [
    { k: 'spans', label: 'arr', items: a, max, tones: { ...span(0, i - 1, 'dim'), ...(i >= 0 && i < a.length ? { [i]: 'active' } : {}) } },
    { k: 'spans', label: 'list', items: list.map((x) => [...x] as [number, number]), max, tones: tone ? { [list.length - 1]: tone } : {} },
  ];
  r.add('sort(arr.begin()', 'Sort by start. Now an interval can only overlap the one merged last.', view(-1));
  a.forEach(([s, e], i) => {
    const last = list.at(-1);
    if (last && last[1] >= s) {
      r.add('if(!list.empty() && list.back()[1] >= arr[i][0])', `${s} to ${e} starts before the last one ends (${s} ≤ ${last[1]}). They overlap.`, view(i, 'compare'), { i });
      const old = last[1];
      last[1] = Math.max(old, e);
      r.add('list.back()[1] = max', e > old ? `Stretch the last interval to end at ${e}.` : `It lies inside the last interval, which still ends at ${old}.`, view(i, 'change'), { i });
    } else {
      list.push([s, e]);
      r.add('list.push_back(arr[i])', last ? `${s} to ${e} starts after ${last[1]}, so there is a gap. Add it as a new interval.` : `The list is empty. Start it with ${s} to ${e}.`, view(i, 'change'), { i });
    }
  });
  r.add('return list', `${plural(a.length, 'interval')} became ${list.length}: ${list.map((x) => x.join(' to ')).join(', ')}.`, [{ k: 'spans', label: 'arr', items: a, max }, { k: 'spans', label: 'list', items: list, max, tones: span(0, list.length - 1, 'done') }], { ans: show(list) });
  return r.frames;
};

const mergeSorted = ({ a, b }: Args) => {
  const r = new Rec();
  const [m, n] = [a.length, b.length];
  const one: Val[] = [...a, ...Array(n).fill(0)];
  let [i, j, k] = [m - 1, n - 1, m + n - 1];
  const view = (t1: Tones = {}, t2: Tones = {}): View[] => [row(one, { ...span(Math.max(m, i + 1), k, 'dim'), ...span(k + 1, m + n - 1, 'done'), ...t1 }, { i, k }, undefined, 'nums1'), row(b, { ...span(j + 1, n - 1, 'dim'), ...t2 }, { j }, undefined, 'nums2')];
  r.add('int i = m - 1', 'Fill nums1 from the back. The free space is there, so nothing gets overwritten too early.', view(), { i, j, k });
  while (i >= 0 && j >= 0) {
    const [x, y] = [one[i] as number, b[j]];
    r.add('if (nums1[i] > nums2[j])', `Compare the two largest values left: ${x} and ${y}.`, view({ [i]: 'active' }, { [j]: 'compare' }), { i, j, k });
    const big = x > y;
    one[k--] = big ? x : y;
    if (big) i--;
    else j--;
    r.add(big ? 'nums1[k--] = nums1[i--]' : 'nums1[k--] = nums2[j--]', big ? `${x} is larger. Write it at index ${k + 1}.` : `${y} is ${x === y ? 'equal, so take the one from nums2' : 'larger'}. Write it at index ${k + 1}.`, view({ [k + 1]: 'change' }), { i, j, k });
  }
  if (j < 0) r.add('while (j >= 0)', i >= 0 ? 'nums2 is used up. What is left of nums1 is already in place.' : 'nums2 is used up.', view(), { i, j, k });
  while (j >= 0) {
    const y = b[j--];
    one[k--] = y;
    r.add('nums1[k--] = nums2[j--]@2', `nums1 has no values left. Copy ${y} from nums2.`, view({ [k + 1]: 'change' }), { i, j, k });
  }
  r.add('while (j >= 0)', 'nums1 now holds all values in order.', [row(one, span(0, m + n - 1, 'done'), {}, undefined, 'nums1')], { ans: one.join(', ') });
  return r.frames;
};

const missingRepeating = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const S = (n * (n + 1)) / 2;
  const P = (n * (n + 1) * (2 * n + 1)) / 6;
  let sum = 0;
  let sqSum = 0;
  r.add('long long S =', `If the array were 1 to ${n}, the values would add up to ${S}.`, [row(arr)], { n, S });
  r.add('long long P =', `Their squares would add up to ${P}.`, [row(arr)], { n, S, P });
  arr.forEach((x: number, i: number) => {
    sum += x;
    sqSum += x * x;
    r.add('sqSum += 1LL', `Add ${x} to the sum and ${x * x} to the sum of squares.`, [row(arr, { ...span(0, i - 1, 'dim'), [i]: 'active' }, { i })], { S, P, sum, sqSum });
  });
  const d1 = sum - S;
  const d2 = sqSum - P;
  const xy = d2 / d1;
  const x = (d1 + xy) / 2;
  const y = x - d1;
  r.add('long long diff1 = sum - S', `Let x be the repeated value and y the missing one. The sums differ by x - y = ${sum} - ${S} = ${d1}.`, [row(arr)], { sum, S, diff1: d1 });
  r.add('long long diff2 = sqSum - P', `The squares differ by x² - y² = ${sqSum} - ${P} = ${d2}.`, [row(arr)], { diff1: d1, sqSum, P, diff2: d2 });
  r.add('long long sumXY = diff2 / diff1', `x² - y² is (x - y)(x + y). Divide by x - y: x + y = ${d2} / ${d1} = ${xy}.`, [row(arr)], { diff1: d1, diff2: d2, sumXY: xy });
  r.add('long long x = (diff1 + sumXY) / 2', `Add both equations and halve: x = (${d1} + ${xy}) / 2 = ${x}. This value is repeated.`, [row(arr, where(arr, (v) => v === x, 'active'))], { diff1: d1, sumXY: xy, x });
  r.add('long long y = x - diff1', `y = ${x} - ${d1} = ${y}. This value is missing.`, [row(arr, where(arr, (v) => v === x, 'active'))], { diff1: d1, x, y });
  r.add('return {(int)x, (int)y}', `${x} appears twice and ${y} does not appear.`, [row(arr, where(arr, (v) => v === x, 'done'))], { x, y, ans: `${x}, ${y}` });
  return r.frames;
};

const outside = (n: number, l: number, h: number): Tones => ({ ...span(0, l - 1, 'dim'), ...span(h + 1, n - 1, 'dim') });

const inversions = ({ arr }: Args) => {
  const r = new Rec();
  const a = cells(arr);
  const n = a.length;
  let total = 0;
  const main = (l: number, h: number, tones: Tones = {}): View => ({ k: 'array', label: 'arr', cells: [...a], tones: { ...outside(n, l, h), ...tones }, range: [l, h] });
  const val = (c: Cell[]) => c.map((x) => x.v);
  const go = (l: number, h: number) => {
    if (l >= h) return;
    const m = l + Math.floor((h - l) / 2);
    r.add('int m = l + (r - l) / 2', `Split ${l}..${h} into ${l}..${m} and ${m + 1}..${h}.`, [main(l, h, { ...span(l, m, 'mark'), ...span(m + 1, h, 'compare') })], { l, m, r: h, total });
    go(l, m);
    go(m + 1, h);
    const left = a.slice(l, m + 1);
    const right = a.slice(m + 1, h + 1);
    let [i, j, k, inv] = [0, 0, l, 0];
    const views = (extra: Tones = {}, rest: Tones = {}): View[] => [main(l, h, { ...span(l, k - 1, 'done'), ...extra }), row(val(left), { ...span(0, i - 1, 'dim'), ...rest }, { i }, undefined, 'left'), row(val(right), span(0, j - 1, 'dim'), { j }, undefined, 'right')];
    r.add('int i = 0, j = 0, k = l', `Both halves are sorted. Merge ${val(left).join(', ')} with ${val(right).join(', ')}.`, views(), { l, m, r: h, invCount: inv, total });
    // the cells keep their ids, so each value slides to where it is written
    const place = (c: Cell) => {
      const from = a.findIndex((x) => x.id === c.id);
      a.splice(from, 1);
      a.splice(k++, 0, c);
    };
    while (i < left.length && j < right.length) {
      const [x, y] = [left[i], right[j]];
      if (x.v <= y.v) {
        place(x);
        i++;
        r.add('arr[k++] = left[i++]', `${x.v} ≤ ${y.v}: take ${x.v} from the left. No inversion.`, views({ [k - 1]: 'change' }), { l, m, r: h, invCount: inv, total });
      } else {
        const add = left.length - i;
        place(y);
        j++;
        inv += add;
        total += add;
        r.add('invCount += (left.size() - i)', `${x.v} > ${y.v}: take ${y.v} from the right. It was behind ${add === 1 ? `${x.v}, which is larger` : `all ${add} values left over on the left`}: ${plural(add, 'inversion')}.`, views({ [k - 1]: 'change' }, span(i, left.length - 1, 'active')), { l, m, r: h, invCount: inv, total });
      }
    }
    const side = i < left.length;
    while (i < left.length) place(left[i++]);
    while (j < right.length) place(right[j++]);
    r.add(side ? 'while (i < left.size()) arr[k++]' : 'while (j < right.size()) arr[k++]', `Copy the rest. ${l}..${h} is sorted, and merging it found ${plural(inv, 'inversion')}.`, [main(l, h, span(l, h, 'done'))], { l, m, r: h, invCount: inv, total });
  };
  r.add('if (l >= r) return 0', 'An inversion is a larger value in front of a smaller one. Merge sort can count them while it merges.', [main(0, n - 1)], { total });
  go(0, n - 1);
  r.add('return inv;', `The array is sorted and had ${plural(total, 'inversion')}.`, [row(arr, {}, {}, undefined, 'input'), main(0, n - 1, span(0, n - 1, 'done'))], { total, ans: total });
  return r.frames;
};

const reversePairs = ({ arr }: Args) => {
  const r = new Rec();
  let a = cells(arr);
  const n = a.length;
  let total = 0;
  const v = (i: number) => a[i].v as number;
  const view = (l: number, h: number, tones: Tones = {}, ptr: Record<string, number> = {}): View => ({ k: 'array', cells: [...a], tones: { ...outside(n, l, h), ...tones }, range: [l, h], ptr: Object.fromEntries(Object.entries(ptr).filter((e) => e[1] < n)) });
  const go = (l: number, h: number) => {
    if (l >= h) return;
    const m = l + Math.floor((h - l) / 2);
    r.add('int mid = left + (right - left) / 2', `Split ${l}..${h} into ${l}..${m} and ${m + 1}..${h}.`, [view(l, h, { ...span(l, m, 'mark'), ...span(m + 1, h, 'compare') })], { left: l, mid: m, right: h, total });
    go(l, m);
    go(m + 1, h);
    let q = m + 1;
    let count = 0;
    r.add('int right = mid + 1', `Both halves are sorted. For each value on the left, count the values on the right that are less than half of it.`, [view(l, h, span(l, m, 'mark'), { right: q })], { count, total });
    for (let i = l; i <= m; i++) {
      while (q <= h && v(i) > 2 * v(q)) {
        q++;
        r.add('right++;', `${v(i)} > 2 × ${v(q - 1)} = ${2 * v(q - 1)}: it counts. Move right on.`, [view(l, h, { ...span(l, m, 'mark'), ...span(m + 1, q - 1, 'done'), [i]: 'active' }, { i, right: q })], { i, right: q, count, total });
      }
      const add = q - (m + 1);
      count += add;
      total += add;
      r.add('count += (right - (mid + 1))', `${q <= h ? `${v(i)} is not above 2 × ${v(q)} = ${2 * v(q)}. ` : ''}${v(i)} forms ${plural(add, 'pair')}. The next value is at least as large, so right never moves back.`, [view(l, h, { ...span(l, m, 'mark'), ...span(m + 1, q - 1, 'done'), [i]: 'active' }, { i, right: q })], { i, right: q, count, total });
    }
    const part = a.slice(l, h + 1).sort((x, y) => (x.v as number) - (y.v as number));
    a = [...a.slice(0, l), ...part, ...a.slice(h + 1)];
    r.add('merge(arr, left, mid, right)', `Merge the two halves so that ${l}..${h} is sorted for the next level.`, [view(l, h, span(l, h, 'change'))], { left: l, mid: m, right: h, count, total });
  };
  r.add('if (left >= right) return 0', 'A reverse pair is a value in front that is more than twice a value behind it. Count them during a merge sort.', [view(0, n - 1)], { total });
  go(0, n - 1);
  r.add('return count;@2', `The array had ${plural(total, 'reverse pair')}.`, [row(arr, {}, {}, undefined, 'input'), view(0, n - 1, span(0, n - 1, 'done'))], { total, ans: total });
  return r.frames;
};

const maxProduct = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let [pref, suff, maxp] = [1, 1, -Infinity];
  const show = () => (maxp === -Infinity ? 'INT_MIN' : maxp);
  r.add('long pref = 1', 'With an even number of negatives the whole stretch wins. With an odd number, drop one from either end. So products from both ends cover every case.', [row(arr)], { pref, suff, maxp: show() });
  let [pl, sr] = [0, n - 1];
  for (let i = 0; i < n; i++) {
    const q = n - 1 - i;
    const view = (): View[] => [row(arr, { ...span(pl, i, 'mark'), [i]: 'active' }, { i }, [pl, i], 'from the left'), row(arr, { ...span(q, sr, 'mark'), [q]: 'active' }, { 'n-i-1': q }, [q, sr], 'from the right')];
    pref = pref * arr[i] + 0;
    r.add('pref *= arr[i]', `Multiply the left product by ${arr[i]}: ${pref}.`, view(), { i, pref, suff, maxp: show() });
    suff = suff * arr[q] + 0;
    r.add('suff *= arr[n - i - 1]', `Multiply the right product by ${arr[q]}: ${suff}.`, view(), { i, pref, suff, maxp: show() });
    const top = Math.max(pref, suff);
    const up = top > maxp;
    const old = show();
    maxp = Math.max(maxp, top);
    r.add('maxp = max(maxp, max(pref, suff))', up ? `The larger of the two is ${top}, a new best.` : `The larger of the two is ${top}. The best stays ${old}.`, view(), { i, pref, suff, maxp });
    if (pref === 0) {
      pref = 1;
      pl = i + 1;
      r.add('if (pref == 0) pref = 1', 'The left product hit a 0. Start again after it.', view(), { i, pref, suff, maxp });
    }
    if (suff === 0) {
      suff = 1;
      sr = q - 1;
      r.add('if (suff == 0) suff = 1', 'The right product hit a 0. Start again before it.', view(), { i, pref, suff, maxp });
    }
  }
  r.add('return (int)maxp', `The largest product of a subarray is ${maxp}.`, [row(arr)], { maxp, ans: maxp });
  return r.frames;
};

const square = ({ m }: Args) => (m.length === m[0].length ? null : 'Matrix: use as many columns as rows.');
const sums = 'Subarrays and prefix sums';
const pairs = 'Pairs, merging and voting';
const mats = 'Matrices';
const small: Partial<Input> = { range: [-9, 99] };

export default [
  { id: 'set-zeros', title: 'Set matrix zeros', group: mats, blurb: 'Keep the markers inside the matrix', file: M + '11-set_zeros.cpp', fns: ['void setZeroes'], build: setZeros, inputs: [matrix('0, 1, 2, 0; 3, 4, 5, 2; 1, 3, 1, 5', { ...small, cols: [1, 5] })], examples: em(['One zero inside', '1, 1, 1; 1, 0, 1; 1, 1, 1'], ['No zeros', '1, 2; 3, 4'], ['Zero in the first column', '1, 2, 3; 0, 5, 6; 7, 8, 9'], ['Zero in the last cell', '1, 2, 3; 4, 5, 6; 7, 8, 0'], ['Zeros on the diagonal', '0, 2, 3; 4, 0, 6; 7, 8, 0'], ['Single row', '4, 0, 6, 7']) },
  { id: 'rotate-matrix', title: 'Rotate a matrix', group: mats, blurb: 'Transpose, then reverse each row', file: M + '12-rotate.cpp', fns: ['void rotate'], build: rotateMatrix, check: square, inputs: [matrix('1, 2, 3; 4, 5, 6; 7, 8, 9', small)], examples: em(['2 × 2', '1, 2; 3, 4'], ['4 × 4', '5, 1, 9, 11; 2, 4, 8, 10; 13, 3, 6, 7; 15, 14, 12, 16'], ['Track one row', '1, 1, 1; 0, 0, 0; 0, 0, 0'], ['Symmetric', '1, 2, 3; 2, 5, 6; 3, 6, 9'], ['1 × 1', '7']) },
  { id: 'spiral-order', title: 'Spiral order', group: mats, blurb: 'Four borders that close in', file: M + '13-spiral_order.cpp', fns: ['vector<int> spiralOrder'], build: spiral, inputs: [matrix('1, 2, 3; 4, 5, 6; 7, 8, 9', small)], examples: em(['Wide', '1, 2, 3, 4; 5, 6, 7, 8; 9, 10, 11, 12'], ['Tall', '1, 2; 3, 4; 5, 6; 7, 8'], ['One row', '1, 2, 3, 4'], ['One column', '1; 2; 3; 4'], ['4 × 4', '1, 2, 3, 4; 5, 6, 7, 8; 9, 10, 11, 12; 13, 14, 15, 16'], ['One cell', '5']) },
  { id: 'pascal', title: "Pascal's triangle", group: mats, blurb: 'Each value is the sum of the two above', file: H + '01-pascals_triangle.cpp', fns: ['vector<vector<int>> generate'], build: pascal, inputs: [{ key: 'n', label: 'Rows', kind: 'int', value: '5', min: 1, max: 9 }], examples: [['One row', '1'], ['Two rows', '2'], ['First inner value', '3'], ['Eight rows', '8']].map(([label, n]) => ({ label, set: { n } })) },
  { id: 'majority-two', title: 'More than n / 3 times', group: pairs, blurb: 'Boyer-Moore with two candidates', file: H + '02-majority_element_II.cpp', fns: ['vector<int> majorityElement'], build: majorityTwo, inputs: [ints('3, 2, 3')], examples: eg(['Two winners', '1, 1, 1, 3, 3, 2, 2, 2'], ['No winner', '1, 2, 3, 4, 5, 6'], ['Votes cancel', '1, 2, 3, 1, 1, 4'], ['One value only', '5, 5, 5'], ['Two values', '1, 2'], ['Candidate fails the recount', '2, 2, 1, 3, 4, 5, 6']) },
  { id: 'three-sum', title: 'Three sum', group: pairs, blurb: 'Fix one value, close in with two pointers', file: H + '03-three_sum.cpp', fns: ['vector<vector<int>> threeSum'], build: threeSum, inputs: [ints('-1, 0, 1, 2, -1, -4', { min: 3, max: 10 })], examples: eg(['No answer', '1, 2, 3, 4'], ['All zeros', '0, 0, 0, 0'], ['Duplicates to skip', '-2, 0, 0, 2, 2, -2'], ['Several answers', '-3, -1, 0, 1, 2, 3, 4'], ['One exact triplet', '5, -7, 2']) },
  { id: 'four-sum', title: 'Four sum', group: pairs, blurb: 'Fix two values, then two pointers', file: H + '04-four_sum.cpp', fns: ['vector<vector<int>> fourSum'], build: fourSum, inputs: [ints('1, 0, -1, 0, -2, 2', { min: 4, max: 8 }), { key: 'target', label: 'Target', kind: 'int', value: '0', min: -396, max: 396 }], examples: ek3('target', ['All equal', '2, 2, 2, 2, 2', '8'], ['No answer', '1, 2, 3, 4, 5', '50'], ['Target not zero', '1, 2, 3, 4, 5, 6', '14'], ['Exactly four values', '-1, 5, 3, -7', '0'], ['Negative target', '-3, -2, -1, 0, 0, 1', '-5']) },
  { id: 'longest-sum-zero', title: 'Longest subarray with sum 0', group: sums, blurb: 'The same prefix sum twice', file: H + '05-largest_subarray_sum_zero.cpp', fns: ['int maxLength'], build: longestSum, inputs: [ints('15, -2, 2, -8, 1, 7, 10, 23', { max: 10 })], examples: eg(['Whole array', '1, 2, -3'], ['No match', '1, 2, 3'], ['A lone zero', '4, 0, 6'], ['All zeros', '0, 0, 0, 0'], ['Alternating', '1, -1, 1, -1, 1'], ['Two stretches', '3, -3, 5, 2, -7, 0, 9']) },
  { id: 'subarrays-xor-k', title: 'Count subarrays with XOR K', group: sums, blurb: 'Prefix XORs in a hash map', file: H + '06-subarrays_with_xor_k.cpp', fns: ['int subarraysWithXorK('], build: xorSubarrays, inputs: [ints('4, 2, 2, 6, 4', { range: [0, 63], max: 10 }), { key: 'k', label: 'k', kind: 'int', value: '6', min: 0, max: 63 }], examples: ek3('k', ['Longer array', '5, 6, 7, 8, 9', '5'], ['k = 0', '3, 3, 1, 1', '0'], ['No match', '1, 2, 1', '8'], ['Same value', '5, 5, 5', '5'], ['Whole array', '1, 2, 4', '7']) },
  { id: 'merge-intervals', title: 'Merge intervals', group: pairs, blurb: 'Sort by start, stretch the last one', file: H + '07-merge_intervals.cpp', fns: ['vector<vector<int>> mergeIntervals'], build: mergeIntervals, check: ({ m }) => (m.every((x: number[]) => x[0] <= x[1]) ? null : 'Intervals: the start must not be larger than the end.'), inputs: [matrix('1, 3; 2, 6; 8, 10; 15, 18', { label: 'Intervals, split by ;', max: 7, cols: [2, 2], range: [0, 40] })], examples: em(['Touching ends', '1, 4; 4, 5'], ['One inside another', '1, 10; 2, 3; 4, 8'], ['No overlap', '1, 2; 4, 5; 7, 9'], ['Unsorted input', '9, 12; 1, 4; 3, 6; 11, 15'], ['All become one', '1, 4; 3, 7; 6, 9; 8, 12']) },
  { id: 'merge-sorted-arrays', title: 'Merge sorted arrays in place', group: pairs, blurb: 'Fill from the back', file: H + '08-merge_sorted_arrays.cpp', fns: ['void mergeSortedArrays'], build: mergeSorted, check: ({ a, b }) => (sorted(a) && sorted(b) ? null : 'Both arrays need their values in ascending order.'), inputs: [ints('1, 2, 3', { key: 'a', label: 'nums1, values only', max: 6 }), ints('2, 5, 6', { key: 'b', label: 'nums2', max: 6 })], examples: [['nums2 all smaller', '7, 8, 9', '1, 2, 3'], ['nums2 all larger', '1, 2, 3', '4, 5, 6'], ['Interleaved', '1, 3, 5, 7', '2, 4, 6, 8'], ['Equal values', '2, 2', '2, 2, 2'], ['Different lengths', '10', '1, 5, 12, 20']].map(([label, a, b]) => ({ label, set: { a, b } })) },
  { id: 'missing-repeating', title: 'Missing and repeating', group: 'Arrays', blurb: 'Two equations for two unknowns', file: H + '09-missing_and_repeating_number.cpp', fns: ['vector<int> findTwoElement'], build: missingRepeating, check: ({ arr }) => (new Set(arr).size === arr.length - 1 && arr.every((x: number) => x <= arr.length) ? null : 'Array: use 1 to n with exactly one value repeated and one missing.'), inputs: [ints('3, 1, 2, 5, 3', { min: 2, range: [1, 12] })], examples: eg(['Shortest case', '2, 2'], ['1 is missing', '2, 3, 2'], ['n is missing', '1, 2, 3, 3'], ['Repeated value is larger', '4, 3, 6, 2, 1, 6, 7'], ['Side by side', '1, 2, 4, 4, 5, 6']) },
  { id: 'inversion-count', title: 'Count inversions', group: pairs, blurb: 'Merge sort that counts as it merges', file: H + '10-inversion_count.cpp', fns: ['long long mergeAndCount', 'long long mergeSortCount'], build: inversions, inputs: [ints('2, 4, 1, 3, 5', { max: 8 })], examples: eg(['Sorted: none', '1, 2, 3, 4'], ['Reversed: the most', '5, 4, 3, 2, 1'], ['Equal values', '2, 2, 2'], ['One value out of place', '2, 3, 4, 5, 1'], ['Eight values', '8, 3, 6, 1, 7, 2, 5, 4']) },
  { id: 'reverse-pairs', title: 'Reverse pairs', group: pairs, blurb: 'Count before each merge', file: H + '11-reverse_pairs.cpp', fns: ['long long countPairs', 'long long mergeSort'], build: reversePairs, inputs: [ints('1, 3, 2, 3, 1', { max: 8 })], examples: eg(['Longer array', '2, 4, 3, 5, 1'], ['Sorted: none', '1, 2, 3, 4'], ['Falling', '40, 20, 9, 4, 1'], ['Exactly double does not count', '4, 2, 1'], ['Negative values', '-1, -2, -3']) },
  { id: 'max-product', title: 'Maximum product subarray', group: sums, blurb: 'Products from both ends', file: H + '12-maximum_product_subarray.cpp', fns: ['int maxProduct'], build: maxProduct, inputs: [ints('-2, 0, -1, 3, -4', { max: 9, range: [-9, 9] })], examples: eg(['Mixed signs', '2, 3, -2, 4'], ['Even number of negatives', '-2, 3, -4'], ['Odd number of negatives', '-1, -2, -3, 4'], ['Zero splits the array', '-2, 0, -1'], ['Single negative', '-5'], ['All zeros', '0, 0, 0']) },
] satisfies Viz[];
