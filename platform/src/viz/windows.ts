// The sliding window and two pointer problems (the longest unique substring lives in arrays.ts).
import { type Args, cells, type Example, out, Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';
import { kDistinct } from './strings.ts';

const M = 'Module 10-Sliding Window & Two Pointers/01-Medium/';
const H = 'Module 10-Sliding Window & Two Pointers/02-Hard/';
const G = 'Sliding window and two pointers';

const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const ints = (key: string, label: string, value: string, min = 1, max = 12, range?: [number, number]) => ({ key, label, kind: 'ints' as const, value, min, max, ...(range ? { range } : {}) });
const int = (key: string, label: string, value: string, min: number, max: number) => ({ key, label, kind: 'int' as const, value, min, max });
const text = (key: string, label: string, value: string, max: number, pattern = /^[a-z]+$/, hint = 'use lowercase letters only') => ({ key, label, kind: 'text' as const, value, max, pattern, hint });
const q = (s: string) => `"${s}"`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** The array with the window [l, r] marked. */
const win = (a: Val[], l: number, r: number, t: Tones = {}, label?: string) => row(a, { ...span(l, r, 'mark'), ...t }, { l, ...(r < a.length ? { r } : {}) }, l <= r ? [l, r] : undefined, label);
const counts = (label: string, m: Map<Val, number>, hot?: Val): View => ({ k: 'map', label, entries: [...m].sort(([a], [b]) => (a < b ? -1 : 1)), hot, empty: 'empty window' });
const bump = (m: Map<Val, number>, k: Val, d: number) => {
  const v = (m.get(k) ?? 0) + d;
  if (v) m.set(k, v);
  else m.delete(k);
};

const longestOnes = ({ arr, k }: Args) => {
  const r = new Rec();
  let [l, c, res] = [0, 0, 0];
  let best: [number, number] = [0, -1];
  r.add('int l = 0, r = 0, c = 0, res = 0;', `Find the longest window with at most ${k} zero${k === 1 ? '' : 's'}: those are the ones you may flip.`, [row(arr)], { k, c, res });
  for (let rr = 0; rr < arr.length; rr++) {
    if (arr[rr] === 0) c++;
    r.add('if (arr[r] == 0) c++;', `Take in ${arr[rr]}. The window has ${plural(c, 'zero')}.`, [win(arr, l, rr, { [rr]: 'active' })], { k, c, res });
    while (c > k) {
      if (arr[l] === 0) c--;
      l++;
      r.add('l++;', `More than ${k} zeros: drop ${arr[l - 1]} from the left. ${plural(c, 'zero')} left.`, [win(arr, l, rr, { [l - 1]: 'dim' })], { k, c, res });
    }
    if (rr - l + 1 > res) best = [l, rr];
    res = Math.max(res, rr - l + 1);
    r.add('res = max(res, (r - l + 1));', `The window ${l}..${rr} has length ${rr - l + 1}. Best ${res}.`, [win(arr, l, rr)], { k, c, res });
  }
  r.add('return res;', `The longest run of 1s after up to ${k} flips has length ${res}.`, [row(arr, span(best[0], best[1], 'done'))], { k, c, res, ans: res });
  return r.frames;
};

const fruits = ({ arr }: Args) => {
  const r = new Rec();
  const mp = new Map<Val, number>();
  let [l, res] = [0, 0];
  let best: [number, number] = [0, -1];
  r.add('map<int, int> mp;', 'Two baskets hold two fruit types. Find the longest window with at most two distinct values.', [row(arr), counts('mp (fruit → count)', mp)], { res });
  for (let rr = 0; rr < arr.length; rr++) {
    bump(mp, arr[rr], 1);
    r.add('mp[arr[r]]++;', `Take in fruit ${arr[rr]}. The window has ${plural(mp.size, 'type')}.`, [win(arr, l, rr, { [rr]: 'active' }), counts('mp (fruit → count)', mp, arr[rr])], { res });
    while (mp.size > 2) {
      bump(mp, arr[l], -1);
      l++;
      r.add('l++;', `Three types: drop fruit ${arr[l - 1]} from the left${mp.has(arr[l - 1]) ? '' : `; type ${arr[l - 1]} is gone`}.`, [win(arr, l, rr, { [l - 1]: 'dim' }), counts('mp (fruit → count)', mp)], { res });
    }
    if (rr - l + 1 > res) best = [l, rr];
    res = Math.max(res, rr - l + 1);
    r.add('res = max(res, (r - l + 1));', `The window ${l}..${rr} fits in two baskets: length ${rr - l + 1}. Best ${res}.`, [win(arr, l, rr), counts('mp (fruit → count)', mp)], { res });
  }
  r.add('return res;', `At most ${res} fruits can be picked.`, [row(arr, span(best[0], best[1], 'done'))], { res, ans: res });
  return r.frames;
};

const replacement = ({ s, k }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const mp = new Map<Val, number>();
  let [l, mx, res] = [0, 0, 0];
  let best: [number, number] = [0, -1];
  r.add('map<char, int> mp;', `A window can be made one letter if all but its most common letter, at most ${k}, are changed. Find the longest such window.`, [row(c), counts('mp', mp)], { k, mx, res });
  for (let rr = 0; rr < c.length; rr++) {
    bump(mp, c[rr], 1);
    mx = Math.max(mx, mp.get(c[rr])!);
    r.add('mx = max(mx, mp[s[r]]);', `Take in '${c[rr]}'. The most copies of one letter seen in a window is ${mx}. Letters to change: ${rr - l + 1} - ${mx} = ${rr - l + 1 - mx}.`, [win(c, l, rr, { [rr]: 'active' }), counts('mp', mp, c[rr])], { k, mx, res });
    while (rr - l + 1 - mx > k) {
      bump(mp, c[l], -1);
      l++;
      r.add('l++;', `That is more than ${k}: drop '${c[l - 1]}' from the left. mx is not lowered; a stale mx only stops the window from growing, it never lets a bad one count.`, [win(c, l, rr, { [l - 1]: 'dim' }), counts('mp', mp)], { k, mx, res });
    }
    if (rr - l + 1 > res) best = [l, rr];
    res = Math.max(res, rr - l + 1);
    r.add('res = max(res, (r - l + 1));', `The window ${l}..${rr} has length ${rr - l + 1}. Best ${res}.`, [win(c, l, rr), counts('mp', mp)], { k, mx, res });
  }
  r.add('return res;', `The longest window that can be made one letter has length ${res}.`, [row(c, span(best[0], best[1], 'done'))], { k, mx, res, ans: res });
  return r.frames;
};

const prefixCount = ({ arr, k }: Args) => {
  const r = new Rec();
  const mp = new Map<Val, number>([[0, 1]]);
  let [res, pre] = [0, 0];
  r.add('mp[0] = 1;', `A subarray i..j sums to ${k} when prefix(j) - prefix(i - 1) = ${k}. Count earlier prefixes equal to the current one minus ${k}. The empty prefix 0 is there from the start.`, [row(arr), counts('mp (prefix sum → times seen)', mp)], { pre, res });
  (arr as number[]).forEach((x, i) => {
    pre += x;
    const add = mp.get(pre - k) ?? 0;
    res += add;
    r.add('res += mp[pre - k];', `Prefix up to ${i} is ${pre}. Earlier prefixes equal to ${pre} - ${k} = ${pre - k}: ${add}. Each starts a subarray ending at ${i} with sum ${k}. res = ${res}.`, [row(arr, { ...span(0, i, 'mark'), [i]: 'active' }, { i }), counts('mp (prefix sum → times seen)', mp, pre - k)], { pre, res });
    bump(mp, pre, 1);
    r.add('mp[pre]++;', `Record prefix ${pre} only now, so it is not paired with itself when ${k} is 0.`, [row(arr, { [i]: 'active' }, { i }), counts('mp (prefix sum → times seen)', mp, pre)], { pre, res });
  });
  r.add('return res;', `${plural(res, 'subarray')} sum to ${k}.`, [row(arr)], { pre, res, ans: res });
  return r.frames;
};

/** exactly(k) = atMost(k) - atMost(k - 1), with a window weighted by `w`. */
const atMostTwice = (w: (x: number) => number, what: string, lines: { grow: string; count: string; done: string; neg: string; ret: string }) => ({ arr, k }: Args) => {
  const r = new Rec();
  const solve = (kk: number) => {
    if (kk < 0) {
      r.add(lines.neg, `solve(${kk}): no subarray has fewer than 0 ${what}, so 0.`, [row(arr)], { k: kk });
      return 0;
    }
    let [l, sum, cnt] = [0, 0, 0];
    for (let rr = 0; rr < arr.length; rr++) {
      sum += w(arr[rr]);
      r.add(lines.grow, `solve(${kk}): take in ${arr[rr]}. The window holds ${sum} ${what}.`, [win(arr, l, rr, { [rr]: 'active' })], { k: kk, cnt });
      while (sum > kk) {
        sum -= w(arr[l]);
        l++;
        r.add('l++;', `More than ${kk}: drop ${arr[l - 1]} from the left.`, [win(arr, l, rr, { [l - 1]: 'dim' })], { k: kk, cnt });
      }
      cnt += rr - l + 1;
      r.add(lines.count, `Every subarray ending at ${rr} that starts in ${l}..${rr} has at most ${kk} ${what}: add ${rr - l + 1}. Total ${cnt}.`, [win(arr, l, rr)], { k: kk, cnt });
    }
    r.add(lines.done, `solve(${kk}) = ${cnt}.`, [row(arr)], { k: kk, cnt });
    return cnt;
  };
  const a = solve(k);
  const b = solve(k - 1);
  r.add(lines.ret, `Exactly ${k} = (at most ${k}) - (at most ${k - 1}) = ${a} - ${b} = ${a - b}.`, [row(arr)], { ans: a - b });
  return r.frames;
};

const allThree = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const last: Record<string, number> = { a: -1, b: -1, c: -1 };
  let res = 0;
  r.add('int a = -1, b = -1, c = -1, res = 0;', 'Remember the last index of each letter. A substring ending at i holds all three when it starts at or before the earliest of those three.', [row(c)], { res });
  c.forEach((ch, i) => {
    last[ch] = i;
    const ptr = Object.fromEntries(Object.entries(last).filter(([, v]) => v >= 0));
    if (Object.values(last).some((v) => v < 0)) {
      r.add('if (a != -1 && b != -1 && c != -1)', `'${ch}' at ${i}. ${Object.keys(last).filter((x) => last[x] < 0).join(' and ')} not seen yet, so no substring ending here works.`, [row(c, { [i]: 'active' }, ptr)], { res });
      return;
    }
    const early = Math.min(...Object.values(last));
    res += early + 1;
    r.add('res += early + 1;', `'${ch}' at ${i}. The earliest of the last a, b, c is at ${early}: starts 0..${early} all work. Add ${early + 1}. res = ${res}.`, [row(c, { ...span(0, early, 'mark'), [i]: 'active' }, ptr, [0, i])], { res });
  });
  r.add('return res;', `${plural(res, 'substring')} contain a, b and c.`, [row(c)], { res, ans: res });
  return r.frames;
};

const cards = ({ arr, k }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const taken = (front: number) => ({ ...span(0, front - 1, 'mark'), ...span(n - (k - front), n - 1, 'mark') }) as Tones;
  let res = arr.slice(0, k).reduce((a: number, b: number) => a + b, 0);
  r.add('res += arr[i];', `Start with all ${k} cards from the front: ${res}.`, [row(arr, taken(k))], { curr: res, res });
  let curr = res;
  let bestFront = k;
  for (let i = k - 1; i >= 0; i--) {
    curr = curr - arr[i] + arr[n - k + i];
    if (curr > res) bestFront = i;
    res = Math.max(res, curr);
    r.add('res = max(res, curr);', `Give back ${arr[i]} from the front, take ${arr[n - k + i]} from the back: ${i} front + ${k - i} back = ${curr}. Best ${res}.`, [row(arr, { ...taken(i), [i]: 'dim', [n - k + i]: 'change' })], { curr, res });
  }
  r.add('return res;', `The best score is ${res}.`, [row(arr, Object.fromEntries(Object.keys(taken(bestFront)).map((x) => [x, 'done'])))], { curr, res, ans: res });
  return r.frames;
};

const cardsPrefix = ({ arr, k }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const pre: Val[] = Array(n + 1).fill('');
  const suf: Val[] = Array(n + 1).fill('');
  pre[0] = 0;
  suf[n] = 0;
  const tables = (pt: Tones = {}, st: Tones = {}, sl = 'suf') => [{ k: 'array', label: 'pre', cells: cells(pre), tones: pt } as View, { k: 'array', label: sl, cells: cells(suf), tones: st } as View];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += arr[i];
    pre[i + 1] = sum;
    r.add('pre[i + 1] = sum;', `pre[${i + 1}] = sum of the first ${i + 1} cards = ${sum}.`, [row(arr, { ...span(0, i, 'mark') }), ...tables({ [i + 1]: 'change' })]);
  }
  sum = 0;
  for (let i = n - 1; i >= 0; i--) {
    sum += arr[i];
    suf[i] = sum;
    r.add('suf[i] = sum;', `suf[${i}] = sum of cards ${i}..${n - 1} = ${sum}.`, [row(arr, span(i, n - 1, 'mark')), ...tables({}, { [i]: 'change' })]);
  }
  suf.reverse();
  r.add('reverse(begin(suf), end(suf));', 'Reversed, suf[j] is the sum of the last j cards.', [row(arr), ...tables({}, {}, 'suf (reversed)')]);
  let res = 0;
  for (let i = 0; i <= k; i++) {
    const v = (pre[i] as number) + (suf[k - i] as number);
    res = Math.max(res, v);
    r.add('res = max(res, (pre[i] + suf[k - i]));', `${i} from the front + ${k - i} from the back = ${pre[i]} + ${suf[k - i]} = ${v}. Best ${res}.`, [row(arr, { ...span(0, i - 1, 'mark'), ...span(n - (k - i), n - 1, 'mark') }), ...tables({ [i]: 'compare' }, { [k - i]: 'compare' }, 'suf (reversed)')], { res });
  }
  r.add('return res;', `The best score is ${res}.`, [row(arr)], { res, ans: res });
  return r.frames;
};

const kUniques = ({ s, k }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const mp = new Map<Val, number>();
  let [l, best] = [0, -1];
  r.add('int l = 0, r = 0, c = -1;', `Find the longest substring with exactly ${plural(k, 'distinct character')}. c stays -1 if there is none.`, [row(c), counts('mp', mp)], { c: best });
  for (let rr = 0; rr < c.length; rr++) {
    bump(mp, c[rr], 1);
    r.add('mp[s[r]]++;', `Take in '${c[rr]}'. The window has ${plural(mp.size, 'distinct character')}.`, [win(c, l, rr, { [rr]: 'active' }), counts('mp', mp, c[rr])], { c: best });
    while (mp.size > k) {
      bump(mp, c[l], -1);
      l++;
      r.add('l++;', `More than ${k}: drop '${c[l - 1]}' from the left.`, [win(c, l, rr, { [l - 1]: 'dim' }), counts('mp', mp)], { c: best });
    }
    if (mp.size === k) {
      best = Math.max(best, rr - l + 1);
      r.add('c = max(c, r - l + 1);', `Exactly ${k} distinct: the window ${l}..${rr} has length ${rr - l + 1}. Best ${best}.`, [win(c, l, rr, span(l, rr, 'done')), counts('mp', mp)], { c: best });
    } else r.add('if ((int)mp.size() == k)', `Only ${mp.size} distinct so far: not a candidate.`, [win(c, l, rr), counts('mp', mp)], { c: best });
  }
  r.add('return c;', best < 0 ? `No substring has exactly ${k} distinct characters: -1.` : `The longest has length ${best}.`, [row(c)], { c: best, ans: best });
  return r.frames;
};

const minWindow = ({ s, t }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const m = t.length;
  const need = new Map<Val, number>();
  for (const ch of t as string) bump(need, ch, 1);
  const mp = new Map<Val, number>(need);
  const shown = () => new Map([...mp].filter(([key]) => need.has(key)));
  let [l, cnt, len, st] = [0, 0, Infinity, -1];
  const best = () => out('best so far', st < 0 ? [] : c.slice(st, st + len));
  r.add('for (char i : t) mp[i]++;', `mp counts what the window still owes for each letter of ${q(t)}. c counts how many of the ${m} letters are covered.`, [row(c), counts('mp (still needed)', shown()), best()], { c: cnt });
  for (let rr = 0; rr < c.length; rr++) {
    mp.set(c[rr], (mp.get(c[rr]) ?? 0) - 1);
    const useful = mp.get(c[rr])! >= 0;
    if (useful) cnt++;
    r.add('if (mp[s[r]] >= 0) c++;', `Take in '${c[rr]}'. ${useful ? `It was still needed: c = ${cnt}.` : need.has(c[rr]) ? 'There are already enough of it.' : `${q(t)} does not need it.`}`, [win(c, l, rr, { [rr]: useful ? 'change' : 'active' }), counts('mp (still needed)', shown(), c[rr]), best()], { c: cnt });
    while (cnt === m) {
      const better = rr - l + 1 < len;
      if (better) [len, st] = [rr - l + 1, l];
      mp.set(c[l], mp.get(c[l])! + 1);
      const broke = mp.get(c[l])! > 0;
      if (broke) cnt--;
      l++;
      r.add('if (mp[s[l]] > 0) c--;', `The window ${l - 1}..${rr} covers ${q(t)}${better ? `: the shortest so far, ${q(c.slice(st, st + len).join(''))}` : ''}. Drop '${c[l - 1]}' from the left${broke ? ': it was needed, so the window no longer covers t' : ''}.`, [win(c, l, rr, { [l - 1]: 'dim' }), counts('mp (still needed)', shown(), c[l - 1]), best()], { c: cnt });
    }
  }
  const ans = st < 0 ? '' : c.slice(st, st + len).join('');
  r.add(st < 0 ? 'if (st == -1) return "";' : 'return s.substr(st, len);', st < 0 ? `No window covers ${q(t)}: "".` : `The shortest window is ${q(ans)}.`, [row(c, st < 0 ? {} : span(st, st + len - 1, 'done'))], { c: cnt, ans });
  return r.frames;
};

const minSubseq = ({ s, t }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const [n, m] = [c.length, t.length];
  let [bestLen, bestSt, i] = [Infinity, -1, 0];
  const tv = (j: number, done: number[] = []) => row([...t], { ...Object.fromEntries(done.map((x) => [x, 'done'])), ...(j >= 0 && j < m ? { [j]: 'active' } : {}) }, j >= 0 && j < m ? { j } : {}, undefined, 't');
  const best = () => out('best so far', bestSt < 0 ? [] : c.slice(bestSt, bestSt + bestLen));
  r.add('int i = 0;', `Find the shortest window of ${q(s)} that has ${q(t)} as a subsequence. Scan forward to complete t, then backward to tighten the start.`, [row(c), tv(0), best()]);
  while (i < n) {
    let j = 0;
    while (i < n) {
      if (c[i] === t[j]) {
        j++;
        r.add('j++;', `Forward: s[${i}] = '${c[i]}' matches t[${j - 1}].`, [row(c, { [i]: 'change' }, { i }), tv(j, [...Array(j).keys()]), best()]);
      }
      if (j === m) break;
      i++;
    }
    if (j !== m) {
      r.add('break;@2', `The rest of s cannot complete ${q(t)}: stop.`, [row(c), tv(j), best()]);
      break;
    }
    const end = i;
    j = m - 1;
    while (j >= 0) {
      if (c[i] === t[j]) {
        j--;
        r.add('j--;', `Backward from ${end}: s[${i}] = '${c[i]}' matches t[${j + 1}].`, [row(c, { ...span(i, end, 'mark'), [i]: 'change' }, { i }, [i, end]), tv(j), best()]);
      }
      i--;
    }
    const start = i + 1;
    if (end - start + 1 < bestLen) {
      [bestLen, bestSt] = [end - start + 1, start];
      r.add('bestSt = start;', `The window ${start}..${end}, ${q(c.slice(start, end + 1).join(''))}, is the shortest so far.`, [row(c, span(start, end, 'done'), {}, [start, end]), tv(-1), best()]);
    } else r.add('if ((end - start + 1) < bestLen)', `The window ${start}..${end} is not shorter than ${bestLen}.`, [row(c, span(start, end, 'mark'), {}, [start, end]), tv(-1), best()]);
    i = start + 1;
  }
  const ans = bestSt < 0 ? '' : c.slice(bestSt, bestSt + bestLen).join('');
  r.add(bestSt < 0 ? 'return "";' : 'return s.substr(bestSt, bestLen);', bestSt < 0 ? `${q(t)} is not a subsequence of ${q(s)}: "".` : `The shortest window is ${q(ans)}.`, [row(c, bestSt < 0 ? {} : span(bestSt, bestSt + bestLen - 1, 'done')), best()], { ans });
  return r.frames;
};

const bits: [number, number] = [0, 1];
const cardCheck = ({ arr, k }: Args) => (k <= arr.length ? null : 'k: must not be larger than the number of cards.');

export default [
  { id: 'max-ones-iii', title: 'Max consecutive ones III', group: G, blurb: 'A window with at most k zeros', file: M + '02-max_consecutive_ones_III.cpp', fns: ['int longestOnes'], build: longestOnes, inputs: [ints('arr', 'Array', '1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0', 1, 12, bits), int('k', 'k (flips)', '2', 0, 12)], examples: ex(['arr', 'k'], ['No flips', '1, 0, 1, 1, 0, 1', '0'], ['All zeros', '0, 0, 0', '1'], ['Enough flips', '0, 1, 0', '5']) },
  { id: 'fruit-baskets', title: 'Fruit into baskets', group: G, blurb: 'At most two types in the window', file: M + '03-fruits_into_baskets.cpp', fns: ['int totalFruit'], build: fruits, inputs: [ints('arr', 'Fruit types', '1, 2, 3, 2, 2', 1, 12, [0, 9])], examples: ex(['arr'], ['One type', '4, 4, 4'], ['Alternating', '1, 2, 1, 2, 1'], ['Three types early', '0, 1, 2, 2'], ['Long tail', '3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4']) },
  { id: 'char-replacement', title: 'Longest repeating character replacement', group: G, blurb: 'Window length minus its majority', file: M + '04-longest_repeating_character_replacement.cpp', fns: ['int characterReplacement'], build: replacement, inputs: [text('s', 's', 'aababba', 14, /^[A-Z]+$/i, 'use letters only'), int('k', 'k', '1', 0, 14)], examples: ex(['s', 'k'], ['Two changes', 'ABAB', '2'], ['No changes', 'AABBB', '0'], ['All the same', 'AAAA', '1']) },
  { id: 'binary-sum-prefix', title: 'Binary subarrays with sum (prefix sums)', group: G, blurb: 'Count earlier prefixes', file: M + '05-binary_subarray_with_sum.cpp', fns: ['int numSubarraysWithSum'], build: prefixCount, inputs: [ints('arr', 'Array', '1, 0, 1, 0, 1', 1, 10, bits), int('k', 'goal', '2', 0, 10)], examples: ex(['arr', 'k'], ['Goal 0', '0, 0, 0, 0, 0', '0'], ['Goal too big', '1, 1', '3'], ['All ones', '1, 1, 1, 1', '2']) },
  { id: 'binary-sum-window', title: 'Binary subarrays with sum (windows)', group: G, blurb: 'At most k minus at most k - 1', file: M + '05-binary_subarray_with_sum_II.cpp', fns: ['int solve', 'int numSubarraysWithSum'], build: atMostTwice((x) => x, 'sum', { grow: 'sum += arr[r];', count: 'cnt += (r - l + 1);', done: 'return cnt;', neg: 'if (k < 0) return 0;', ret: 'return solve(arr, k) - solve(arr, k - 1);' }), inputs: [ints('arr', 'Array', '1, 0, 1, 0, 1', 1, 10, bits), int('k', 'goal', '2', 0, 10)], examples: ex(['arr', 'k'], ['Goal 0', '0, 0, 1, 0', '0'], ['Goal too big', '1, 1', '3'], ['All ones', '1, 1, 1, 1', '2']) },
  { id: 'nice-subarrays', title: 'Count nice subarrays', group: G, blurb: 'Odd numbers act as ones', file: M + '06-nice_subarrays.cpp', fns: ['int solve', 'int numberOfSubarrays'], build: atMostTwice((x) => Math.abs(x) % 2, 'odd numbers', { grow: 'if (arr[r] & 1) odd++;', count: 'c += (r - l + 1);', done: 'return c;', neg: 'if (k < 0) return 0;', ret: 'return solve(arr, k) - solve(arr, k - 1);' }), inputs: [ints('arr', 'Array', '1, 1, 2, 1, 1', 1, 10, [1, 99]), int('k', 'k', '3', 1, 10)], examples: ex(['arr', 'k'], ['No odd numbers', '2, 4, 6', '1'], ['Evens around', '2, 2, 2, 1, 2, 2, 1, 2, 2, 2', '2'], ['One odd', '3', '1']) },
  { id: 'all-three-chars', title: 'Substrings with all three characters', group: G, blurb: 'Last seen index of a, b and c', file: M + '07-substrings_containing_all_chars.cpp', fns: ['int numberOfSubstrings'], build: allThree, inputs: [text('s', 's', 'abcabc', 14, /^[abc]+$/, 'use only a, b and c')], examples: ex(['s'], ['Late c', 'aaacb'], ['Just abc', 'abc'], ['Missing a letter', 'abab']) },
  { id: 'card-points', title: 'Maximum points from cards', group: G, blurb: 'Trade a front card for a back card', file: M + '08-max_points_from_cards.cpp', fns: ['int maxScore'], build: cards, check: cardCheck, inputs: [ints('arr', 'Cards', '1, 2, 3, 4, 5, 6, 1', 1, 10, [0, 99]), int('k', 'k', '3', 1, 10)], examples: ex(['arr', 'k'], ['Take everything', '9, 7, 7, 9, 7, 7, 9', '7'], ['All equal', '2, 2, 2', '2'], ['Middle out of reach', '1, 99, 1', '1']) },
  { id: 'card-points-prefix', title: 'Maximum points from cards (prefix sums)', group: G, blurb: 'Front sums plus back sums', file: M + '08-max_points_from_cards_II.cpp', fns: ['int maxScore'], build: cardsPrefix, check: cardCheck, inputs: [ints('arr', 'Cards', '1, 2, 3, 4, 5, 6, 1', 1, 8, [0, 99]), int('k', 'k', '3', 1, 8)], examples: ex(['arr', 'k'], ['Take everything', '9, 7, 7, 9', '4'], ['All equal', '2, 2, 2', '2'], ['One card', '5', '1']) },
  { id: 'k-unique-substring', title: 'Longest substring with k uniques', group: G, blurb: 'Exactly k distinct in the window', file: H + '01-longest_substring_with_k_uniques.cpp', fns: ['int longestKSubstr'], build: kUniques, inputs: [text('s', 's', 'aabacbebebe', 14), int('k', 'k', '3', 1, 14)], examples: ex(['s', 'k'], ['Not enough letters', 'aaaa', '2'], ['k = 1', 'aabbb', '1'], ['Whole string', 'abc', '3']) },
  { id: 'k-different-window', title: 'Subarrays with k different integers', group: G, blurb: 'At most k minus at most k - 1', file: H + '02-subarrays_with_k_different_integers.cpp', fns: ['int atMostK', 'int subarraysWithKDistinct'], build: kDistinct, inputs: [ints('arr', 'Array', '1, 2, 1, 2, 3', 1, 8, [1, 9]), int('k', 'k', '2', 1, 5)], examples: ex(['arr', 'k'], ['k = 3', '1, 2, 1, 3, 4', '3'], ['All the same', '5, 5, 5, 5', '1'], ['k too big', '1, 2', '3']) },
  { id: 'min-window-substring', title: 'Minimum window substring', group: G, blurb: 'Grow until covered, then shrink', file: H + '03-minimum_window_substring.cpp', fns: ['string minWindow'], build: minWindow, inputs: [text('s', 's', 'ADOBECODEBANC', 14, /^[A-Za-z]+$/, 'use letters only'), text('t', 't', 'ABC', 6, /^[A-Za-z]+$/, 'use letters only')], examples: ex(['s', 't'], ['Whole string', 'a', 'a'], ['Not enough copies', 'a', 'aa'], ['Repeated letters', 'aabbcab', 'abb']) },
  { id: 'min-window-subsequence', title: 'Minimum window subsequence', group: G, blurb: 'Forward to finish, backward to tighten', file: H + '04-minimum_window_subsequence.cpp', fns: ['string minWindowSubsequence'], build: minSubseq, inputs: [text('s', 's', 'abcdebdde', 12), text('t', 't', 'bde', 4)], examples: ex(['s', 't'], ['Not there', 'abc', 'cb'], ['Whole string', 'ab', 'ab'], ['Later is shorter', 'axxbyab', 'ab']) },
] satisfies Viz[];
