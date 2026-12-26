import { type Args, Rec, row, span, type Tones, type View, type Viz } from './core.ts';

const A = 'Module 03-Arrays/';

const twoSum = ({ arr, k }: Args) => {
  const r = new Rec();
  const mp = new Map<number, number>();
  const map = (hot?: number): View => ({ k: 'map', label: 'mp (value → index)', entries: [...mp], hot, empty: 'nothing seen yet' });
  r.add('map<int, int> mp', `Find two values that add up to ${k}. The map remembers values already passed.`, [row(arr), map()], { k });
  for (let i = 0; i < arr.length; i++) {
    const need = k - arr[i];
    const hit = mp.get(need);
    r.add('if(mp.find(k - arr[i])', `arr[${i}] = ${arr[i]} needs ${k} - ${arr[i]} = ${need}. ${hit === undefined ? `${need} is not in the map.` : `${need} is in the map, at index ${hit}.`}`, [row(arr, { ...(hit !== undefined ? { [hit]: 'done' } : {}), [i]: 'active' }, { i }), map(hit === undefined ? undefined : need)], { i, need });
    if (hit !== undefined) {
      r.add('return { mp[k - arr[i]], i }', `Return {${hit}, ${i}}, because ${need} + ${arr[i]} = ${k}.`, [row(arr, { [hit]: 'done', [i]: 'done' }), map(need)], { i, need });
      return r.frames;
    }
    mp.set(arr[i], i);
    r.add('mp[arr[i]] = i', `Store ${arr[i]} → ${i} for the values still to come.`, [row(arr, { [i]: 'active' }, { i }), map(arr[i])], { i, need });
  }
  r.add('return { 0, 1 }', `No pair adds up to ${k}. The problem promises one, so this fallback is never meant to run.`, [row(arr), map()]);
  return r.frames;
};

const moveZeros = ({ arr }: Args) => {
  const r = new Rec();
  const a = [...arr];
  let ind = 0;
  const kept = () => span(0, ind - 1, 'done');
  r.add('int ind = 0', 'ind marks the slot where the next non-zero value will go.', [row(a, {}, { ind })], { ind });
  for (let i = 0; i < a.length; i++) {
    r.add('if (arr[i] != 0)', a[i] !== 0 ? `arr[${i}] = ${a[i]} is not zero, so keep it.` : `arr[${i}] is zero. Skip it; ind stays at ${ind}.`, [row(a, { ...kept(), [i]: 'active' }, { ind, i })], { i, ind });
    if (a[i] !== 0) {
      a[ind++] = a[i];
      r.add('arr[ind++] = arr[i]', `Write ${a[i]} into slot ${ind - 1}, then move ind to ${ind}.`, [row(a, { ...kept(), [ind - 1]: 'change' }, { ...(ind < a.length ? { ind } : {}), i })], { i, ind });
    }
  }
  const from = ind;
  for (let i = ind; i < a.length; i++) a[i] = 0;
  r.add('fill(arr.begin() + ind', from < a.length ? `All non-zero values are packed at the front. Fill from index ${from} with zeros.` : 'There were no zeros, so nothing is left to fill.', [row(a, { ...span(0, from - 1, 'done'), ...span(from, a.length - 1, 'change') })], { ind });
  return r.frames;
};

const kadane = ({ arr }: Args) => {
  const r = new Rec();
  let sum = arr[0];
  let res = arr[0];
  let from = 0;
  let best: [number, number] = [0, 0];
  const view = (i: number, tone: 'active' | 'change' = 'active') => row(arr, { ...span(best[0], best[1], 'done'), [i]: tone }, { i }, [from, i]);
  r.add('int res = nums[0]', `Start with the first value alone: sum = res = ${sum}.`, [view(0)], { sum, res });
  for (let i = 1; i < arr.length; i++) {
    const x = arr[i];
    const ext = sum + x;
    if (x > ext) from = i;
    sum = Math.max(x, ext);
    r.add('sum = max(nums[i], sum + nums[i])', x > ext ? `Extending gives ${ext}, but ${x} alone is better. Start a new subarray here.` : `Extending gives ${ext}, at least as good as ${x} alone. Keep going.`, [view(i)], { i, sum, res });
    if (sum > res) {
      res = sum;
      best = [from, i];
      r.add('res = max(res, sum)', `${sum} beats the old best. Best subarray is now ${best[0]}..${best[1]}.`, [view(i, 'change')], { i, sum, res });
    } else r.add('res = max(res, sum)', `${sum} does not beat ${res}, so the best stays.`, [view(i)], { i, sum, res });
  }
  r.add('return res', `The largest subarray sum is ${res}, from index ${best[0]} to ${best[1]}.`, [row(arr, span(best[0], best[1], 'done'), undefined, best)], { res });
  return r.frames;
};

const majority = ({ arr }: Args) => {
  const r = new Rec();
  let c = 0;
  let curr = arr[0];
  const view = (i: number): View => row(arr, { ...Object.fromEntries(arr.map((v: number, k: number) => [k, v === curr && k < i ? 'mark' : undefined]).filter((e: any) => e[1])), [i]: 'active' }, { i });
  r.add('int curr = nums[0]', 'Equal values vote for the candidate, different ones vote against it.', [row(arr)], { curr, c });
  arr.forEach((x: number, i: number) => {
    if (c === 0) {
      curr = x;
      r.add('curr = nums[i]', `The count is 0, so ${x} becomes the new candidate.`, [view(i)], { i, curr, c });
    }
    c += curr === x ? 1 : -1;
    r.add('c += (curr == nums[i])', curr === x ? `${x} matches the candidate: count goes up to ${c}.` : `${x} differs from ${curr}: one vote cancels, count drops to ${c}.`, [view(i)], { i, curr, c });
  });
  const wins = arr.filter((x: number) => x === curr).length > arr.length / 2;
  r.add('return curr', wins ? `${curr} survives. It fills more than half the array, so it could not be cancelled out.` : `The method returns ${curr}, but no value fills more than half of this array. The problem guarantees that one does.`, [row(arr, Object.fromEntries(arr.map((v: number, k: number) => [k, v === curr ? 'done' : 'dim'])))], { curr });
  return r.frames;
};

const longestUnique = ({ s }: Args) => {
  const r = new Rec();
  const ch = [...(s as string)];
  const mp = new Map<string, number>();
  let l = 0;
  let c = 0;
  let best: [number, number] = [0, -1];
  const map = (hot?: string): View => ({ k: 'map', label: 'mp (character → count)', entries: [...mp], hot, empty: 'empty window' });
  r.add('int l = 0, r = 0, c = 0', 'Grow the window on the right. Shrink it on the left whenever a character repeats.', [row(ch), map()], { l, r: 0, c });
  for (let q = 0; q < ch.length; q++) {
    mp.set(ch[q], (mp.get(ch[q]) ?? 0) + 1);
    const win = (extra: Tones): Tones => ({ ...span(l, q, 'mark'), ...extra });
    r.add('mp[s[r]]++', `Take in '${ch[q]}'. ${mp.get(ch[q])! > 1 ? 'It is already in the window.' : 'It is new to the window.'}`, [row(ch, win({ [q]: 'active' }), { l, r: q }, [l, q]), map(ch[q])], { l, r: q, c });
    while (mp.get(ch[q])! > 1) {
      const out = ch[l];
      mp.set(out, mp.get(out)! - 1);
      if (!mp.get(out)) mp.delete(out);
      l++;
      r.add('l++', `Drop '${out}' from the left${mp.get(ch[q])! > 1 ? `. '${ch[q]}' still repeats` : `. '${ch[q]}' is unique again`}.`, [row(ch, win({ [l - 1]: 'dim', [q]: 'active' }), { l, r: q }, [l, q]), map(ch[q])], { l, r: q, c });
    }
    const len = q - l + 1;
    if (len > c) best = [l, q];
    r.add('c = max(c, r - l + 1)', len > c ? `The window has length ${len}, a new best.` : `The window has length ${len}. The best is still ${c}.`, [row(ch, win(len > c ? span(l, q, 'done') : {}), { l, r: q }, [l, q]), map()], { l, r: q, c: Math.max(c, len) });
    c = Math.max(c, len);
  }
  r.add('return c', `The longest stretch without repeats is "${ch.slice(best[0], best[1] + 1).join('')}", length ${c}.`, [row(ch, span(best[0], best[1], 'done'), undefined, best)], { c, ans: c });
  return r.frames;
};

const jumpGame = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  let t = n - 1;
  r.add('int t = n - 1', `t is the leftmost index known to reach the end. It starts at the end itself, index ${t}.`, [row(arr, { [t]: 'done' }, { t })], { t });
  for (let i = n - 2; i >= 0; i--) {
    const ok = i + arr[i] >= t;
    const reach = Math.min(n - 1, i + arr[i]);
    r.add('if (i + nums[i] >= t)', `From index ${i} you can reach up to ${i + arr[i]}. ${ok ? `That covers t = ${t}.` : `That falls short of t = ${t}.`}`, [row(arr, { ...span(i + 1, reach, 'compare'), [t]: 'done', [i]: 'active' }, { i, t }, [i, reach])], { i, t });
    if (ok) {
      t = i;
      r.add('t = i;', `So index ${i} is good too. Now it is enough to reach ${i}.`, [row(arr, { [i]: 'done' }, { t })], { i, t });
    }
  }
  r.add('return t == 0', t === 0 ? 't reached index 0, so the start can reach the end: true.' : `t stopped at index ${t}. The start cannot get there: false.`, [row(arr, { [t]: t === 0 ? 'done' : 'mark', ...(t ? { 0: 'change' } : {}) }, { t })], { t, ans: t === 0 });
  return r.frames;
};

const eg = (...list: [string, string][]) => list.map(([label, arr]) => ({ label, set: { arr } }));

export default [
  { id: 'two-sum', title: 'Two sum', group: 'Arrays', blurb: 'Look up the missing half in a hash map', file: A + '02-Medium/01-two_sum.cpp', fns: ['vector<int> twoSum'], build: twoSum, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '3, 8, 11, 2, 15, 7', min: 2, max: 10 }, { key: 'k', label: 'Target', kind: 'int', value: '9', min: -198, max: 198 }], examples: [['Pair at the end', '1, 4, 6, 2, 9', '11'], ['First two values', '2, 7, 11, 15', '9'], ['Same value twice', '3, 5, 3', '6'], ['Negative values', '-3, 4, 3, 90', '0'], ['No pair', '1, 2, 3', '50']].map(([label, arr, k]) => ({ label, set: { arr, k } })) },
  { id: 'move-zeros', title: 'Move zeros', group: 'Arrays', blurb: 'Two pointers that compact in place', file: A + '01-Easy/04-move_zeros.cpp', fns: ['void moveZeroes'], build: moveZeros, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '0, 1, 0, 3, 12, 0, 5', min: 1, max: 12 }], examples: eg(['No zeros', '1, 2, 3'], ['Only zeros', '0, 0, 0, 0'], ['Zeros at the front', '0, 0, 1, 2'], ['Zeros at the end', '1, 2, 0, 0'], ['Alternating', '1, 0, 2, 0, 3, 0']) },
  { id: 'kadane', title: "Kadane's algorithm", group: 'Arrays', blurb: 'Extend the subarray or start again', file: A + '02-Medium/04-max_subarray_sum.cpp', fns: ['int maxSubArray'], build: kadane, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '-2, 1, -3, 4, -1, 2, 1, -5, 4', min: 1, max: 12 }], examples: eg(['All negative', '-3, -1, -4, -2'], ['All positive', '1, 2, 3, 4'], ['Dip worth crossing', '5, 4, -1, 7, 8'], ['Dip too deep', '4, -9, 3, 2'], ['Single value', '-7']) },
  { id: 'majority-element', title: 'Boyer-Moore voting', group: 'Arrays', blurb: 'Votes cancel until the majority is left', file: A + '02-Medium/03-majority_element.cpp', fns: ['int majorityElement'], build: majority, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '2, 2, 1, 1, 2, 3, 2', min: 1, max: 12 }], examples: eg(['Candidate changes', '1, 1, 2, 2, 2'], ['All the same', '4, 4, 4'], ['Alternating', '3, 5, 3, 5, 3'], ['Majority comes late', '1, 2, 7, 7, 7'], ['No majority', '1, 2, 3']) },
  { id: 'longest-unique', title: 'Sliding window', group: 'Strings and windows', blurb: 'Longest substring without repeats', file: 'Module 10-Sliding Window & Two Pointers/01-Medium/01-longest_substring_with_uniques.cpp', fns: ['int lengthOfLongestSubstring'], build: longestUnique, inputs: [{ key: 's', label: 'Text', kind: 'text', value: 'abcabcbb', max: 14 }], examples: [['All the same', 'bbbbb'], ['Repeat far back', 'pwwkew'], ['No repeats', 'abcdef'], ['One character', 'z']].map(([label, s]) => ({ label, set: { s } })) },
  { id: 'jump-game', title: 'Jump game', group: 'Greedy', blurb: 'Pull the goal back towards the start', file: 'Module 12-Greedy Algorithms/02-Medium/02-jump_game.cpp', fns: ['bool canJump'], build: jumpGame, inputs: [{ key: 'arr', label: 'Jump lengths', kind: 'ints', value: '2, 3, 1, 1, 4', min: 1, max: 12, range: [0, 12] }], examples: eg(['Stuck on a zero', '3, 2, 1, 0, 4'], ['One index', '0'], ['Zero jumped over', '2, 0, 0, 1'], ['Starts with zero', '0, 1']) },
] satisfies Viz[];
