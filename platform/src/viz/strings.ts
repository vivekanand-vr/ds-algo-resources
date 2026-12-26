// Every problem of the strings module. Characters are drawn as array cells; a space shows as ␣.
import { type Args, cells, type Example, out, Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';

const B = 'Module 05-Strings/01-Basic/';
const MD = 'Module 05-Strings/02-Medium/';
const H = 'Module 05-Strings/03-Hard/';

const chars = (s: string): Val[] => [...s].map((ch) => (ch === ' ' ? '␣' : ch));
const q = (s: string) => `"${s}"`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
const text = (key: string, label: string, value: string, max: number, pattern: RegExp, hint: string, min = 1) => ({ key, label, kind: 'text' as const, value, max, min, pattern, hint });
const lower = (key: string, label: string, value: string, max: number) => text(key, label, value, max, /^[a-z]+$/, 'use lowercase letters only');
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const balanced = (s: string) => {
  let b = 0;
  for (const ch of s) {
    if (ch === '(') b++;
    if (ch === ')' && --b < 0) return false;
  }
  return b === 0;
};
const sortedEntries = (m: Map<string, number>): [Val, Val][] => [...m].filter(([, v]) => v !== 0).sort(([a], [b]) => (a < b ? -1 : 1));

// ---------- basic ----------

const removeOuter = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  let res = '';
  let bal = 0;
  const view = (i: number, t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < c.length ? { c: i } : {}), out('res', [...res])];
  r.add('int balance = 0', 'balance counts open brackets. A bracket that lifts it from 0, or brings it back to 0, is the outer pair of a block.', view(0), { balance: bal });
  c.forEach((ch, i) => {
    if (ch === '(') {
      if (bal > 0) {
        res += ch;
        bal++;
        r.add('if (balance > 0) res.push_back(c);', `'(' at ${i} is inside a block (balance was ${bal - 1}): keep it.`, view(i, { [i]: 'change' }), { balance: bal });
      } else {
        bal++;
        r.add('balance++', `'(' at ${i} opens a new block. It is an outer bracket, so skip it.`, view(i, { [i]: 'mark' }), { balance: bal });
      }
    } else {
      bal--;
      if (bal > 0) {
        res += ch;
        r.add('if (balance > 0) res.push_back(c);@2', `')' at ${i} leaves balance at ${bal}, still inside: keep it.`, view(i, { [i]: 'change' }), { balance: bal });
      } else r.add('balance--', `')' at ${i} brings balance back to 0. It closes the block, so skip it.`, view(i, { [i]: 'mark' }), { balance: bal });
    }
  });
  r.add('return res', res ? `Every block lost its outer pair: ${q(res)}.` : 'Every block was a bare "()", so nothing is left: "".', view(c.length), { balance: bal, ans: res });
  return r.frames;
};

const reverseWords = ({ s: raw }: Args) => {
  const r = new Rec();
  const s = (raw as string).replace(/_/g, ' ');
  const c = [...s];
  let res = '';
  let first = true;
  let i = c.length - 1;
  const view = (ptr: Record<string, number>, range?: [number, number], t: Tones = {}) => [row(chars(s), t, ptr, range), out('res', chars(res))];
  r.add('int i = n - 1', 'Read the words from the back, so they come out in reverse order. i starts on the last character.', view({ i }));
  while (i >= 0) {
    let skipped = 0;
    while (i >= 0 && c[i] === ' ') (i--, skipped++);
    if (skipped) r.add('i--;', `Skip ${plural(skipped, 'space')}.`, view({ i }, undefined, span(i + 1, i + skipped, 'dim')));
    if (i < 0) {
      r.add('if (i < 0) break;', 'Only spaces were left: there are no more words.', view({}));
      break;
    }
    let j = i;
    while (j >= 0 && c[j] !== ' ') j--;
    const w = s.slice(j + 1, i + 1);
    r.add('j--;', `j walks back over the word to the space before it. The word is s[${j + 1}..${i}] = ${q(w)}.`, view({ i, j }, [j + 1, i], span(j + 1, i, 'active')));
    if (!first) res += ' ';
    res += w;
    r.add('res += s.substr(j + 1, i - j);', first ? `Append ${q(w)}.` : `Append a space, then ${q(w)}.`, view({ i, j }, [j + 1, i], span(j + 1, i, 'done')));
    first = false;
    i = j;
  }
  r.add('return res;', `The words in reverse order, one space apart: ${q(res)}.`, view({}), { ans: res });
  return r.frames;
};

const largestOdd = ({ num }: Args) => {
  const r = new Rec();
  const c = [...(num as string)];
  const n = c.length;
  r.add('int n = (int)num.length();', 'A number is odd when its last digit is odd. The largest odd prefix ends at the rightmost odd digit.', [row(c)]);
  for (let i = n - 1; i >= 0; i--) {
    const odd = Number(c[i]) % 2 === 1;
    r.add("if ((num[i] - '0') % 2 == 1)", `${c[i]} is ${odd ? 'odd' : 'even'}.`, [row(c, { ...span(i + 1, n - 1, 'dim'), [i]: odd ? 'done' : 'compare' }, { i })]);
    if (odd) {
      const ans = c.slice(0, i + 1).join('');
      r.add('return num.substr(0, i + 1);', `Keep everything up to it: ${q(ans)}.`, [row(c, { ...span(0, i, 'done'), ...span(i + 1, n - 1, 'dim') })], { ans });
      return r.frames;
    }
  }
  r.add('return "";', 'No digit is odd, so no prefix is odd: "".', [row(c, span(0, n - 1, 'dim'))], { ans: '' });
  return r.frames;
};

const words = (s: string) => s.trim().split(/\s+/);
const lcp = ({ arr: raw }: Args) => {
  const r = new Rec();
  const arr = words(raw);
  const w = Math.max(...arr.map((x) => x.length));
  const grid = (t: Tones = {}): View => ({ k: 'grid', label: 'arr', rows: arr.map((x) => Array.from({ length: w }, (_, i) => x[i] ?? '')), tones: t, rowHead: arr.map((_, j) => j), colHead: Array.from({ length: w }, (_, i) => i) });
  let res = '';
  const minLen = Math.min(...arr.map((x) => x.length));
  const col = (i: number, t: Tones[string], upto = arr.length): Tones => Object.fromEntries(arr.slice(0, upto).map((_, j) => [`${j},${i}`, t]));
  const done = (): Tones => Object.fromEntries(arr.flatMap((_, j) => [...res].map((__, i) => [`${j},${i}`, 'done' as const])));
  r.add('for (const string& s : arr) minLen', `The prefix cannot be longer than the shortest string: minLen = ${minLen}.`, [grid(), out('res', [])], { minLen });
  for (let i = 0; i < minLen; i++) {
    const c = arr[0][i];
    for (let j = 1; j < arr.length; j++) {
      const same = arr[j][i] === c;
      r.add('if (arr[j][i] != c) return res;', `Column ${i}: ${q(arr[j])} has '${arr[j][i]}', the first string has '${c}'. ${same ? 'Same.' : 'Different, so the prefix ends here.'}`, [grid({ ...done(), ...col(i, 'active', j), [`${j},${i}`]: same ? 'active' : 'compare' }), out('res', [...res])], { minLen });
      if (!same) {
        r.add('if (arr[j][i] != c) return res;', res ? `The common prefix is ${q(res)}.` : 'Not even the first character is shared: "".', [grid(done()), out('res', [...res])], { minLen, ans: res });
        return r.frames;
      }
    }
    res += c;
    r.add('res.push_back(c);', `Every string has '${c}' at index ${i}: the prefix grows to ${q(res)}.`, [grid(done()), out('res', [...res])], { minLen });
  }
  r.add('return res;@2', `The shortest string ran out. The common prefix is ${q(res)}.`, [grid(done()), out('res', [...res])], { minLen, ans: res });
  return r.frames;
};

const isomorphic = ({ s, t }: Args) => {
  const r = new Rec();
  const a = [...(s as string)];
  const b = [...(t as string)];
  const st = new Map<string, string>();
  const ts = new Map<string, string>();
  const view = (i: number, hotS?: string, hotT?: string, tones: Tones = {}): View[] => [
    row(a, { ...span(0, i - 1, 'dim'), ...tones }, i < a.length ? { i } : {}, undefined, 's'),
    row(b, { ...span(0, i - 1, 'dim'), ...tones }, i < b.length ? { i } : {}, undefined, 't'),
    { k: 'map', label: 'mapS2T', entries: [...st], hot: hotS, empty: 'empty' },
    { k: 'map', label: 'mapT2S', entries: [...ts], hot: hotT, empty: 'empty' },
  ];
  if (a.length !== b.length) {
    r.add('bool isIsomorphic', `${q(s)} has ${a.length} characters and ${q(t)} has ${b.length}.`, view(0));
    r.add('if (s.length() != t.length()) return false;', 'Different lengths can never match one to one: false.', view(0), { ans: false });
    return r.frames;
  }
  r.add('vector<int> mapS2T', 'Each character of s must always become the same character of t, and no two characters of s may share one. Two maps check both directions.', view(0));
  for (let i = 0; i < a.length; i++) {
    const [x, y] = [a[i], b[i]];
    const mark = { [i]: 'active' } as Tones;
    if (!st.has(x)) {
      st.set(x, y);
      r.add('mapS2T[cs] = ct;', `'${x}' is new in s: map it to '${y}'.`, view(i, x, undefined, mark));
    } else if (st.get(x) !== y) {
      r.add('return false;@2', `'${x}' already maps to '${st.get(x)}', but here it lines up with '${y}': false.`, view(i, x, undefined, { [i]: 'compare' }), { ans: false });
      return r.frames;
    } else r.add('} else if (mapS2T[cs] != ct) {', `'${x}' already maps to '${y}': consistent.`, view(i, x, undefined, mark));
    if (!ts.has(y)) {
      ts.set(y, x);
      r.add('mapT2S[ct] = cs;', `'${y}' is not claimed yet in t: it belongs to '${x}'.`, view(i, undefined, y, mark));
    } else if (ts.get(y) !== x) {
      r.add('return false;@3', `'${y}' is already claimed by '${ts.get(y)}', so '${x}' cannot map to it too: false.`, view(i, undefined, y, { [i]: 'compare' }), { ans: false });
      return r.frames;
    } else r.add('} else if (mapT2S[ct] != cs) {', `'${y}' belongs to '${x}': consistent.`, view(i, undefined, y, mark));
  }
  r.add('return true;', 'Every pair agreed with both maps: true.', view(a.length), { ans: true });
  return r.frames;
};

const rotateString = ({ s, goal }: Args) => {
  const r = new Rec();
  const [n, m] = [goal.length, s.length];
  if (n !== m) {
    r.add('bool rotateString', `${q(s)} has ${m} characters and ${q(goal)} has ${n}.`, [row([...s], {}, {}, undefined, 's'), row([...goal], {}, {}, undefined, 'goal')]);
    r.add('if (s.length() != goal.length()) return false;', 'A rotation keeps the length, so this is impossible: false.', [row([...s], {}, {}, undefined, 's')], { ans: false });
    return r.frames;
  }
  const d = [...(goal + goal)];
  r.add('string doubled = goal + goal;', `Every rotation of ${q(goal)} appears somewhere in ${q(goal + goal)}. So s is a rotation exactly when it is a substring of it.`, [row([...s], {}, {}, undefined, 's'), row(d, {}, {}, undefined, 'doubled')]);
  for (let p = 0; p + m <= d.length; p++) {
    const hit = d.slice(p, p + m).join('') === s;
    r.add('return doubled.find(s) != string::npos;', `find tries index ${p}: ${q(d.slice(p, p + m).join(''))} ${hit ? `is ${q(s)}: true.` : 'is not s.'}`, [row([...s], hit ? span(0, m - 1, 'done') : {}, {}, undefined, 's'), row(d, span(p, p + m - 1, hit ? 'done' : 'compare'), { p }, [p, p + m - 1], 'doubled')], hit ? { ans: true } : {});
    if (hit) return r.frames;
  }
  r.add('return doubled.find(s) != string::npos;', 'No window matched: false.', [row(d, {}, {}, undefined, 'doubled')], { ans: false });
  return r.frames;
};

const anagram = ({ s, t }: Args) => {
  const r = new Rec();
  const freq = new Map<string, number>();
  const view = (i: number, hot?: string): View[] => [
    row([...s], span(0, i, 'dim'), i < s.length ? { i } : {}, undefined, 's'),
    row([...t], span(0, i, 'dim'), i < t.length ? { i } : {}, undefined, 't'),
    { k: 'map', label: 'freq (letters that are not 0)', entries: sortedEntries(freq), hot, empty: 'every count is 0' },
  ];
  if (s.length !== t.length) {
    r.add('bool isAnagram', `${q(s)} has ${s.length} letters and ${q(t)} has ${t.length}.`, view(-1));
    r.add('if (s.length() != t.length()) return false;', 'Different lengths cannot hold the same letters: false.', view(-1), { ans: false });
    return r.frames;
  }
  r.add('vector<int> freq(26, 0);', 'Each letter of s adds 1 to its count and each letter of t takes 1 away. Anagrams cancel out exactly.', view(-1));
  for (let i = 0; i < s.length; i++) {
    freq.set(s[i], (freq.get(s[i]) ?? 0) + 1);
    freq.set(t[i], (freq.get(t[i]) ?? 0) - 1);
    r.add("freq[t[i] - 'a']--;", s[i] === t[i] ? `'${s[i]}' is added and taken away again.` : `Add 1 for '${s[i]}', take 1 away for '${t[i]}'.`, view(i, t[i]));
  }
  const ok = [...freq.values()].every((v) => v === 0);
  r.add('return all_of', ok ? 'Every count is back to 0: true.' : `Some counts are not 0: ${sortedEntries(freq).map(([k, v]) => `${k} ${v}`).join(', ')}. false.`, view(s.length), { ans: ok });
  return r.frames;
};

// ---------- medium ----------

const freqSort = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const f = new Map<string, number>();
  const map = (hot?: string): View => ({ k: 'map', label: 'freq', entries: [...f].sort(([a], [b]) => (a < b ? -1 : 1)), hot, empty: 'empty' });
  c.forEach((ch, i) => {
    f.set(ch, (f.get(ch) ?? 0) + 1);
    r.add('freq[c]++;', `Count '${ch}': ${f.get(ch)}.`, [row(c, { ...span(0, i - 1, 'dim'), [i]: 'active' }, { c: i }), map(ch)]);
  });
  const ascii = [...f.keys()].sort();
  r.add('chars.push_back((char)i);', `Collect the characters that appear, in character-code order: ${ascii.join(' ')}.`, [out('chars', ascii), map()]);
  const by = [...ascii].sort((a, b) => f.get(b)! - f.get(a)! || (a < b ? -1 : 1));
  r.add('sort(chars.begin(), chars.end()', `Sort by count, highest first; equal counts keep character-code order: ${by.map((ch) => `${ch}×${f.get(ch)}`).join(', ')}.`, [out('chars', by), map()]);
  let res = '';
  by.forEach((ch, k) => {
    res += ch.repeat(f.get(ch)!);
    r.add('res.append(freq[c], c);', `Write '${ch}' ${f.get(ch)} time${f.get(ch) === 1 ? '' : 's'}.`, [{ k: 'array', label: 'chars', cells: cells(by), tones: { ...span(0, k - 1, 'done'), [k]: 'active' }, index: false, wrap: true }, out('res', [...res])]);
  });
  r.add('return res;', `Result: ${q(res)}.`, [out('res', [...res])], { ans: res });
  return r.frames;
};

const maxDepth = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  let res = 0;
  let bal = 0;
  const view = (i: number, t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < c.length ? { c: i } : {})];
  r.add('int balance = 0;', 'balance is the number of brackets open right now. The answer is the most it ever reaches.', view(0), { balance: bal, res });
  c.forEach((ch, i) => {
    if (ch === '(') {
      bal++;
      const up = bal > res;
      res = Math.max(res, bal);
      r.add('res = max(res, balance);', `'(' opens a level: balance = ${bal}.${up ? ` A new deepest point: res = ${res}.` : ''}`, view(i, { [i]: up ? 'change' : 'active' }), { balance: bal, res });
    } else if (ch === ')') {
      bal--;
      r.add('balance--;', `')' closes a level: balance = ${bal}.`, view(i, { [i]: 'active' }), { balance: bal, res });
    } else r.add('} else if (c == \')\') {', `'${ch}' is not a bracket: nothing changes.`, view(i, { [i]: 'dim' }), { balance: bal, res });
  });
  r.add('return res;', `The deepest nesting is ${res}.`, view(c.length), { balance: bal, res, ans: res });
  return r.frames;
};

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const roman = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  let res = 0;
  r.add('int res = 0;', 'Add each symbol, unless a bigger symbol follows it: then it is a subtractive prefix, like the I in IV.', [row(c, {}, {}, undefined, 's'), row(c.map((x) => ROMAN[x]), {}, {}, undefined, 'value')], { res });
  for (let i = 0; i < n; i++) {
    const v = ROMAN[c[i]];
    const sub = i + 1 < n && v < ROMAN[c[i + 1]];
    res += sub ? -v : v;
    const t = { ...span(0, i - 1, 'dim'), [i]: sub ? 'change' : 'active', ...(i + 1 < n ? { [i + 1]: 'compare' } : {}) } as Tones;
    r.add(sub ? 'res -= value[s[i]];' : 'res += value[s[i]];', sub ? `${c[i]} (${v}) comes before the bigger ${c[i + 1]} (${ROMAN[c[i + 1]]}): subtract it. res = ${res}.` : `${c[i]} (${v}) ${i + 1 < n ? `is not smaller than ${c[i + 1]}` : 'is the last symbol'}: add it. res = ${res}.`, [row(c, t, { i }, undefined, 's'), row(c.map((x) => ROMAN[x]), t, {}, undefined, 'value')], { res });
  }
  r.add('return res;', `${s} = ${res}.`, [row(c, span(0, n - 1, 'done'), {}, undefined, 's')], { res, ans: res });
  return r.frames;
};

export const kDistinct = ({ arr, k }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const atMost = (kk: number) => {
    const mp = new Map<number, number>();
    let l = 0;
    let c = 0;
    const view = (rr: number, t: Tones = {}): View[] => [row(arr, { ...span(0, l - 1, 'dim'), ...t }, { l, ...(rr < n ? { r: rr } : {}) }, rr < n ? [l, rr] : undefined), { k: 'map', label: 'mp (value → count in the window)', entries: [...mp].sort(([a], [b]) => a - b), empty: 'empty' }];
    r.add('int l = 0, r = 0, c = 0;', `atMostK(${kk}): count the subarrays with at most ${plural(kk, 'distinct value')}.`, view(0), { k: kk, c });
    for (let rr = 0; rr < n; rr++) {
      mp.set(arr[rr], (mp.get(arr[rr]) ?? 0) + 1);
      r.add('mp[arr[r]]++;', `Grow the window to include ${arr[rr]}. It has ${plural(mp.size, 'distinct value')}.`, view(rr, { [rr]: 'active' }), { k: kk, c });
      while (mp.size > kk) {
        const x = arr[l];
        mp.set(x, mp.get(x)! - 1);
        if (mp.get(x) === 0) mp.delete(x);
        l++;
        r.add('l++;', `More than ${kk} distinct: drop ${x} from the left. ${mp.has(x) ? '' : `${x} leaves the map. `}l = ${l}.`, view(rr, { [l - 1]: 'dim' }), { k: kk, c });
      }
      c += rr - l + 1;
      r.add('c += (r - l + 1);', `Every subarray that ends at index ${rr} and starts in [${l}, ${rr}] qualifies: add ${rr - l + 1}. c = ${c}.`, view(rr, span(l, rr, 'mark')), { k: kk, c });
    }
    r.add('return c;', `atMostK(${kk}) = ${c}.`, view(n), { k: kk, c });
    return c;
  };
  r.add('int subarraysWithKDistinct', `Exactly ${k} distinct = (at most ${k}) minus (at most ${k - 1}). Count both with a sliding window.`, [row(arr)]);
  const a = atMost(k);
  const b = atMost(k - 1);
  r.add('return atMostK(nums, k) - atMostK(nums, k - 1);', `${a} - ${b} = ${a - b} subarrays have exactly ${plural(k, 'distinct value')}.`, [row(arr)], { ans: a - b });
  return r.frames;
};

const atoi = ({ s: raw }: Args) => {
  const r = new Rec();
  const s = (raw as string).replace(/_/g, ' ');
  const c = chars(s);
  const n = s.length;
  const MAX = 2147483647;
  let i = 0;
  const view = (t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < n ? { i } : {})];
  r.add('int i = 0;', 'Read the string left to right: spaces, then one optional sign, then digits. Anything else stops the reading.', view());
  while (i < n && s[i] === ' ') i++;
  r.add("while (i < n && s[i] == ' ') i++;", i ? `Skip ${plural(i, 'leading space')}.` : 'There is no leading space.', view(i < n ? { [i]: 'active' } : {}));
  let sign = 1;
  if (i < n && (s[i] === '+' || s[i] === '-')) {
    if (s[i] === '-') sign = -1;
    i++;
    r.add("if (i < n && (s[i] == '+' || s[i] == '-'))", `A '${s[i - 1]}' sign: sign = ${sign}.`, view({ [i - 1]: 'change' }), { sign });
  }
  let num = 0;
  while (i < n && s[i] >= '0' && s[i] <= '9') {
    num = num * 10 + Number(s[i]);
    r.add("num = num * 10 + (s[i] - '0');", `Digit ${s[i]}: num = ${num}.`, view({ [i]: 'active' }), { sign, num });
    if (sign === 1 && num > MAX) {
      r.add('if (sign == 1 && num > INT_MAX) return INT_MAX;', `${num} is past INT_MAX, so clamp to ${MAX}.`, view({ [i]: 'compare' }), { sign, num, ans: MAX });
      return r.frames;
    }
    if (sign === -1 && -num < -MAX - 1) {
      r.add('if (sign == -1 && -num < INT_MIN) return INT_MIN;', `-${num} is below INT_MIN, so clamp to ${-MAX - 1}.`, view({ [i]: 'compare' }), { sign, num, ans: -MAX - 1 });
      return r.frames;
    }
    i++;
  }
  if (i < n) r.add("while (i < n && s[i] >= '0' && s[i] <= '9')", `'${c[i]}' is not a digit, so the reading stops here.`, view({ [i]: 'compare' }), { sign, num });
  const ans = sign * num || 0;
  r.add('return (int)(sign * num);', num ? `The result is ${sign} × ${num} = ${ans}.` : 'No digit was read, so the result is 0.', view(), { sign, num, ans });
  return r.frames;
};

const longestPal = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  let start = 0;
  let len = 0;
  const view = (l: number, rr: number, t: Tones = {}) => [row(c, { ...span(start, start + len - 1, 'mark'), ...t }, { ...(l >= 0 ? { l } : {}), ...(rr < n ? { r: rr } : {}) }, l + 1 <= rr - 1 ? [l + 1, rr - 1] : undefined)];
  const expand = (l: number, rr: number, odd: boolean) => {
    const where = odd ? `centre ${c[l]} at ${l}` : `the gap between ${l} and ${rr}`;
    while (l >= 0 && rr < n && c[l] === c[rr]) {
      if (rr - l + 1 > len) {
        len = rr - l + 1;
        start = l;
        r.add('bestLen = r - l + 1;', `Around ${where}: s[${l}..${rr}] = ${q(c.slice(l, rr + 1).join(''))} is a palindrome and the longest so far.`, view(l, rr, { [l]: 'change', [rr]: 'change' }), { bestStart: start, bestLen: len });
      } else r.add('l--;', `Around ${where}: s[${l}..${rr}] is a palindrome, but not longer than ${len}.`, view(l, rr, { [l]: 'active', [rr]: 'active' }), { bestStart: start, bestLen: len });
      l--;
      rr++;
    }
    const why = l < 0 || rr >= n ? 'the string ends' : `'${c[l]}' and '${c[rr]}' differ`;
    r.add('while (l >= 0 && r < n && s[l] == s[r])', `Around ${where}: stop, ${why}.`, view(l, rr, { ...(l >= 0 ? { [l]: 'compare' } : {}), ...(rr < n ? { [rr]: 'compare' } : {}) }), { bestStart: start, bestLen: len });
  };
  for (let i = 0; i < n; i++) {
    expand(i, i, true);
    if (i + 1 < n) expand(i, i + 1, false);
    else r.add('expandAroundCenter(s, i, i + 1, bestStart, bestLen);', 'The last character has no gap after it.', view(-1, n), { bestStart: start, bestLen: len });
  }
  const ans = c.slice(start, start + len).join('');
  r.add('return s.substr(bestStart, bestLen);', `The longest palindrome is ${q(ans)}.`, [row(c, span(start, start + len - 1, 'done'))], { bestStart: start, bestLen: len, ans });
  return r.frames;
};

const beauty = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  let res = 0;
  r.add('int res = 0;', 'The beauty of a substring is its highest letter count minus its lowest. Add it up over every substring.', [row(c)], { res });
  for (let i = 0; i < n; i++) {
    const f = new Map<string, number>();
    for (let j = i; j < n; j++) {
      f.set(c[j], (f.get(c[j]) ?? 0) + 1);
      const v = [...f.values()];
      const [mn, mx] = [Math.min(...v), Math.max(...v)];
      res += mx - mn;
      r.add('res += (mx - mn);', `${q(c.slice(i, j + 1).join(''))}: most ${mx}, fewest ${mn}, beauty ${mx - mn}. res = ${res}.`, [row(c, { [j]: 'active' }, { i, j }, [i, j]), { k: 'map', label: 'freq', entries: sortedEntries(f), hot: c[j] }], { mx, mn, res });
    }
  }
  r.add('return res;', `The total beauty is ${res}.`, [row(c)], { res, ans: res });
  return r.frames;
};

// ---------- hard ----------

const minAdd = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  let open = 0;
  let close = 0;
  const view = (i: number, t: Tones = {}) => [row(c, { ...span(0, i - 1, 'dim'), ...t }, i < c.length ? { c: i } : {})];
  r.add('int open = 0, close = 0;', 'open counts the ( still waiting for a partner, close counts the ) that never got one.', view(0), { open, close });
  c.forEach((ch, i) => {
    if (ch === '(') {
      open++;
      r.add("if(c == '(') open++;", `'(' waits for a partner: open = ${open}.`, view(i, { [i]: 'active' }), { open, close });
    } else if (open > 0) {
      open--;
      r.add('if(open > 0) open--;', `')' pairs with a waiting '(': open = ${open}.`, view(i, { [i]: 'done' }), { open, close });
    } else {
      close++;
      r.add('else close++;', `')' has no '(' to its left, so it needs a new one: close = ${close}.`, view(i, { [i]: 'compare' }), { open, close });
    }
  });
  r.add('return open + close;', `Each leftover needs one bracket added: ${open} + ${close} = ${open + close}.`, view(c.length), { open, close, ans: open + close });
  return r.frames;
};

const countSay = ({ n }: Args) => {
  const r = new Rec();
  let curr = '1';
  r.add('string curr = "1";', 'Term 1 is "1". Each later term reads the previous one aloud: how many of each digit, run by run.', [out('curr', [...curr])], { term: 1 });
  for (let t = 2; t <= n; t++) {
    let next = '';
    let j = 0;
    while (j < curr.length) {
      const d = curr[j];
      const from = j;
      while (curr[j] === d) j++;
      next += String(j - from) + d;
      r.add('next += digit;', `A run of ${plural(j - from, d)}: say "${j - from}${d}".`, [row([...curr], span(from, j - 1, 'active'), { j: from }, [from, j - 1], 'curr'), out('next', [...next])], { term: t });
    }
    curr = next;
    r.add('curr = next;', `Term ${t} is ${q(curr)}.`, [out('curr', [...curr])], { term: t });
  }
  r.add('return curr;', `Term ${n}: ${q(curr)}.`, [out('curr', [...curr])], { term: n, ans: curr });
  return r.frames;
};

/** The prefix table of p, frame by frame. `at` names the four lines of the loop in the file shown. */
const prefixTable = (r: Rec, p: string, at: { eq: string; grow: string; back: string; zero: string }, more: () => View[] = () => []) => {
  const c = [...p];
  const n = c.length;
  const table: Val[] = Array(n).fill('');
  if (n) table[0] = 0;
  let len = 0;
  let i = 1;
  const views = (tones: Tones, lt: Tones = {}): View[] => [row(chars(p), tones, { len, ...(i < n ? { i } : {}) }), { k: 'array', label: 'lps', cells: cells(table), tones: lt, index: false }, ...more()];
  while (i < n) {
    const eq = c[i] === c[len];
    r.add(at.eq, `Compare [${i}] = '${c[i]}' with [${len}] = '${c[len]}': ${eq ? 'equal' : 'different'}.`, views({ ...span(0, len - 1, 'mark'), ...span(i - len, i - 1, 'mark'), [len]: 'compare', [i]: 'active' }), { len, i });
    if (eq) {
      table[i] = ++len;
      r.add(at.grow, `The matched prefix grows to length ${len}: lps[${i}] = ${len}.`, views({ ...span(0, len - 1, 'mark'), [i]: 'change' }, { [i]: 'change' }), { len, i });
      i++;
    } else if (len > 0) {
      const old = len;
      len = table[len - 1] as number;
      r.add(at.back, `Fall back from ${old} to lps[${old - 1}] = ${len}. i does not move.`, views({ [i]: 'active' }, { [old - 1]: 'compare' }), { len, i });
    } else {
      table[i] = 0;
      r.add(at.zero, `No prefix ends here: lps[${i}] = 0.`, views({ [i]: 'change' }, { [i]: 'change' }), { len, i });
      i++;
    }
  }
  return table as number[];
};

const strStr = ({ hay, needle }: Args) => {
  const r = new Rec();
  const [n, m] = [hay.length, needle.length];
  r.add('int strStr', `Find the first ${q(needle)} in ${q(hay)}.`, [row([...hay], {}, {}, undefined, 'haystack'), row([...needle], {}, {}, undefined, 'needle')]);
  if (m > n) {
    r.add('if (m > n) return -1;', 'The needle is longer than the haystack: -1.', [row([...hay], {}, {}, undefined, 'haystack')], { ans: -1 });
    return r.frames;
  }
  const lps = prefixTable(r, needle, { eq: 'if (p[i] == p[len])', grow: 'lps[i] = ++len;', back: 'len = lps[len - 1];', zero: 'lps[i] = 0;' });
  const table = { k: 'array', label: 'lps', cells: cells(lps), index: false } as View;
  let i = 0;
  let j = 0;
  const view = (t: Tones = {}, nt: Tones = {}) => [row([...hay], { ...span(i - j, i - 1, 'mark'), ...t }, i < n ? { i } : {}, undefined, 'haystack'), row([...needle], { ...span(0, j - 1, 'mark'), ...nt }, j < m ? { j } : {}, undefined, 'needle'), table];
  r.add('vector<int> lps = buildLPS(needle);', 'With lps ready, scan the haystack once. i never moves back.', view());
  while (i < n) {
    const eq = hay[i] === needle[j];
    r.add('if (haystack[i] == needle[j])', `haystack[${i}] = '${hay[i]}', needle[${j}] = '${needle[j]}': ${eq ? 'equal' : 'different'}.`, view({ [i]: eq ? 'active' : 'compare' }, { [j]: eq ? 'active' : 'compare' }));
    if (eq) {
      i++;
      j++;
      if (j === m) {
        r.add('if (j == m) return i - m;', `All ${m} characters matched. The needle starts at ${i - m}.`, [row([...hay], span(i - m, i - 1, 'done'), {}, undefined, 'haystack'), row([...needle], span(0, m - 1, 'done'), {}, undefined, 'needle')], { ans: i - m });
        return r.frames;
      }
    } else if (j > 0) {
      const old = j;
      j = lps[j - 1];
      r.add('j = lps[j - 1];', `Keep i. The first ${j} characters of the needle still match (lps[${old - 1}] = ${j}), so slide it to j = ${j}.`, view({}, { [old - 1]: 'compare' }));
    } else {
      i++;
      r.add('i++;@4', 'Nothing matched at all: move on in the haystack.', view());
    }
  }
  r.add('return -1;@2', 'The haystack ran out: -1.', view(), { ans: -1 });
  return r.frames;
};

const repeatedMatch = ({ a, b }: Args) => {
  const r = new Rec();
  const [n, m] = [a.length, b.length];
  const min = Math.ceil(m / n);
  const show = (x: string, label: string, hit?: number) => row([...x], hit !== undefined && hit >= 0 ? span(hit, hit + m - 1, 'done') : Object.fromEntries([...x].map((_, i) => [i, Math.floor(i / n) % 2 ? 'mark' : 'dim'])) as Tones, {}, undefined, label);
  r.add('int minRep = (m + n - 1) / n;', `b has ${m} characters, a has ${n}. Fewer than ${min} cop${min === 1 ? 'y' : 'ies'} cannot be long enough.`, [show(a, 'a'), row([...b], {}, {}, undefined, 'b')], { minRep: min });
  let x = a.repeat(min);
  r.add('for(int i=1; i<minRep; ++i) a += org;', `a is now ${min} cop${min === 1 ? 'y' : 'ies'}: ${q(x)}.`, [show(x, 'a'), row([...b], {}, {}, undefined, 'b')], { minRep: min });
  let hit = x.indexOf(b);
  r.add('if(a.find(b) != string::npos){', hit >= 0 ? `b is found at index ${hit}.` : 'b is not inside.', [show(x, 'a', hit), row([...b], {}, {}, undefined, 'b')], { minRep: min });
  if (hit >= 0) {
    r.add('return minRep;', `${min} cop${min === 1 ? 'y is' : 'ies are'} enough.`, [show(x, 'a', hit)], { minRep: min, ans: min });
    return r.frames;
  }
  x += a;
  hit = x.indexOf(b);
  r.add('if(a.find(b) != string::npos){@2', `One more copy covers a match that crosses a copy boundary: ${hit >= 0 ? `found at index ${hit}.` : 'still not found.'}`, [show(x, 'a', hit), row([...b], {}, {}, undefined, 'b')], { minRep: min });
  if (hit >= 0) r.add('return minRep + 1;', `${min + 1} copies are needed.`, [show(x, 'a', hit)], { minRep: min, ans: min + 1 });
  else r.add('return -1;', 'Any match would already fit in these copies, so no number of copies works: -1.', [show(x, 'a')], { minRep: min, ans: -1 });
  return r.frames;
};

const shortestPal = ({ s }: Args) => {
  const r = new Rec();
  const t = s + '#' + [...s].reverse().join('');
  const m = t.length;
  r.add('string t = s + \'#\' + rev;', `The longest palindrome at the start of s is the longest prefix of s that is also a suffix of its reverse. Glue them with '#' and build lps over ${q(t)}.`, [row([...t])]);
  const lps = prefixTable(r, t, { eq: 'if (t[i] == t[len])', grow: 'lps[i] = ++len;', back: 'len = lps[len - 1];', zero: 'lps[i] = 0;' });
  const p = lps[m - 1];
  r.add('int p = lps[m - 1];', `p = ${p}: ${q(s.slice(0, p))} is the longest palindromic prefix of s.`, [row([...s], span(0, p - 1, 'mark'), {}, undefined, 's')], { p });
  const tail = s.slice(p);
  const ans = [...tail].reverse().join('') + s;
  r.add('string tail = s.substr(p);', tail ? `The rest, ${q(tail)}, has no mirror yet.` : 's is already a palindrome: nothing is missing.', [row([...s], { ...span(0, p - 1, 'mark'), ...span(p, s.length - 1, 'active') }, {}, undefined, 's')], { p });
  r.add('return string(tail.rbegin(), tail.rend()) + s;', `Put the reversed rest in front: ${q(ans)}.`, [row([...ans], { ...span(0, tail.length - 1, 'change'), ...span(tail.length, ans.length - 1, 'done') })], { p, ans });
  return r.frames;
};

const happyPrefix = ({ s }: Args) => {
  const r = new Rec();
  const n = s.length;
  r.add('int len = 0;', 'lps[i] is the length of the longest proper prefix of s[0..i] that is also its suffix.', [row(chars(s))]);
  const lps = prefixTable(r, s, { eq: 'if (s[i] == s[len])', grow: 'lps[i] = ++len;', back: 'len = lps[len - 1];', zero: 'lps[i] = 0;' });
  const ans = lps[n - 1];
  const res = s.slice(0, ans);
  r.add('return s.substr(0, lps[n - 1]);', ans ? `The last entry is ${ans}, so the longest happy prefix is ${q(res)}.` : 'The last entry is 0, so there is no happy prefix: "".', [row([...s], { ...span(n - ans, n - 1, 'mark'), ...span(0, ans - 1, 'done') }), { k: 'array', label: 'lps', cells: cells(lps), tones: { [n - 1]: 'done' }, index: false }], { ans: res });
  return r.frames;
};

const palSubseq = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  const dp: (number | null)[][] = c.map(() => c.map(() => null));
  const at = (i: number, j: number) => (i > j ? 0 : dp[i][j]!);
  const grid = (t: Tones = {}): View => ({ k: 'grid', label: 'dp[i][j]: distinct palindromes in s[i..j]', rows: dp.map((rw, i) => rw.map((v, j) => (j < i ? '' : (v ?? '·')))), tones: t, rowHead: c.map((ch, i) => `${i} ${ch}`), colHead: c.map((ch, j) => `${j} ${ch}`) });
  const str = (i: number, j: number, t: Tones = {}) => row(c, t, { i, j }, [i, j]);
  for (let i = 0; i < n; i++) dp[i][i] = 1;
  r.add('for (int i = 0; i < n; i++) dp[i][i] = 1;', 'A single character is one palindrome. Longer intervals are filled by length, so every cell they read is already known.', [row(c), grid(Object.fromEntries(c.map((_, i) => [`${i},${i}`, 'done'])))]);
  for (let L = 2; L <= n; L++) {
    for (let i = 0; i + L - 1 < n; i++) {
      const j = i + L - 1;
      const reads: Tones = {};
      const read = (a: number, b: number) => {
        if (a <= b) reads[`${a},${b}`] = 'compare';
      };
      let line: string;
      let why: string;
      if (c[i] !== c[j]) {
        dp[i][j] = at(i + 1, j) + at(i, j - 1) - at(i + 1, j - 1);
        read(i + 1, j);
        read(i, j - 1);
        read(i + 1, j - 1);
        line = 'dp[i][j] = dp[i + 1][j] + dp[i][j - 1] - dp[i + 1][j - 1];';
        why = `'${c[i]}' ≠ '${c[j]}', so no palindrome uses both ends. Without s[${i}]: ${at(i + 1, j)}, without s[${j}]: ${at(i, j - 1)}, minus the ${at(i + 1, j - 1)} counted in both = ${dp[i][j]}.`;
      } else {
        let lo = i + 1;
        let hi = j - 1;
        while (lo <= hi && c[lo] !== c[i]) lo++;
        while (lo <= hi && c[hi] !== c[i]) hi--;
        const inner = at(i + 1, j - 1);
        read(i + 1, j - 1);
        if (lo > hi) {
          dp[i][j] = 2 * inner + 2;
          line = 'dp[i][j] = 2 * dp[i + 1][j - 1] + 2;';
          why = `Both ends are '${c[i]}' with no '${c[i]}' between them. The ${inner} inside, those ${inner} wrapped in '${c[i]}', plus "${c[i]}" and "${c[i]}${c[i]}": ${dp[i][j]}.`;
        } else if (lo === hi) {
          dp[i][j] = 2 * inner + 1;
          line = 'dp[i][j] = 2 * dp[i + 1][j - 1] + 1;';
          why = `Both ends are '${c[i]}' and one more '${c[i]}' is inside, so "${c[i]}" is already counted. 2 × ${inner} + 1 for "${c[i]}${c[i]}" = ${dp[i][j]}.`;
        } else {
          const dup = at(lo + 1, hi - 1);
          read(lo + 1, hi - 1);
          dp[i][j] = 2 * inner - dup;
          line = 'dp[i][j] = 2 * dp[i + 1][j - 1] - dp[lo + 1][hi - 1];';
          why = `Both ends are '${c[i]}', and the inner '${c[i]}'s at ${lo} and ${hi} already wrapped the ${dup} palindrome${dup === 1 ? '' : 's'} between them. 2 × ${inner} - ${dup} = ${dp[i][j]}.`;
        }
      }
      r.add(line, `s[${i}..${j}] = ${q(c.slice(i, j + 1).join(''))}. ${why}`, [str(i, j, { [i]: 'active', [j]: 'active' }), grid({ ...reads, [`${i},${j}`]: 'change' })], { L, i, j });
    }
  }
  const ans = dp[0][n - 1]!;
  r.add('return (int)dp[0][n - 1];', `The whole string has ${plural(ans, 'distinct palindromic subsequence')}.`, [row(c, span(0, n - 1, 'done')), grid({ [`0,${n - 1}`]: 'done' })], { ans });
  return r.frames;
};

const G = 'Strings';
const GH = 'Strings: hard';
const brackets = (key: string, value: string, max: number) => text(key, 'Brackets', value, max, /^[()]+$/, 'only ( and ) are allowed');
const balancedCheck = ({ s }: Args) => (balanced(s) ? null : 'Brackets: every ( needs a matching ) after it.');

export default [
  { id: 'str-remove-outer', title: 'Remove outermost parentheses', group: G, blurb: 'A balance counter finds each block', file: B + '01-remove_outermost_parentheses.cpp', fns: ['string removeOuterParentheses'], build: removeOuter, check: balancedCheck, inputs: [brackets('s', '(()())(())', 20)], examples: ex(['s'], ['Bare pairs', '()()()'], ['Deep nesting', '((()))'], ['Mixed blocks', '(()())(())(()(()))']) },
  { id: 'str-reverse-words', title: 'Reverse words', group: G, blurb: 'Read words from the back', file: B + '02-reverse_words.cpp', fns: ['string reverseWords'], build: reverseWords, inputs: [text('s', 'Text (_ also counts as a space)', 'the sky is blue', 24, /^[a-z _]+$/, 'use lowercase letters and spaces')], examples: ex(['s'], ['Extra spaces', '__hello___world_'], ['One word', 'word'], ['Many short words', 'a b c d e']) },
  { id: 'str-largest-odd', title: 'Largest odd number', group: G, blurb: 'Cut after the last odd digit', file: B + '03-largest_odd_number.cpp', fns: ['string largestOddNumber'], build: largestOdd, inputs: [text('num', 'Number', '35428', 14, /^\d+$/, 'use digits only')], examples: ex(['num'], ['No odd digit', '4206'], ['Last digit odd', '52'], ['Odd digit first', '72468']) },
  { id: 'str-lcp', title: 'Longest common prefix', group: G, blurb: 'Column by column', file: B + '04-longest_common_prefix.cpp', fns: ['string longestCommonPrefix'], build: lcp, check: ({ arr }) => (words(arr).length <= 5 && words(arr).every((w) => w.length <= 8) ? null : 'Words: use at most 5 words of at most 8 letters.'), inputs: [text('arr', 'Words (separated by spaces)', 'flower flow flight', 44, /^[a-z ]+$/, 'use lowercase words separated by spaces')], examples: ex(['arr'], ['Nothing shared', 'dog racecar car'], ['One word', 'alone'], ['A word is the prefix', 'inter internet interval']) },
  { id: 'str-isomorphic', title: 'Isomorphic strings', group: G, blurb: 'A map in each direction', file: B + '05-isomorphic_strings.cpp', fns: ['bool isIsomorphic'], build: isomorphic, inputs: [lower('s', 's', 'paper', 10), lower('t', 't', 'title', 10)], examples: ex(['s', 't'], ['s maps two ways', 'foo', 'bar'], ['t is claimed twice', 'badc', 'baba'], ['Different lengths', 'ab', 'abc'], ['Same letters', 'egg', 'add']) },
  { id: 'str-rotate', title: 'Rotate string', group: G, blurb: 'Look inside goal + goal', file: B + '06-rotate_string.cpp', fns: ['bool rotateString'], build: rotateString, inputs: [lower('s', 's', 'abcde', 8), lower('goal', 'goal', 'cdeab', 8)], examples: ex(['s', 'goal'], ['Not a rotation', 'abcde', 'abced'], ['No rotation needed', 'abc', 'abc'], ['Different lengths', 'aa', 'a']) },
  { id: 'str-anagram', title: 'Valid anagram', group: G, blurb: 'Counts that cancel out', file: B + '07-valid_angram.cpp', fns: ['bool isAnagram'], build: anagram, inputs: [lower('s', 's', 'anagram', 10), lower('t', 't', 'nagaram', 10)], examples: ex(['s', 't'], ['Not an anagram', 'rat', 'car'], ['Different lengths', 'ab', 'a'], ['Same counts, other letters', 'aabb', 'abcc']) },
  { id: 'str-freq-sort', title: 'Sort characters by frequency', group: G, blurb: 'Count, sort, then write', file: MD + '01-sort_characters_by_frequency.cpp', fns: ['string frequencySort'], build: freqSort, inputs: [text('s', 'Text', 'tree', 14, /^[a-zA-Z0-9]+$/, 'use letters and digits')], examples: ex(['s'], ['A tie', 'cccaaa'], ['Upper and lower case', 'Aabb'], ['All different', 'dcba']) },
  { id: 'str-max-depth', title: 'Maximum nesting depth', group: G, blurb: 'The highest balance', file: MD + '02-max_depth_of_paranthesis.cpp', fns: ['int maxDepth'], build: maxDepth, check: balancedCheck, inputs: [text('s', 'Expression', '(1+(2*3)+((8)/4))+1', 24, /^[()0-9+\-*/]+$/, 'use digits, + - * / and brackets')], examples: ex(['s'], ['No brackets', '1+2'], ['Side by side', '(1)+(2)+(3)'], ['Deep', '((((7))))']) },
  { id: 'str-roman', title: 'Roman to integer', group: G, blurb: 'Subtract when a bigger symbol follows', file: MD + '03-roman_to_integer.cpp', fns: ['int romanToInt'], build: roman, inputs: [text('s', 'Roman numeral', 'MCMXCIV', 15, /^[IVXLCDM]+$/, 'use only I V X L C D M')], examples: ex(['s'], ['Only additions', 'LVIII'], ['Small', 'IV'], ['The largest', 'MMMCMXCIX']) },
  { id: 'str-k-distinct', title: 'Subarrays with k different integers', group: G, blurb: 'At most k minus at most k - 1', file: MD + '05-subarrays_with_k_different_integers.cpp', fns: ['int atMostK', 'int subarraysWithKDistinct'], build: kDistinct, inputs: [{ key: 'arr', label: 'Array', kind: 'ints', value: '1, 2, 1, 2, 3', min: 1, max: 8, range: [1, 9] }, { key: 'k', label: 'k', kind: 'int', value: '2', min: 1, max: 5 }], examples: ex(['arr', 'k'], ['k = 3', '1, 2, 1, 3, 4', '3'], ['All the same', '5, 5, 5, 5', '1'], ['k too big', '1, 2', '3']) },
  { id: 'str-atoi', title: 'String to integer (atoi)', group: G, blurb: 'Spaces, sign, digits, clamp', file: MD + '06-atoi.cpp', fns: ['int myAtoi'], build: atoi, inputs: [text('s', 'Text (_ stands for a space)', '__-042', 22, /^[ _+\-.0-9a-z]+$/, 'use digits, letters, + - . and _ for spaces')], examples: ex(['s'], ['Words after digits', '1337c0d3'], ['Letters first', 'words_987'], ['Too big', '99999999999'], ['Too small', '-91283472332']) },
  { id: 'str-longest-palindrome', title: 'Longest palindromic substring', group: G, blurb: 'Expand around every centre', file: MD + '07-longest_palindromic_substring.cpp', fns: ['void expandAroundCenter', 'string longestPalindrome'], build: longestPal, inputs: [lower('s', 'Text', 'babad', 12)], examples: ex(['s'], ['Even length', 'cbbd'], ['One letter', 'a'], ['Whole string', 'racecar']) },
  { id: 'str-beauty', title: 'Sum of beauty of all substrings', group: G, blurb: 'Highest minus lowest count', file: MD + '08-beauty_sum.cpp', fns: ['int beautySum'], build: beauty, inputs: [lower('s', 'Text', 'aabcb', 8)], examples: ex(['s'], ['Longer', 'aabcbaa'], ['All the same', 'aaaa'], ['All different', 'abcd']) },
  { id: 'str-min-add', title: 'Minimum adds to make brackets valid', group: GH, blurb: 'Count what never gets a partner', file: H + '01-min_add_brackets.cpp', fns: ['int minAddToMakeValid'], build: minAdd, inputs: [brackets('s', '())(((', 20)], examples: ex(['s'], ['Already valid', '(())()'], ['Only closers', ')))'], ['Closers first', '))((']) },
  { id: 'str-count-say', title: 'Count and say', group: GH, blurb: 'Read the last term aloud', file: H + '02-count_and_say.cpp', fns: ['string countAndSay'], build: countSay, inputs: [{ key: 'n', label: 'n', kind: 'int', value: '5', min: 1, max: 9 }], examples: ex(['n'], ['First term', '1'], ['Term 4', '4'], ['Term 9', '9']) },
  { id: 'str-strstr', title: 'First occurrence (KMP)', group: GH, blurb: 'The text pointer never goes back', file: H + '03-index_of_first_occuring_string.cpp', fns: ['vector<int> buildLPS', 'int strStr(string'], build: strStr, inputs: [lower('hay', 'Haystack', 'aabaaabaaac', 16), lower('needle', 'Needle', 'aabaaac', 8)], examples: ex(['hay', 'needle'], ['Not there', 'leetcode', 'leeto'], ['At the start', 'sadbutsad', 'sad'], ['Needle too long', 'ab', 'abc']) },
  { id: 'str-repeated-match', title: 'Repeated string match', group: GH, blurb: 'Only two counts can work', file: H + '04-repeated_string_match.cpp', fns: ['int repeatedStringMatch'], build: repeatedMatch, inputs: [lower('a', 'a', 'abcd', 5), lower('b', 'b', 'cdabcdab', 12)], examples: ex(['a', 'b'], ['Impossible', 'abc', 'wxyz'], ['One copy', 'abcd', 'bc'], ['Crosses a boundary', 'ab', 'ba']) },
  { id: 'str-shortest-palindrome', title: 'Shortest palindrome', group: GH, blurb: 'lps over s # reverse', file: H + '05-shortest_palindrome.cpp', fns: ['string shortestPalindrome(string s)'], build: shortestPal, inputs: [lower('s', 'Text', 'abcd', 8)], examples: ex(['s'], ['Long palindromic prefix', 'aacecaaa'], ['Already a palindrome', 'abba'], ['One letter', 'z']) },
  { id: 'lps', title: 'Longest happy prefix', group: GH, blurb: 'The KMP prefix table', file: H + '06-longest_happy_prefix.cpp', fns: ['string longestPrefix(string s)'], build: happyPrefix, inputs: [text('s', 'Text', 'ababcabab', 14, /^[a-z]+$/, 'use lowercase letters only')], examples: ex(['s'], ['Overlapping', 'ababab'], ['No happy prefix', 'abc'], ['All the same', 'aaaa']) },
  { id: 'str-pal-subseq', title: 'Count distinct palindromic subsequences', group: GH, blurb: 'Interval DP that never counts a string twice', file: H + '07-count_palindromic_subsequences.cpp', fns: ['int countPalindromicSubsequences(string s)'], build: palSubseq, inputs: [text('s', 'Text', 'bccb', 8, /^[a-d]+$/, 'use only the letters a, b, c and d')], examples: ex(['s'], ['One copy inside', 'bcbcb'], ['All the same', 'aaa'], ['Two copies inside', 'abacaba'], ['One letter', 'd']) },
] satisfies Viz[];
