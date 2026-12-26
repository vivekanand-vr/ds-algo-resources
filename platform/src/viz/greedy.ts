// The greedy problems (jump game lives in arrays.ts).
import { lruWith, opsCheck, opsInput } from './caches.ts';
import { type Args, cells, type Example, out, plural, Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';

const E = 'Module 12-Greedy Algorithms/01-Easy/';
const M = 'Module 12-Greedy Algorithms/02-Medium/';
const G = 'Greedy';

const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const ints = (key: string, label: string, value: string, min = 1, max = 8, range?: [number, number]) => ({ key, label, kind: 'ints' as const, value, min, max, ...(range ? { range } : {}) });
const int = (key: string, label: string, value: string, min: number, max: number) => ({ key, label, kind: 'int' as const, value, min, max });
const pairs = (key: string, label: string, value: string, max = 8, range: [number, number] = [0, 30]) => ({ key, label, kind: 'rows' as const, value, max, cols: [2, 2] as [number, number], range });
const csv = (a: Val[]) => a.join(', ');
const asc = (a: number[]) => [...a].sort((x, y) => x - y);
const sameLength = (a: string, b: string) => (args: Args) => (args[a].length === args[b].length ? null : `${a} and ${b}: give the same number of values.`);
const iv = (p: number[]) => `[${p[0]}, ${p[1]}]`;
const spans = (label: string, items: number[][], tones: Tones = {}, max = Math.max(1, ...items.map((p) => p[1]))): View => ({ k: 'spans', label, items: items.map((p) => [p[0], p[1]] as [number, number]), max, tones, empty: 'none' });

const cookies = ({ g, s }: Args) => {
  const r = new Rec();
  const [gs, ss] = [asc(g), asc(s)];
  let [i, j, res] = [0, 0, 0];
  const view = (t1: Tones = {}, t2: Tones = {}) => [row(gs, { ...span(0, i - 1, 'done'), ...t1 }, i < gs.length ? { i } : {}, undefined, 'g (greed, sorted)'), row(ss, { ...span(0, j - 1, 'dim'), ...t2 }, j < ss.length ? { j } : {}, undefined, 's (cookies, sorted)')];
  r.add('sort(begin(s), end(s));', 'Sort both. Give each child, least greedy first, the smallest cookie that is big enough: a bigger cookie is never wasted on a child a smaller one would satisfy.', view(), { res });
  while (i < gs.length && j < ss.length) {
    if (gs[i] <= ss[j]) {
      [i, j, res] = [i + 1, j + 1, res + 1];
      r.add('res++;', `Cookie ${ss[j - 1]} is enough for greed ${gs[i - 1]}: that child is content. res = ${res}.`, view({ [i - 1]: 'change' }, { [j - 1]: 'change' }), { res });
    } else {
      j++;
      r.add('j++;@2', `Cookie ${ss[j - 1]} is too small for greed ${gs[i]}, and every child left is at least as greedy. Skip it.`, view({ [i]: 'compare' }, { [j - 1]: 'compare' }), { res });
    }
  }
  r.add('return res;', `${res} ${res === 1 ? 'child is' : 'children are'} content.`, view(), { res, ans: res });
  return r.frames;
};

const knapsack = ({ val, wt, cap }: Args) => {
  const r = new Rec();
  const items = val.map((v: number, i: number) => ({ v, w: wt[i], ratio: v / wt[i] })).sort((a: { ratio: number }, b: { ratio: number }) => b.ratio - a.ratio);
  const fmt = (x: number) => String(+x.toFixed(2));
  const grid = (t: Tones = {}): View => ({ k: 'grid', label: 'items, best value per weight first', rows: [items.map((x: { v: number }) => x.v), items.map((x: { w: number }) => x.w), items.map((x: { ratio: number }) => fmt(x.ratio))], rowHead: ['val', 'wt', 'val/wt'], tones: t });
  const col = (i: number, t: Tones[string]) => Object.fromEntries([0, 1, 2].map((rw) => [`${rw},${i}`, t]));
  let left = cap as number;
  let res = 0;
  r.add('sort(v.begin(), v.end()', `Items can be cut, so every unit of capacity should carry as much value as possible: take items by value per weight, best first. Capacity ${cap}.`, [grid()], { cap: left, res });
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (left >= it.w) {
      left -= it.w;
      res += it.v;
      r.add('res += i.val;', `Item ${it.v}/${it.w} fits whole: take it. ${left} capacity left, value ${fmt(res)}.`, [grid(col(i, 'done'))], { cap: left, res: fmt(res) });
    } else {
      const f = left / it.w;
      res += it.v * f;
      r.add('res += i.val * fraction;', `Only ${left} of its ${it.w} fits: take ${fmt(f)} of it, worth ${fmt(it.v * f)}. The knapsack is full. Value ${fmt(res)}.`, [grid(col(i, 'change'))], { cap: 0, res: fmt(res) });
      left = 0;
      break;
    }
  }
  r.add('return res;', `The best value is ${fmt(res)}.`, [grid()], { cap: left, res: fmt(res), ans: fmt(res) });
  return r.frames;
};

const minCoins = ({ arr, amt }: Args) => {
  const r = new Rec();
  const coins = arr as number[];
  const best: number[] = [0];
  const calls: number[] = [1];
  for (let t = 1; t <= amt; t++) {
    best[t] = Infinity;
    calls[t] = 1;
    for (const c of coins) {
      if (t - c >= 0) best[t] = Math.min(best[t], best[t - c] + 1);
      calls[t] += t - c >= 0 ? calls[t - c] : 1;
    }
  }
  const show = (v: number) => (v === Infinity ? '∞' : v);
  const table = (t: Tones = {}): View => ({ k: 'array', label: 'solve(t) for every t (what the recursion works out)', cells: cells(best.map(show)), tones: t });
  r.add('int res = solve(arr, amt);', `solve(t) tries every coin first and recurses on what is left. The recursion has no memory, so it makes ${calls[amt]} calls in total for ${amt}.`, [row(coins, {}, {}, undefined, 'coins'), table({ [amt]: 'active' })]);
  if (amt === 0) {
    r.add('if (t == 0) return 0;', 'Nothing to make: 0 coins.', [table({ 0: 'done' })], { ans: 0 });
    return r.frames;
  }
  coins.forEach((c, k) => {
    const sub = amt - c;
    r.add('int ans = solve(coins, t - coin);', sub < 0 ? `Coin ${c} is more than ${amt}: that path overshoots and returns "impossible".` : `Coin ${c} first: solve(${sub}) = ${show(best[sub])}${best[sub] === Infinity ? ', impossible' : `, so ${best[sub] + 1} coins this way`}. That branch makes ${calls[sub]} call${calls[sub] === 1 ? '' : 's'}.`, [row(coins, { [k]: 'active' }, {}, undefined, 'coins'), table(sub >= 0 ? { [sub]: 'compare', [amt]: 'active' } : { [amt]: 'active' })]);
  });
  const ans = best[amt] === Infinity ? -1 : best[amt];
  r.add(ans < 0 ? 'if (res == INT_MAX) return -1;' : 'return res;@2', ans < 0 ? `No coin leads to a solution: -1.` : `The best branch uses ${ans} coin${ans === 1 ? '' : 's'}.`, [table({ [amt]: 'done' })], { ans });
  return r.frames;
};

const lemonade = ({ arr }: Args) => {
  const r = new Rec();
  let [c5, c10] = [0, 0];
  const view = (i: number, t: Tones[string] = 'active') => [row(arr, { ...span(0, i - 1, 'dim'), ...(i < arr.length ? { [i]: t } : {}) }, i < arr.length ? { i } : {}), { k: 'map', label: 'bills in the till', entries: [['$5', c5], ['$10', c10]] } as View];
  r.add('int n = arr.size(), c5 = 0, c10 = 0;', 'Each lemonade costs $5. Give change from the till, keeping $5 bills when there is a choice: they are the only change for a $10.', view(-1));
  for (let i = 0; i < arr.length; i++) {
    const b = arr[i];
    if (b === 5) {
      c5++;
      r.add('c5++;', '$5: no change needed. Keep it.', view(i, 'change'));
    } else if (b === 10) {
      if (!c5) {
        r.add('return false;', '$10 needs $5 in change, and there is none: false.', view(i, 'compare'), { ans: false });
        return r.frames;
      }
      c10++;
      c5--;
      r.add('c5--;', '$10: give back a $5, keep the $10.', view(i, 'change'));
    } else if (c5 && c10) {
      c5--;
      c10--;
      r.add('c10--;', '$20: give back $10 + $5. That saves $5 bills for later.', view(i, 'change'));
    } else if (c5 >= 3) {
      c5 -= 3;
      r.add('c5 -= 3;', '$20: no $10 in the till, so give back three $5.', view(i, 'change'));
    } else {
      r.add('return false;@2', '$20 needs $15 in change, and the till cannot make it: false.', view(i, 'compare'), { ans: false });
      return r.frames;
    }
  }
  r.add('return true;', 'Every customer got the right change: true.', view(arr.length), { ans: true });
  return r.frames;
};

const starParens = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  let [low, high] = [0, 0];
  const view = (i: number, t: Tones[string] = 'active') => [row(c, { ...span(0, i - 1, 'dim'), ...(i < c.length ? { [i]: t } : {}) }, i < c.length ? { i } : {})];
  r.add('int low = 0;', 'Track the range of possible open-bracket counts: low if every * is a ), high if every * is a (. Each * can be anything in between.', view(-1), { low, high });
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (ch === '(') [low, high] = [low + 1, high + 1];
    else if (ch === ')') [low, high] = [low - 1, high - 1];
    else [low, high] = [low - 1, high + 1];
    const clipped = low < 0;
    low = Math.max(0, low);
    if (high < 0) {
      r.add('if (high < 0) return false;', `')' at ${i}: even with every * as '(', there are more ) than ( so far: false.`, view(i, 'compare'), { low, high, ans: false });
      return r.frames;
    }
    r.add('low = max(0, low);', `'${ch}': open count is now between ${low} and ${high}.${clipped ? ' It cannot go below 0, so low stays 0.' : ''}`, view(i), { low, high });
  }
  r.add('return low == 0;', low === 0 ? 'Some choice of the * leaves no bracket open: true.' : `At least ${low} bracket${low === 1 ? ' stays' : 's stay'} open whatever the * are: false.`, view(c.length), { low, high, ans: low === 0 });
  return r.frames;
};

const activities = ({ s, f }: Args) => {
  const r = new Rec();
  const v: number[][] = s.map((x: number, i: number) => [x, f[i]]).sort((a: number[], b: number[]) => a[1] - b[1]);
  const max = Math.max(...v.map((p) => p[1]));
  const chosen = new Set([0]);
  const view = (t: Tones = {}) => [spans('activities, by finish time', v, { ...Object.fromEntries([...chosen].map((i) => [i, 'done'])), ...t }, max)];
  let last = v[0][1];
  r.add('int lastFinish = v[0].second;', `Sort by finish time. The activity that ends first, ${iv(v[0])}, leaves the most room for the rest: take it.`, view(), { count: 1, lastFinish: last });
  for (let i = 1; i < v.length; i++) {
    const ok = last < v[i][0];
    if (ok) {
      last = v[i][1];
      chosen.add(i);
      r.add('count++;', `${iv(v[i])} starts after ${v[[...chosen].at(-2)!][1]}, when the last chosen one ends: take it.`, view({ [i]: 'change' }), { count: chosen.size, lastFinish: last });
    } else r.add('if (lastFinish < v[i].first)', `${iv(v[i])} starts at ${v[i][0]}, not after ${last}: it clashes, skip it.`, view({ [i]: 'compare' }), { count: chosen.size, lastFinish: last });
  }
  r.add('return count;', `${chosen.size} ${chosen.size === 1 ? 'activity fits' : 'activities fit'}.`, view(), { count: chosen.size, ans: chosen.size });
  return r.frames;
};
const reachCheck = ({ arr }: Args) => {
  let far = 0;
  for (let i = 0; i < arr.length && i <= far; i++) far = Math.max(far, i + arr[i]);
  return far >= arr.length - 1 ? null : 'Jump lengths: the last index must be reachable.';
};

const jump2 = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let [far, jumps, boundary] = [0, 0, 0];
  const view = (i: number, t: Tones = {}) => [row(arr, { ...span(0, boundary, 'mark'), ...t }, { i, boundary: Math.min(boundary, n - 1) }, [0, Math.min(boundary, n - 1)])];
  r.add('int far = 0, jump = 0, boundary = 0;', 'Think in levels: every index reachable with the same number of jumps. boundary is the end of the current level, far the furthest the next level reaches.', [row(arr)], { far, jump: jumps, boundary });
  if (n === 1) r.add('for (int i = 0; i < n - 1; ++i)', 'Already at the last index: 0 jumps.', [row(arr, { 0: 'done' })], { jump: 0 });
  for (let i = 0; i < n - 1; i++) {
    far = Math.max(far, i + arr[i]);
    r.add('far = max(far, i + arr[i]);', `From ${i} you can reach ${i + arr[i]}. far = ${far}.`, view(i, { [i]: 'active' }), { far, jump: jumps, boundary });
    if (i === boundary) {
      jumps++;
      boundary = far;
      r.add('boundary = far;', `i is the end of this level, so one more jump is needed. The next level ends at ${far}.`, view(i, { [i]: 'change' }), { far, jump: jumps, boundary });
    }
  }
  r.add('return jump;', `${plural(jumps, 'jump')} reach the last index.`, [row(arr, { [n - 1]: 'done' })], { far, jump: jumps, boundary, ans: jumps });
  return r.frames;
};

const platforms = ({ arr, dep }: Args) => {
  const r = new Rec();
  const [a, d] = [asc(arr), asc(dep)];
  let [res, p, i, j] = [0, 0, 0, 0];
  const view = (ta: Tones = {}, td: Tones = {}) => [row(a, { ...span(0, i - 1, 'dim'), ...ta }, i < a.length ? { i } : {}, undefined, 'arrivals (sorted)'), row(d, { ...span(0, j - 1, 'dim'), ...td }, j < d.length ? { j } : {}, undefined, 'departures (sorted)')];
  r.add('sort(begin(dep), end(dep));', 'Only the order of events matters, not which train is which. Sort both lists and walk them like a merge, counting the trains in the station.', view(), { platforms: p, res });
  while (i < a.length && j < d.length) {
    if (a[i] <= d[j]) {
      p++;
      i++;
      res = Math.max(res, p);
      r.add('p++;', `A train arrives at ${a[i - 1]}, at or before the next departure ${d[j]}: ${plural(p, 'train')} in the station. Most so far ${res}.`, view({ [i - 1]: 'change' }, { [j]: 'compare' }), { platforms: p, res });
    } else {
      p--;
      j++;
      r.add('p--;', `A train leaves at ${d[j - 1]}, before the next arrival ${a[i]}: ${plural(p, 'train')} left.`, view({ [i]: 'compare' }, { [j - 1]: 'change' }), { platforms: p, res });
    }
  }
  r.add('return res;', `At most ${plural(res, 'train')} were in the station at once: ${plural(res, 'platform')} needed.`, view(), { platforms: p, res, ans: res });
  return r.frames;
};

const jobs = ({ dead, prof }: Args) => {
  const r = new Rec();
  const v = dead.map((d: number, i: number) => [d, prof[i]]).sort((x: number[], y: number[]) => y[1] - x[1]) as number[][];
  const maxD = Math.max(...dead);
  const slot: Val[] = Array(maxD + 1).fill('');
  slot[0] = '–';
  let [count, profit] = [0, 0];
  const view = (k: number, st: Tones = {}) => [{ k: 'grid', label: 'jobs, most profitable first', rows: [v.map((x) => x[0]), v.map((x) => x[1])], rowHead: ['deadline', 'profit'], tones: k >= 0 ? { [`0,${k}`]: 'active', [`1,${k}`]: 'active' } : {} } as View, { k: 'array', label: 'slot (time unit → profit of the job in it)', cells: cells(slot), tones: { 0: 'dim', ...st } } as View];
  r.add('sort(v.begin(), v.end()', 'Take the most profitable jobs first, each in the latest free time slot before its deadline. That keeps earlier slots open for jobs with tighter deadlines.', view(-1), { count, profit });
  v.forEach(([d, p], k) => {
    let at = -1;
    for (let t = d; t > 0; t--)
      if (slot[t] === '') {
        at = t;
        break;
      }
    if (at < 0) {
      r.add('for (int j = v[i].first - 1; j > 0; j--)', `Job (deadline ${d}, profit ${p}): slots 1..${d} are all taken. Skip it.`, view(k, Object.fromEntries(Array.from({ length: d }, (_, t) => [t + 1, 'compare']))), { count, profit });
      return;
    }
    slot[at] = p;
    count++;
    profit += p;
    r.add(at === d ? 'slot[v[i].first] = 1;' : 'slot[j] = 1;', `Job (deadline ${d}, profit ${p}) goes in slot ${at}${at === d ? ', its deadline' : `, the latest free one before ${d}`}. ${plural(count, 'job')}, profit ${profit}.`, view(k, { [at]: 'change' }), { count, profit });
  });
  r.add('return {count, profit};', `${plural(count, 'job')} done, profit ${profit}.`, view(-1), { count, profit, ans: `${count}, ${profit}` });
  return r.frames;
};

const candy = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const v: number[] = Array(n).fill(1);
  const view = (i: number, t: Tones = {}) => [row(arr, { ...(i >= 0 ? { [i]: 'active' } : {}), ...t }, i >= 0 ? { i } : {}, undefined, 'ratings'), { k: 'array', label: 'candies', cells: cells(v), tones: i >= 0 ? { [i]: t[i] === 'compare' ? 'compare' : 'change' } : {} } as View];
  r.add('vector<int> v(n, 1);', 'Everyone gets 1 candy. A child rated higher than a neighbour needs more than that neighbour: fix the left neighbours first, then the right ones.', view(-1));
  for (let i = 1; i < n; i++) {
    if (arr[i] > arr[i - 1] && v[i] <= v[i - 1]) {
      v[i] = v[i - 1] + 1;
      r.add('if(arr[i] > arr[i - 1] and v[i] <= v[i-1]) v[i] = v[i-1] + 1;', `Rating ${arr[i]} beats its left neighbour ${arr[i - 1]}: ${v[i]} candies.`, view(i));
    } else r.add('if(arr[i] > arr[i - 1] and v[i] <= v[i-1]) v[i] = v[i-1] + 1;', `Rating ${arr[i]} does not beat its left neighbour ${arr[i - 1]}: keep ${v[i]}.`, view(i, { [i]: 'compare' }));
  }
  for (let i = n - 2; i >= 0; i--) {
    if (arr[i] > arr[i + 1] && v[i] <= v[i + 1]) {
      v[i] = v[i + 1] + 1;
      r.add('if(arr[i] > arr[i + 1] and v[i] <= v[i + 1]) v[i] = v[i+1] + 1;', `Rating ${arr[i]} beats its right neighbour ${arr[i + 1]} but did not have more candy: ${v[i]} candies.`, view(i));
    } else r.add('if(arr[i] > arr[i + 1] and v[i] <= v[i + 1]) v[i] = v[i+1] + 1;', arr[i] > arr[i + 1] ? `Rating ${arr[i]} beats its right neighbour and already has more: keep ${v[i]}.` : `Rating ${arr[i]} does not beat its right neighbour ${arr[i + 1]}: keep ${v[i]}.`, view(i, { [i]: 'compare' }));
  }
  const ans = v.reduce((x, y) => x + y, 0);
  r.add('return accumulate(begin(v), end(v), 0);', `${csv(v)}: ${ans} candies in total.`, view(-1), { ans });
  return r.frames;
};

const tasks = ({ s, n }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const mp = new Map<string, number>();
  let maxF = 0;
  const map = (hot?: string): View => ({ k: 'map', label: 'mp (task → count)', entries: [...mp].sort(([a], [b]) => (a < b ? -1 : 1)), hot });
  c.forEach((ch, i) => {
    mp.set(ch, (mp.get(ch) ?? 0) + 1);
    const up = mp.get(ch)! > maxF;
    maxF = Math.max(maxF, mp.get(ch)!);
    r.add(up ? 'max_f = mp[i];' : 'mp[i]++;', `Count '${ch}': ${mp.get(ch)}.${up ? ` The most frequent task now appears ${maxF} times.` : ''}`, [row(c, { [i]: 'active' }, { i }), map(ch)], { max_f: maxF });
  });
  const top = [...mp].filter(([, v]) => v === maxF).map(([k]) => k);
  r.add('c++;', `${plural(top.length, 'task')} share${top.length === 1 ? 's' : ''} the top count ${maxF}: ${top.join(', ')}.`, [row(c), map()], { max_f: maxF, c: top.length });
  const frame = (maxF - 1) * (n + 1) + top.length;
  const ans = Math.max(c.length, frame);
  const schedule = n + 1 >= top.length ? [...Array(maxF - 1)].flatMap(() => [...top, ...Array(n + 1 - top.length).fill('·')]).concat(top) : [];
  r.add('res = max(m, ((max_f - 1) * (n + 1) + c));', `The most frequent tasks need ${maxF - 1} gaps of ${n} after them, plus a last round: (${maxF} - 1) × (${n} + 1) + ${top.length} = ${frame}. Other tasks fill the idle slots; if they do not fit, no idling is needed and the answer is just ${c.length}. Result ${ans}.`, [out('frame of the busiest tasks (· = free slot)', schedule), map()], { max_f: maxF, c: top.length, ans });
  return r.frames;
};

const insertInterval = ({ m, a, b }: Args) => {
  const r = new Rec();
  const arr = m as number[][];
  const cur = [a, b];
  const res: number[][] = [];
  const max = Math.max(b, ...arr.map((p) => p[1]));
  const view = (i: number, t: Tones = {}) => [spans('intervals', arr, { ...(i >= 0 && i < arr.length ? { [i]: 'active' } : {}), ...t }, max), spans('interval (being merged)', [cur], { 0: 'mark' }, max), spans('res', res, {}, max)];
  r.add('vector<vector<int>> res;', `Insert ${iv(cur)}. Intervals that end before it are copied, ones that overlap it are merged into it, and once one starts after it, everything else is copied.`, view(-1));
  for (let i = 0; i < arr.length; i++) {
    if (arr[i][1] < cur[0]) {
      res.push(arr[i]);
      r.add('res.push_back(arr[i]);', `${iv(arr[i])} ends before ${cur[0]}: copy it.`, view(i));
    } else if (arr[i][0] > cur[1]) {
      res.push([...cur]);
      r.add('res.push_back(interval);', `${iv(arr[i])} starts after ${cur[1]}: the new interval ${iv(cur)} goes in now.`, view(i));
      for (; i < arr.length; i++) {
        res.push(arr[i]);
        r.add('res.push_back(arr[i]);@2', `Copy ${iv(arr[i])}.`, view(i));
      }
      r.add('return res;', `Result: ${res.map(iv).join(' ')}.`, [spans('res', res, {}, max)], { ans: res.map(iv).join(' ') });
      return r.frames;
    } else {
      cur[0] = Math.min(cur[0], arr[i][0]);
      cur[1] = Math.max(cur[1], arr[i][1]);
      r.add('interval[1] = max(interval[1], arr[i][1]);', `${iv(arr[i])} overlaps: merge it in. The interval grows to ${iv(cur)}.`, view(i, { [i]: 'change' }));
    }
  }
  res.push([...cur]);
  r.add('res.push_back(interval);@2', `No interval starts after it, so ${iv(cur)} goes at the end.`, view(arr.length));
  r.add('return res;@2', `Result: ${res.map(iv).join(' ')}.`, [spans('res', res, {}, max)], { ans: res.map(iv).join(' ') });
  return r.frames;
};
const insertCheck = ({ m, a, b }: Args) => {
  if (a > b) return 'New interval: the start must not be after the end.';
  if (m.some((p: number[]) => p[0] > p[1])) return 'Intervals: every start must be at most its end.';
  return m.every((p: number[], i: number) => i === 0 || m[i - 1][1] < p[0]) ? null : 'Intervals: they must be sorted and must not overlap.';
};

const removeOverlap = ({ m }: Args) => {
  const r = new Rec();
  const arr = [...(m as number[][])].sort((x, y) => x[1] - y[1]);
  const max = Math.max(...arr.map((p) => p[1]));
  const kept = new Set([0]);
  const dropped = new Set<number>();
  const view = (t: Tones = {}) => [spans('intervals, by end', arr, { ...Object.fromEntries([...kept].map((i) => [i, 'done'])), ...Object.fromEntries([...dropped].map((i) => [i, 'dim'])), ...t }, max)];
  let last = arr[0][1];
  r.add('int last = arr[0][1];', `Sort by end. Keep the interval that ends first, ${iv(arr[0])}: it leaves the most room. Every interval kept is one not removed.`, view(), { count: 0, last });
  for (let i = 1; i < arr.length; i++) {
    if (arr[i][0] >= last) {
      last = arr[i][1];
      kept.add(i);
      r.add('last = arr[i][1];', `${iv(arr[i])} starts at or after ${arr[[...kept].at(-2)!][1]}: keep it.`, view({ [i]: 'change' }), { count: dropped.size, last });
    } else {
      dropped.add(i);
      r.add('count++;', `${iv(arr[i])} starts before ${last}: remove it. count = ${dropped.size}.`, view({ [i]: 'compare' }), { count: dropped.size, last });
    }
  }
  r.add('return count;', `Remove ${plural(dropped.size, 'interval')}.`, view(), { count: dropped.size, ans: dropped.size });
  return r.frames;
};
const intervalsCheck = ({ m }: Args) => (m.some((p: number[]) => p[0] >= p[1]) ? 'Intervals: every start must be before its end.' : null);

const greedyLru = lruWith({ init: 'LRUCache(int capacity) {', miss: 'return -1;', unlink: 'curr->next->previous = curr->previous;', front: 'head->next = curr;', setVal: 'curr->val = value;', move: 'head->next = curr;@2', pick: 'Node* last = tail->previous;', evict: 'mp.erase(last->key);', add: 'length++;', addAgain: 'head->next = newOne;@2', done: 'class LRUCache', moveFirst: true, addFirst: true });

export default [
  { id: 'assign-cookies', title: 'Assign cookies', group: G, blurb: 'Smallest cookie that is big enough', file: E + '01-assign_cookies.cpp', fns: ['int findContentChildren'], build: cookies, inputs: [ints('g', 'Greed of each child', '1, 2, 3', 1, 8, [1, 20]), ints('s', 'Cookie sizes', '1, 1', 1, 8, [1, 20])], examples: ex(['g', 's'], ['Enough cookies', '1, 2', '1, 2, 3'], ['All too small', '5, 6', '1, 2, 3'], ['Unsorted', '10, 9, 8, 7', '5, 6, 7, 8']) },
  { id: 'fractional-knapsack', title: 'Fractional knapsack', group: G, blurb: 'Best value per weight first', file: E + '02-fractional_knapsack.cpp', fns: ['double fractionalKnapsack'], build: knapsack, check: sameLength('val', 'wt'), inputs: [ints('val', 'Values', '60, 100, 120', 1, 6, [1, 999]), ints('wt', 'Weights', '10, 20, 30', 1, 6, [1, 99]), int('cap', 'Capacity', '50', 0, 999)], examples: ex(['val', 'wt', 'cap'], ['Everything fits', '10, 20', '1, 2', '10'], ['Capacity 0', '5, 6', '1, 1', '0'], ['Only a fraction', '500', '30', '10']) },
  { id: 'min-coins-recursive', title: 'Minimum coins (recursion)', group: G, blurb: 'Try every coin first', file: E + '03-minimum_coins.cpp', fns: ['int solve', 'int minCoins'], build: minCoins, inputs: [ints('arr', 'Coins', '1, 5, 6', 1, 4, [1, 20]), int('amt', 'Amount', '11', 0, 16)], examples: ex(['arr', 'amt'], ['Impossible', '2', '3'], ['Greedy would fail', '1, 3, 4', '6'], ['Amount 0', '1, 2', '0'], ['One coin', '7', '14']) },
  { id: 'lemonade-change', title: 'Lemonade change', group: G, blurb: 'Keep the $5 bills', file: E + '04-lemonade_change.cpp', fns: ['bool lemonadeChange'], build: lemonade, check: ({ arr }) => (arr.every((b: number) => [5, 10, 20].includes(b)) ? null : 'Bills: only 5, 10 and 20.'), inputs: [ints('arr', 'Bills', '5, 5, 5, 10, 20', 1, 10, [5, 20])], examples: ex(['arr'], ['Run out of $5', '5, 5, 10, 10, 20'], ['$10 first', '10'], ['Three $5 for a $20', '5, 5, 5, 20'], ['$10 and $5 for a $20', '5, 10, 20']) },
  { id: 'star-parentheses', title: 'Valid parenthesis string', group: G, blurb: 'A range of open counts', file: E + '05-valid_paranthesis_string.cpp', fns: ['bool checkValidString'], build: starParens, inputs: [{ key: 's', label: 'String', kind: 'text', value: '(*))', max: 16, pattern: /^[()*]+$/, hint: 'use only ( ) and *' }], examples: ex(['s'], ['Star as nothing', '(*)'], ['Too many closes', '())'], ['Left open', '((*'], ['Stars only', '***']) },
  { id: 'activity-selection', title: 'Activity selection', group: G, blurb: 'Earliest finish first', file: M + '01-activity_selection.cpp', fns: ['int activitySelection'], build: activities, check: (args) => sameLength('s', 'f')(args) ?? (args.s.some((x: number, i: number) => x > args.f[i]) ? 'Each activity must start no later than it finishes.' : null), inputs: [ints('s', 'Starts', '1, 3, 0, 5, 8, 5', 1, 8, [0, 30]), ints('f', 'Finishes', '2, 4, 6, 7, 9, 9', 1, 8, [0, 30])], examples: ex(['s', 'f'], ['All overlap', '1, 2, 3', '10, 10, 10'], ['Touching ends clash', '1, 2', '2, 3'], ['One activity', '4', '5']) },
  { id: 'jump-game-ii', title: 'Jump game II', group: G, blurb: 'Jumps as levels of a BFS', file: M + '03-jump_game_2.cpp', fns: ['int jump'], build: jump2, check: reachCheck, inputs: [ints('arr', 'Jump lengths', '2, 3, 1, 1, 4', 1, 12, [0, 9])], examples: ex(['arr'], ['One index', '0'], ['One big jump', '9, 1, 1, 1'], ['Steps of one', '1, 1, 1, 1'], ['Zero passed over', '2, 3, 0, 1, 4']) },
  { id: 'min-platforms', title: 'Minimum platforms', group: G, blurb: 'Merge arrivals and departures', file: M + '04-minimum_platforms.cpp', fns: ['int minPlatform'], build: platforms, check: (args) => sameLength('arr', 'dep')(args) ?? (args.arr.some((x: number, i: number) => x > args.dep[i]) ? 'Each train must arrive no later than it leaves.' : null), inputs: [ints('arr', 'Arrivals', '900, 940, 950, 1100, 1500, 1800', 1, 8, [0, 2359]), ints('dep', 'Departures', '910, 1200, 1120, 1130, 1900, 2000', 1, 8, [0, 2359])], examples: ex(['arr', 'dep'], ['No overlap', '900, 1000', '930, 1030'], ['Same minute', '900, 910', '910, 920'], ['All at once', '900, 900, 900', '1000, 1000, 1000']) },
  { id: 'job-sequencing', title: 'Job sequencing', group: G, blurb: 'Best job in the latest free slot', file: M + '05-job_sequencing.cpp', fns: ['vector<int> jobSequencing('], build: jobs, check: sameLength('dead', 'prof'), inputs: [ints('dead', 'Deadlines', '4, 1, 1, 1', 1, 7, [1, 7]), ints('prof', 'Profits', '20, 10, 40, 30', 1, 7, [1, 99])], examples: ex(['dead', 'prof'], ['Earlier slots used', '2, 1, 2, 1, 1', '99, 19, 27, 25, 15'], ['All fit', '1, 2, 3', '5, 5, 5'], ['One slot', '1, 1, 1', '7, 9, 8']) },
  { id: 'candy', title: 'Candy', group: G, blurb: 'One pass each way', file: M + '06-candy.cpp', fns: ['int candy'], build: candy, inputs: [ints('arr', 'Ratings', '1, 0, 2', 1, 10, [0, 9])], examples: ex(['arr'], ['Equal neighbours', '1, 2, 2'], ['A peak', '1, 3, 4, 5, 2'], ['Falling', '5, 4, 3, 2, 1'], ['One child', '7']) },
  { id: 'task-scheduler', title: 'Task scheduler', group: G, blurb: 'The busiest task sets the frame', file: M + '07-task_scheduler.cpp', fns: ['int leastInterval'], build: tasks, inputs: [{ key: 's', label: 'Tasks', kind: 'text', value: 'AAABBB', max: 16, pattern: /^[A-Z]+$/, hint: 'use capital letters' }, int('n', 'n (cooldown)', '2', 0, 6)], examples: ex(['s', 'n'], ['No cooldown', 'AAABBB', '0'], ['Enough variety', 'ACABDB', '1'], ['One task', 'AAAA', '3']) },
  { id: 'lru-cache-greedy', title: 'LRU cache (greedy module)', group: G, blurb: 'Insert, then evict the oldest', file: M + '08-lru_cache.cpp', fns: ['class LRUCache'], build: greedyLru, check: opsCheck, inputs: [int('cap', 'Capacity', '2', 1, 4), opsInput('put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, get 3, get 4')], examples: ex(['cap', 'ops'], ['Updating a key', '2', 'put 1 1, put 2 2, put 1 10, put 3 3, get 1, get 2'], ['Capacity 1', '1', 'put 5 50, put 6 60, get 5, get 6'], ['A read saves a key', '3', 'put 1 1, put 2 2, put 3 3, get 1, put 4 4, get 2, get 1']) },
  { id: 'insert-interval', title: 'Insert interval', group: G, blurb: 'Copy, merge, copy', file: M + '09-insert_interval.cpp', fns: ['vector<vector<int>> insert'], build: insertInterval, check: insertCheck, inputs: [pairs('m', 'Intervals (sorted, a pair per row)', '1, 2; 3, 5; 6, 7; 8, 10; 12, 16'), int('a', 'New start', '4', 0, 30), int('b', 'New end', '8', 0, 30)], examples: ex(['m', 'a', 'b'], ['At the end', '1, 3; 6, 9', '10', '12'], ['At the start', '5, 6; 8, 9', '1', '2'], ['Covers all', '2, 3; 5, 6', '1', '9']) },
  { id: 'remove-overlaps', title: 'Non-overlapping intervals', group: G, blurb: 'Keep the earliest end', file: M + '10-remove_overlapping_intervals.cpp', fns: ['int eraseOverlapIntervals'], build: removeOverlap, check: intervalsCheck, inputs: [pairs('m', 'Intervals (a pair per row)', '1, 2; 2, 3; 3, 4; 1, 3')], examples: ex(['m'], ['All the same', '1, 2; 1, 2; 1, 2'], ['Touching is fine', '1, 2; 2, 3'], ['One long one', '1, 10; 2, 3; 4, 5']) },
] satisfies Viz[];
