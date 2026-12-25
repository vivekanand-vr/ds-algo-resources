import { type Args, cells, Rec, type Tones, type TreeNode, type View, type Viz } from './core.ts';

const D = 'Module 16-Dynamic Programming/01-1D DP/';
const row = (label: string, a: (number | string)[], tones: Tones = {}, ptr?: Record<string, number>, range?: [number, number]): View => ({ k: 'array', label, cells: cells(a), tones, ptr, range });

const stairs = ({ n }: Args) => {
  const r = new Rec();
  const dp: (number | string)[] = Array(n + 1).fill(-1);
  // filled while recursing; every frame shares it, so the tree keeps one layout while it grows
  const nodes: TreeNode[] = [];
  const tones: Tones = {};
  const view = (id: number, i?: number): View[] => [
    { k: 'tree', label: 'calls: each node is countWays(n)', nodes, shown: nodes.length, tones: { ...tones, [id]: 'active' } },
    row('dp', dp, i === undefined ? {} : { [i]: 'change' }),
  ];
  const go = (i: number, parent: number | null): number => {
    const id = nodes.length;
    nodes.push({ id, v: i, parent });
    if (i <= 2) {
      r.add('if (n <= 2) return n', `Step ${i} is a base case: ${i} way${i > 1 ? 's' : ''}.`, view(id), { n: i });
      tones[id] = 'done';
      return i;
    }
    if (dp[i] !== -1) {
      r.add('if (dp[n] != -1) return dp[n]', `dp[${i}] is already ${dp[i]}. Reuse it, so nothing below this call runs again.`, view(id, i), { n: i });
      tones[id] = 'mark';
      return dp[i] as number;
    }
    r.add('int countWays', `dp[${i}] is empty. The last move onto step ${i} came from step ${i - 1} or step ${i - 2}, so ask for both.`, view(id), { n: i });
    const a = go(i - 1, id);
    const b = go(i - 2, id);
    dp[i] = a + b;
    r.add('return dp[n] = countWays', `${a} + ${b} = ${a + b}. Store it in dp[${i}] before returning.`, view(id, i), { n: i });
    tones[id] = 'done';
    return a + b;
  };
  r.add('vector<int> dp(n + 1, -1)', 'dp remembers each answer. -1 means it is not computed yet.', [row('dp', dp)], { n });
  const ans = go(n, null);
  r.add('return countWays(n, dp)', `There ${ans === 1 ? 'is 1 way' : `are ${ans} ways`} to climb ${n} step${n > 1 ? 's' : ''}, found with ${nodes.length} call${nodes.length > 1 ? 's' : ''}.`, [{ k: 'tree', label: 'calls: each node is countWays(n)', nodes, shown: nodes.length, tones: { ...tones } }, row('dp', dp)], { n, ans });
  return r.frames;
};

/** Which houses make up dp[hi], reading the choices backwards. */
const chosen = (best: (i: number) => number, lo: number, hi: number) => {
  const out: Tones = {};
  for (let i = hi; i >= lo; ) {
    if (best(i) === best(i - 1) && i > lo) i--;
    else {
      out[i] = 'done';
      i -= 2;
    }
  }
  return out;
};

const robber = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const dp: (number | string)[] = Array(n).fill('');
  const views = (a: Tones, d: Tones, i?: number): View[] => [row('nums', arr, a, i === undefined ? undefined : { i }), row('dp: best sum up to here', dp, d)];
  dp[0] = arr[0];
  r.add('dp[0] = nums[0]', `With only the first element, the best sum is ${arr[0]}.`, views({ 0: 'active' }, { 0: 'change' }));
  for (let i = 1; i < n; i++) {
    const before = i >= 2 ? (dp[i - 2] as number) : 0;
    const pick = arr[i] + before;
    const skip = dp[i - 1] as number;
    r.add('int pick = nums[i]', `Pick ${arr[i]}: index ${i - 1} is then off limits, so add ${i >= 2 ? `dp[${i - 2}] = ${before}` : 'nothing'}. That gives ${pick}.`, views({ [i]: 'active', [i - 1]: 'dim' }, i >= 2 ? { [i - 2]: 'compare' } : {}, i), { i, pick });
    r.add('int skip = dp[i - 1]', `Skip ${arr[i]}: the best stays dp[${i - 1}] = ${skip}.`, views({ [i]: 'active' }, { [i - 1]: 'compare' }, i), { i, pick, skip });
    dp[i] = Math.max(pick, skip);
    r.add('dp[i] = max(pick, skip)', `max(${pick}, ${skip}) = ${dp[i]}, so ${pick > skip ? 'picking wins' : pick === skip ? 'both are equal' : 'skipping wins'}.`, views({ [i]: 'active' }, { [i]: 'change' }, i), { i, pick, skip });
  }
  r.add('return dp[n - 1]', `The best sum is ${dp[n - 1]}. The highlighted elements add up to it, and no two are neighbours.`, views(chosen((i) => (i < 0 ? 0 : (dp[i] as number)), 0, n - 1), { [n - 1]: 'done' }), { ans: dp[n - 1] });
  return r.frames;
};

const robberCircle = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  if (n === 1) {
    r.add('if (n == 1) return nums[0]', `A single house has no neighbours. Rob it: ${arr[0]}.`, [row('nums', arr, { 0: 'done' })], { ans: arr[0] });
    return r.frames;
  }
  r.add('int n = nums.size()', `The houses form a circle, so house 0 and house ${n - 1} are neighbours and cannot both be robbed.`, [row('nums', arr, { 0: 'compare', [n - 1]: 'compare' })], { n });
  const line = (lo: number, hi: number, at: string) => {
    const cur: (number | string)[] = Array(n).fill('');
    let prev2 = 0;
    let prev1 = 0;
    const out: Tones = { [lo ? 0 : n - 1]: 'dim' };
    const views = (a: Tones, d: Tones, ptr?: Record<string, number>): View[] => [row('nums', arr, { ...out, ...a }, ptr, [lo, hi]), row('cur at each house', cur, d)];
    r.add(at, `Leave out house ${lo ? 0 : n - 1}. Houses ${lo} to ${hi} are now an ordinary line.`, views({}, {}), { prev2, prev1 });
    for (let i = lo; i <= hi; i++) {
      const pick = arr[i] + prev2;
      const old = prev1;
      cur[i] = Math.max(pick, old);
      r.add('int cur = max(nums[i] + prev2, prev1)', `Rob house ${i}: ${arr[i]} + ${prev2} = ${pick}. Leave it: ${old}. The better one is ${cur[i]}.`, views({ [i]: 'active' }, { [i]: 'change' }, { i }), { i, prev2, prev1, cur: cur[i] });
      prev2 = prev1;
      prev1 = cur[i] as number;
      r.add('prev1 = cur', `Move on: prev2 = ${prev2}, prev1 = ${prev1}.`, views({ [i]: 'active' }, { ...(i > lo ? { [i - 1]: 'mark' } : {}), [i]: 'mark' }, { i }), { i, prev2, prev1 });
    }
    const picked = chosen((i) => (i < lo ? 0 : (cur[i] as number)), lo, hi);
    r.add('return prev1', `The best for houses ${lo} to ${hi} is ${prev1}.`, views(picked, { [hi]: 'done' }), { prev1 });
    return { best: prev1, picked };
  };
  const a = line(0, n - 2, 'return max(robLine(nums, 0, n - 2)');
  const b = line(1, n - 1, 'robLine(nums, 1, n - 1)');
  const win = a.best >= b.best ? a : b;
  r.add('return max(robLine(nums, 0, n - 2)', `max(${a.best}, ${b.best}) = ${win.best}. The highlighted houses add up to it.`, [row('nums', arr, win.picked)], { ans: win.best });
  return r.frames;
};

const group = 'Dynamic programming';
export default [
  { id: 'climbing-stairs', title: 'Climbing stairs', group, blurb: 'Memoization cuts off repeated calls', file: D + '01-climbing_stairs.cpp', fns: ['int countWays', 'int climbStairsMemo'], build: stairs, inputs: [{ key: 'n', label: 'Steps', kind: 'int', value: '6', min: 1, max: 9 }] },
  { id: 'house-robber', title: 'House robber', group, blurb: 'Pick it or skip it, one cell at a time', file: D + '04-house_robber.cpp', fns: ['int robTab('], build: robber, inputs: [{ key: 'arr', label: 'Money in each house', kind: 'ints', value: '2, 7, 9, 3, 1', min: 1, max: 10, range: [0, 99] }] },
  { id: 'house-robber-circle', title: 'House robber II', group, blurb: 'Break the circle into two lines', file: D + '05-house_robber_II.cpp', fns: ['int robLine(', 'int rob('], build: robberCircle, inputs: [{ key: 'arr', label: 'Money in each house', kind: 'ints', value: '2, 7, 9, 3, 1', min: 1, max: 10, range: [0, 99] }] },
] satisfies Viz[];
