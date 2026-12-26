// Recursion: distinct subsequences, m-coloring, sudoku and expression add operators.
import { type Args, cells, type Example, out, plural, Rec, row, span, type Tones, type TreeNode, type Val, type View, type Viz } from './core.ts';

const SP = 'Module 07-Recursion/02-Subsequences Pattern/';
const TC = 'Module 07-Recursion/03-Try All Combos/';
const G = 'Recursion';
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));
const q = (s: string) => `"${s}"`;
/** Searches can run for thousands of steps: past this many frames the rest are counted, not shown. */
const BUDGET = 560;
const capped = (r: Rec) => {
  let skipped = 0;
  const add = (...a: Parameters<Rec['add']>) => (r.frames.length < BUDGET ? r.add(...a) : skipped++);
  return { add, skipped: () => skipped, tail: () => (skipped ? ` (${plural(skipped, 'more step')} not shown)` : '') };
};

const distinct = ({ s }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  const dp: Val[] = Array(n + 1).fill('');
  const last = new Map<string, number>();
  dp[0] = 1;
  const view = (i: number, t: Tones = {}, ct: Tones = {}): View[] => [
    row(c, { ...span(0, i - 2, 'dim'), ...(i >= 1 && i <= n ? { [i - 1]: 'active' } : {}), ...ct }, i >= 1 && i <= n ? { 'i-1': i - 1 } : {}, undefined, 's'),
    { k: 'array', label: 'dp[i] (distinct subsequences of the first i letters, empty one included)', cells: cells(dp), tones: t },
    { k: 'map', label: 'last (letter → its last index)', entries: [...last].sort(([a], [b]) => (a < b ? -1 : 1)), empty: 'empty' },
  ];
  r.add('dp[0] = 1;', 'The first 0 letters have one subsequence: the empty one. Each new letter doubles the count (skip it or take it), minus the strings made twice.', view(0, { 0: 'done' }));
  for (let i = 1; i <= n; i++) {
    const ch = c[i - 1];
    const doubled = 2 * (dp[i - 1] as number);
    dp[i] = doubled;
    r.add('dp[i] = 2 * dp[i - 1] % MOD;', `'${ch}': every one of the ${dp[i - 1]} subsequences can skip it or take it: ${doubled}.`, view(i, { [i - 1]: 'compare', [i]: 'change' }));
    const j = last.get(ch);
    if (j !== undefined) {
      dp[i] = doubled - (dp[j] as number);
      r.add('if (last[c] != -1) dp[i] = (dp[i] - dp[last[c]] + MOD) % MOD;', `'${ch}' was last seen at index ${j}. The ${dp[j]} subsequences of the first ${j} letters already got a '${ch}' on the end then. Take them off: ${doubled} - ${dp[j]} = ${dp[i]}.`, view(i, { [j]: 'compare', [i]: 'change' }, { [j]: 'compare' }));
    }
    last.set(ch, i - 1);
    r.add('last[c] = i - 1;', `Remember '${ch}' at index ${i - 1}.`, view(i, { [i]: 'done' }));
  }
  const ans = (dp[n] as number) - 1;
  r.add('return (dp[n] - 1 + MOD) % MOD;', `Drop the empty subsequence: ${dp[n]} - 1 = ${ans}.`, view(n + 1, { [n]: 'done' }), { ans });
  return r.frames;
};

const coloring = ({ V, edges, m }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const adj: number[][] = Array.from({ length: V }, () => []);
  for (const [a, b] of edges as number[][]) adj[a].push(b), adj[b].push(a);
  const color: number[] = Array(V).fill(0);
  const nodes = Array.from({ length: V }, (_, id) => ({ id, x: V === 1 ? 0.5 : 0.5 + 0.4 * Math.sin((2 * Math.PI * id) / V), y: V === 1 ? 0.5 : 0.5 - 0.42 * Math.cos((2 * Math.PI * id) / V) }));
  const view = (t: Tones = {}, et: Tones = {}): View[] => [
    { k: 'graph', nodes, edges: (edges as number[][]).map(([a, b]) => ({ a, b })), tones: { ...Object.fromEntries(color.flatMap((c, i) => (c ? [[i, 'done']] : []))), ...t }, edgeTones: et, badges: Object.fromEntries(color.flatMap((c, i) => (c ? [[i, `c${c}`]] : []))) },
    { k: 'array', label: 'color (0 = none yet)', cells: cells(color), tones: t },
  ];
  const ek = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  R.add('vector<int> color(V, 0);', `Color the vertices in order 0 to ${V - 1}, trying colors 1 to ${m}. A color is allowed when no neighbour has it.`, view());
  const solve = (node: number): boolean => {
    if (node === V) {
      R.add('if (node == V) return true;', 'Every vertex has a color and no edge joins two equal colors.', view());
      return true;
    }
    for (let col = 1; col <= m; col++) {
      const foe = adj[node].find((nb) => color[nb] === col);
      if (foe !== undefined) {
        R.add('if (color[nb] == col) return false;', `Vertex ${node}, color ${col}: neighbour ${foe} already has it.`, view({ [node]: 'active', [foe]: 'compare' }, { [ek(node, foe)]: 'compare' }), { node, col });
        continue;
      }
      color[node] = col;
      R.add('color[node] = col;', `Vertex ${node}, color ${col}: no neighbour has it. Use it and go on to vertex ${node + 1}.`, view({ [node]: 'change' }), { node, col });
      if (solve(node + 1)) return true;
      color[node] = 0;
      R.add('color[node] = 0;', `Color ${col} on vertex ${node} leads to a dead end. Take it back.`, view({ [node]: 'compare' }), { node, col });
    }
    R.add('return false;@2', `No color works for vertex ${node}: go back and change an earlier vertex.`, view({ [node]: 'compare' }), { node });
    return false;
  };
  const ok = solve(0);
  r.add('return solve(0, V, m, adj, color);', ok ? `The graph can be colored with at most ${plural(m, 'color')}: true.${R.tail()}` : `Every choice was tried: ${plural(m, 'color')} ${m === 1 ? 'is' : 'are'} not enough. false.${R.tail()}`, view(), { ans: ok });
  return r.frames;
};
const coloringCheck = ({ V, edges }: Args) => {
  for (const [a, b] of edges as number[][]) {
    if (a >= V || b >= V) return `Edges: vertices are numbered 0 to ${V - 1}.`;
    if (a === b) return 'Edges: a vertex cannot be joined to itself.';
  }
  return null;
};

const SOLVED = '5,3,4,6,7,8,9,1,2; 6,7,2,1,9,5,3,4,8; 1,9,8,3,4,2,5,6,7; 8,5,9,7,6,1,4,2,3; 4,2,6,8,5,3,7,9,1; 7,1,3,9,2,4,8,5,6; 9,6,1,5,3,7,2,8,4; 2,8,7,4,1,9,6,3,5; 3,4,5,2,8,6,1,7,9';
const blank = (cellsToClear: number[][]) => {
  const g = SOLVED.split(';').map((l) => l.split(',').map((x) => x.trim()));
  for (const [i, j] of cellsToClear) g[i][j] = '0';
  return g.map((l) => l.join(',')).join('; ');
};
const LEET = '5,3,0,0,7,0,0,0,0; 6,0,0,1,9,5,0,0,0; 0,9,8,0,0,0,0,6,0; 8,0,0,0,6,0,0,0,3; 4,0,0,8,0,3,0,0,1; 7,0,0,0,2,0,0,0,6; 0,6,0,0,0,0,2,8,0; 0,0,0,4,1,9,0,0,5; 0,0,0,0,8,0,0,7,9';
const boxOf = (i: number, j: number, k: number) => [3 * Math.floor(i / 3) + Math.floor(k / 3), 3 * Math.floor(j / 3) + (k % 3)];
const sudoku = ({ m }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const b: number[][] = (m as number[][]).map((l) => [...l]);
  const clue = b.map((l) => l.map((x) => x > 0));
  let work = 0;
  const LIMIT = 400000;
  const view = (t: Tones = {}): View[] => [{ k: 'grid', rows: b.map((l) => l.map((x) => (x ? x : ''))), tones: { ...Object.fromEntries(b.flatMap((l, i) => l.flatMap((x, j) => (x && !clue[i][j] ? [[`${i},${j}`, 'mark']] : [])))), ...t } }];
  const blocker = (i: number, j: number, d: number) => {
    for (let k = 0; k < 9; k++) {
      if (b[i][k] === d) return { at: [i, k], why: 'row' };
      if (b[k][j] === d) return { at: [k, j], why: 'column' };
      const [x, y] = boxOf(i, j, k);
      if (b[x][y] === d) return { at: [x, y], why: 'box' };
    }
    return null;
  };
  R.add('void solveSudoku', 'Find the first empty cell, try 1 to 9 in it, and recurse. A digit that leaves a later cell with no option is taken back.', view());
  const solve = (): boolean | null => {
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++) {
        if (b[i][j]) continue;
        const blocked: string[] = [];
        for (let d = 1; d <= 9; d++) {
          if (++work > LIMIT) return null;
          const hit = blocker(i, j, d);
          if (hit) {
            blocked.push(`${d} (${hit.why})`);
            continue;
          }
          b[i][j] = d;
          R.add('board[i][j] = c;', `(${i}, ${j}): ${blocked.length ? `${blocked.join(', ')} already used. ` : ''}${d} fits. Place it.`, view({ [`${i},${j}`]: 'change' }), { i, j, c: d });
          blocked.length = 0;
          const done = solve();
          if (done !== false) return done;
          b[i][j] = 0;
          R.add("board[i][j] = '.';", `(${i}, ${j}): ${d} led to a dead end. Clear it and try the next digit.`, view({ [`${i},${j}`]: 'compare' }), { i, j, c: d });
        }
        R.add('return false;@4', `(${i}, ${j}): no digit fits${blocked.length ? ` (${blocked.join(', ')} taken)` : ''}. An earlier guess was wrong.`, view({ [`${i},${j}`]: 'active' }), { i, j });
        return false;
      }
    R.add('return true;@3', 'No empty cell is left: solved.', view());
    return true;
  };
  const res = solve();
  if (res === null) {
    r.add('bool solve', `The search was stopped after ${work} digit checks: this board takes too long to show here.`, view(), { ans: 'search stopped' });
    return r.frames;
  }
  const ans = res ? b.map((l) => l.join('')).join(' ') : 'no solution';
  r.add('void solveSudoku', res ? `The board is solved. The highlighted cells were filled by the search.${R.tail()}` : `Every digit was tried in every order: the board has no solution, and every guess was undone.${R.tail()}`, view(), { ans });
  return r.frames;
};
const sudokuCheck = ({ m }: Args) => {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++) {
      const d = m[i][j];
      if (!d) continue;
      for (let k = 0; k < 9; k++) {
        const [x, y] = boxOf(i, j, k);
        if ((k !== j && m[i][k] === d) || (k !== i && m[k][j] === d) || ((x !== i || y !== j) && m[x][y] === d)) return `Board: the ${d} at row ${i}, column ${j} clashes with another ${d}.`;
      }
    }
  return null;
};

const operators = ({ num, target }: Args) => {
  const r = new Rec();
  const c = [...(num as string)];
  const n = c.length;
  const res: string[] = [];
  const view = (ind: number, path: string, t: Tones = {}): View[] => [row(c, { ...span(0, ind - 1, 'dim'), ...t }, ind < n ? { ind } : {}, undefined, 'num'), out('path', [...path]), out('res', res)];
  r.add('vector<string> res;', `Split ${q(num)} into numbers and put +, - or * between them. val is the running value, last the last term, so a * can undo it and multiply.`, view(0, ''), { target });
  const solve = (ind: number, path: string, val: number, last: number) => {
    if (ind === n) {
      const hit = val === target;
      if (hit) res.push(path);
      r.add('if (val == target) res.push_back(path);', `${path} = ${val}${hit ? `, the target. Keep it.` : `, not ${target}.`}`, view(n, path), { val, last });
      return;
    }
    for (let i = ind; i < n; i++) {
      if (i > ind && c[ind] === '0') {
        r.add("if (i > ind && num[ind] == '0') break;", `A number cannot start with 0, so after "0" no longer number is tried here.`, view(ind, path, { [ind]: 'compare', [i]: 'compare' }), { val, last });
        break;
      }
      const part = c.slice(ind, i + 1).join('');
      const cur = Number(part);
      if (ind === 0) {
        r.add('solve(i + 1, part, cur, cur, num, target, res);', `Start with ${part}.`, view(i + 1, part, span(0, i, 'active')), { val: cur, last: cur });
        solve(i + 1, part, cur, cur);
      } else {
        solve(i + 1, `${path}+${part}`, val + cur, cur);
        solve(i + 1, `${path}-${part}`, val - cur, -cur);
        solve(i + 1, `${path}*${part}`, val - last + last * cur, last * cur);
      }
    }
  };
  solve(0, '', 0, 0);
  r.add('return res;', res.length ? `${plural(res.length, 'expression')} reach ${target}: ${res.join(', ')}.` : `No expression reaches ${target}.`, [out('res', res)], { ans: res.length ? res.join(', ') : 'none' });
  return r.frames;
};

const BA = 'Module 07-Recursion/01-Basic/';
/** A recursion tree that grows as calls are made. */
const callTree = () => {
  const nodes: TreeNode[] = [];
  const tones: Tones = {};
  const add = (v: Val, parent: number | null) => {
    nodes.push({ id: nodes.length, v, parent });
    return nodes.length - 1;
  };
  const view = (extra: Tones = {}): View => ({ k: 'tree', nodes: [...nodes], shown: nodes.length, tones: { ...tones, ...extra } });
  return { nodes, tones, add, view };
};
const bracket = (a: Val[]) => `[${a.join(', ')}]`;
const listOf = (a: Val[][]) => (a.length ? a.map(bracket).join(' ') : 'none');

const goodNumbers = ({ n }: Args) => {
  const r = new Rec();
  const MOD = 1000000007n;
  const evn = Math.floor((n + 1) / 2);
  const odd = Math.floor(n / 2);
  r.add('long long odd = n / 2;', `Even indices (0, 2, ...) take one of 5 even digits: there are ${evn}. Odd indices take one of 4 primes (2, 3, 5, 7): there are ${odd}. The answer is 5^${evn} × 4^${odd}.`, [row(Array.from({ length: n }, (_, i) => (i % 2 ? 'p' : 'e')), {}, {}, undefined, 'positions (e = even digit, p = prime)')], { evn, odd });
  const power = (base0: number, exp0: number, line: string) => {
    let [ans, base, exp] = [1n, BigInt(base0), exp0];
    const bits = exp0.toString(2);
    r.add('long long ans = 1;', `power(${base0}, ${exp0}): ${exp0} in binary is ${bits}. Square the base for each bit and multiply it in where the bit is 1.`, [out('bits of exp (lowest last)', [...bits])], { base: base0, exp, ans: String(ans) });
    while (exp > 0) {
      const set = exp % 2 === 1;
      if (set) ans = (ans * base) % MOD;
      r.add(set ? 'ans = (ans * base) % modV;' : 'if (exp % 2 == 1) {', set ? `The lowest bit of ${exp} is 1: multiply ans by ${base}. ans = ${ans}.` : `The lowest bit of ${exp} is 0: ans stays ${ans}.`, [out('bits of exp (lowest last)', [...exp.toString(2)])], { base: String(base), exp, ans: String(ans) });
      base = (base * base) % MOD;
      exp = Math.floor(exp / 2);
    }
    r.add(line, `power(${base0}, ${exp0}) = ${ans}.`, [], { result: String(ans) });
    return ans;
  };
  const e = power(5, evn, 'long long evnNums = power(5, evn) % modV;');
  const o = power(4, odd, 'long long oddNums = power(4, odd) % modV;');
  const res = (e * o) % MOD;
  r.add('return (evnNums * oddNums) % modV;', `${e} × ${o}, modulo 10^9 + 7, is ${res}.`, [], { ans: Number(res) });
  return r.frames;
};

/** Sort or reverse a stack with recursion only: the held values live in the call stack. */
const stackRec = (mode: 'sort' | 'reverse') => ({ arr }: Args) => {
  const r = new Rec();
  const st: number[] = [...arr];
  const calls: string[] = [];
  const outer = mode === 'sort' ? 'sortStack' : 'reverseStack';
  const inner = mode === 'sort' ? 'insertSorted' : 'insertAtBottom';
  const view = (): View[] => [{ k: 'stack', label: 'st (top at the top)', items: [...st] }, { k: 'stack', label: 'call stack (held values)', items: [...calls] }];
  r.add(`void ${outer}`, mode === 'sort' ? 'Take the top off, sort the rest, then insert the top in its place. Every value taken off waits in its own call.' : 'Take the top off, reverse the rest, then put the old top at the bottom.', view());
  const insert = (x: number) => {
    calls.push(`${inner}(${x})`);
    if (!st.length) {
      st.push(x);
      r.add('st.push(x);', `The stack is empty: ${x} goes in${mode === 'sort' ? '' : ' at the bottom'}.`, view());
    } else if (mode === 'sort' && x > st.at(-1)!) {
      st.push(x);
      r.add('st.push(x);@2', `${x} is larger than the top ${st.at(-2)}: push it on top.`, view());
    } else {
      const top = st.pop()!;
      r.add('st.pop();', mode === 'sort' ? `${x} is not larger than the top ${top}. Lift ${top} off and insert ${x} into the rest.` : `Lift ${top} off so ${x} can go further down.`, view());
      insert(x);
      st.push(top);
      r.add('st.push(top);', `Put ${top} back on top.`, view());
    }
    calls.pop();
  };
  const go = () => {
    calls.push(`${outer}()`);
    if (!st.length) {
      r.add('if (st.empty()) return;', `The stack is empty, so it is already ${mode === 'sort' ? 'sorted' : 'reversed'}. Start returning.`, view());
      calls.pop();
      return;
    }
    const top = st.pop()!;
    calls[calls.length - 1] = `${outer}(): holds ${top}`;
    r.add('st.pop();@2', `Take ${top} off the top and hold it in this call.`, view());
    go();
    r.add(`${inner}(st, top);`, `The rest is ${mode === 'sort' ? 'sorted' : 'reversed'}. Now ${mode === 'sort' ? `insert ${top} in its sorted place` : `put ${top} at the bottom`}.`, view());
    insert(top);
    calls.pop();
  };
  go();
  r.add(`void ${outer}`, `Done. From bottom to top: ${st.join(', ')}.`, view(), { ans: st.join(', ') });
  return r.frames;
};

const binaryStrings = ({ n }: Args) => {
  const r = new Rec();
  const T = callTree();
  const ans: string[] = [];
  const view = (extra: Tones = {}): View[] => [T.view(extra), out('ans', ans)];
  const go = (cur: string, parent: number | null) => {
    const id = T.add(cur || 'start', parent);
    if (cur.length === n) {
      ans.push(cur);
      T.tones[id] = 'done';
      r.add('ans.push_back(curr);', `${cur} has ${n} characters. Record it.`, view({ [id]: 'change' }));
      return;
    }
    r.add("curr.push_back('0');", `${cur || 'An empty string'}: a '0' can always come next.`, view({ [id]: 'active' }));
    go(cur + '0', id);
    if (!cur || cur.endsWith('0')) {
      r.add("curr.push_back('1');", `${cur || 'The empty string'} does not end in '1', so a '1' may come next.`, view({ [id]: 'active' }));
      go(cur + '1', id);
    } else r.add("if (curr.empty() || curr.back() == '0') {", `${cur} ends in '1': another '1' would make two in a row. Skip it.`, view({ [id]: 'compare' }));
    T.tones[id] = 'mark';
  };
  go('', null);
  r.add('return ans;', `${plural(ans.length, 'string')} with no two 1s next to each other.`, view(), { ans: ans.join(', ') });
  return r.frames;
};

const numSubseq = ({ arr, target }: Args) => {
  const r = new Rec();
  const a = [...(arr as number[])].sort((x, y) => x - y);
  let [left, right, ans] = [0, a.length - 1, 0];
  const view = (t: Tones = {}): View[] => [row(a, { ...span(0, left - 1, 'dim'), ...span(right + 1, a.length - 1, 'dim'), ...t }, left <= right ? { left, right } : {}, left <= right ? [left, right] : undefined)];
  r.add('sort(begin(nums), end(nums));', `Only the smallest and largest value of a subsequence matter, so sort. Then fix the minimum at left and find the largest partner at right with min + max ≤ ${target}.`, view(), { left, right, ans });
  while (left <= right) {
    if (a[left] + a[right] <= target) {
      const add = 2 ** (right - left);
      ans += add;
      r.add('ans = (ans + power(2, right - left)) % modV;', `${a[left]} + ${a[right]} ≤ ${target}. With ${a[left]} as the minimum, each of the ${right - left} values after it can be in or out: 2^${right - left} = ${add} subsequences. ans = ${ans}.`, view({ [left]: 'done', [right]: 'mark' }), { left, right, ans });
      left++;
    } else {
      r.add('right--;', `${a[left]} + ${a[right]} > ${target}: ${a[right]} is too large to be the maximum with any minimum left. Drop it.`, view({ [left]: 'active', [right]: 'compare' }), { left, right, ans });
      right--;
    }
  }
  r.add('return ans;', `${plural(ans, 'subsequence')} have min + max ≤ ${target}.`, [row(a)], { ans });
  return r.frames;
};

const sumK = ({ arr, k }: Args) => {
  const r = new Rec();
  const T = callTree();
  const view = (ind: number, extra: Tones = {}): View[] => [T.view(extra), row(arr, ind < arr.length ? { [ind]: 'active' } : {}, ind < arr.length ? { ind } : {})];
  const go = (sum: number, ind: number, parent: number | null): boolean => {
    const id = T.add(sum, parent);
    if (sum === k) {
      T.tones[id] = 'done';
      r.add('return true;', `The sum is ${k}: found.`, view(ind, { [id]: 'change' }), { sum, ind });
      return true;
    }
    if (ind === arr.length) {
      T.tones[id] = 'dim';
      r.add('if (ind == (int)arr.size()) return false;', `No values left and the sum is ${sum}, not ${k}.`, view(ind, { [id]: 'compare' }), { sum, ind });
      return false;
    }
    r.add('bool include = solve(arr, sum + arr[ind], ind + 1, k);', `Sum ${sum}. Take arr[${ind}] = ${arr[ind]}.`, view(ind, { [id]: 'active' }), { sum, ind });
    const inc = go(sum + arr[ind], ind + 1, id);
    r.add('bool exclude = solve(arr, sum, ind + 1, k);', `Back at sum ${sum}. Now skip ${arr[ind]}. (Both branches run: the code does not stop early.)`, view(ind, { [id]: 'active' }), { sum, ind });
    const exc = go(sum, ind + 1, id);
    T.tones[id] = inc || exc ? 'done' : 'mark';
    return inc || exc;
  };
  const ok = go(0, 0, null);
  r.add('return solve(arr, 0, 0, k);', ok ? `Some subsequence adds up to ${k}: true.` : `No subsequence adds up to ${k}: false.`, view(arr.length), { ans: ok });
  return r.frames;
};

/** Combination sum I and II, and subsets II: a for loop over the next choice. */
const combos = (mode: 'reuse' | 'once' | 'subsets') => ({ arr, k }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const a = [...(arr as number[])].sort((x, y) => x - y);
  const T = callTree();
  const res: number[][] = [];
  const cur: number[] = [];
  const view = (i: number, extra: Tones = {}): View[] => [T.view(extra), row(a, i >= 0 && i < a.length ? { [i]: 'active' } : {}, i >= 0 && i < a.length ? { i } : {}), out('curr', cur), out('res', res.map(bracket))];
  R.add(mode === 'subsets' ? 'sort(begin(nums), end(nums));' : 'sort(begin(arr), end(arr));', mode === 'reuse' ? `Sort, then build combinations in order. A value may be used again, so the next choice starts at the same index. Target ${k}.` : mode === 'once' ? `Sort so equal values sit together. Each value is used once, and an equal value is never the choice for the same position twice. Target ${k}.` : 'Sort so equal values sit together. Every call records its path as a subset, then tries each next value, skipping repeats at the same position.', view(-1));
  const go = (ind: number, sum: number, parent: number | null) => {
    const id = T.add(mode === 'subsets' ? bracket(cur) : sum, parent);
    if (mode === 'subsets') {
      res.push([...cur]);
      T.tones[id] = 'done';
      R.add('res.push_back(curr);', `Record ${bracket(cur)}.`, view(-1, { [id]: 'change' }));
    } else if (sum === k) {
      res.push([...cur]);
      T.tones[id] = 'done';
      R.add('res.push_back(curr);', `${cur.join(' + ')} = ${k}. Record it.`, view(-1, { [id]: 'change' }), { sum });
      return;
    }
    for (let i = ind; i < a.length; i++) {
      if (mode !== 'reuse' && i > ind && a[i] === a[i - 1]) {
        R.add('if (i > ind && arr[i] == arr[i - 1]) continue;', `${a[i]} was already tried at this position: skip it to avoid a repeat.`, view(i, { [id]: 'active' }), { sum });
        continue;
      }
      if (mode !== 'subsets' && sum + a[i] > k) {
        R.add('if (sum + arr[i] > k) break;', `${sum} + ${a[i]} > ${k}. The values after it are no smaller, so stop here.`, view(i, { [id]: 'compare' }), { sum });
        break;
      }
      cur.push(a[i]);
      R.add('curr.push_back(arr[i]);', `Choose ${a[i]}: ${bracket(cur)}${mode === 'subsets' ? '' : `, sum ${sum + a[i]}`}.`, view(i, { [id]: 'active' }), { sum: sum + a[i] });
      go(mode === 'reuse' ? i : i + 1, sum + a[i], id);
      cur.pop();
    }
    if (!T.tones[id]) T.tones[id] = 'mark';
  };
  go(0, 0, null);
  r.add('return res;', mode === 'subsets' ? `${plural(res.length, 'distinct subset')}.${R.tail()}` : res.length ? `${plural(res.length, 'combination')} reach ${k}.${R.tail()}` : `No combination reaches ${k}.${R.tail()}`, [out('res', res.map(bracket))], { ans: listOf(res) });
  return r.frames;
};
const distinctCheck = ({ arr }: Args) => (new Set(arr).size === arr.length ? null : 'Candidates: the values must be different.');

const sum3 = ({ k, n }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const res: number[][] = [];
  const cur: number[] = [];
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const view = (i: number, t: Tones = {}): View[] => [row(digits, { ...(i >= 0 ? { [i]: 'active' } : {}), ...t }, i >= 0 ? { i } : {}, undefined, 'arr'), out('curr', cur), out('res', res.map(bracket))];
  R.add('void solve', `Pick ${plural(k, 'number')} from 1 to 9, each at most once, adding up to ${n}. The code keeps going past ${k} numbers and only stops when there are ${k + 1}.`, view(-1));
  const go = (sum: number, ind: number) => {
    if (cur.length === k && sum === n) {
      res.push([...cur]);
      R.add('res.push_back(curr);', `${cur.join(' + ')} = ${n} with ${plural(k, 'number')}. Record it.`, view(-1, Object.fromEntries(cur.map((x) => [x - 1, 'done']))), { sum });
      return;
    }
    if (cur.length > k) {
      R.add('return;@2', `${bracket(cur)} has more than ${k} numbers: give up on this path.`, view(-1, Object.fromEntries(cur.map((x) => [x - 1, 'compare']))), { sum });
      return;
    }
    for (let i = ind; i < 9; i++) {
      cur.push(digits[i]);
      R.add('curr.push_back(arr[i]);', `Choose ${digits[i]}: ${bracket(cur)}, sum ${sum + digits[i]}.`, view(i, Object.fromEntries(cur.slice(0, -1).map((x) => [x - 1, 'mark']))), { sum: sum + digits[i] });
      go(sum + digits[i], i + 1);
      cur.pop();
    }
  };
  go(0, 0);
  r.add('return res;', `${res.length ? plural(res.length, 'combination') : 'No combination'} found.${R.tail()}`, [out('res', res.map(bracket))], { ans: listOf(res) });
  return r.frames;
};

const PHONE: Record<string, string> = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
const phone = ({ digits }: Args) => {
  const r = new Rec();
  const T = callTree();
  const res: string[] = [];
  const d = [...(digits as string)];
  const view = (ind: number, extra: Tones = {}): View[] => [T.view(extra), row(d, ind < d.length ? { [ind]: 'active' } : {}, ind < d.length ? { index: ind } : {}, undefined, 'digits'), out('res', res)];
  const go = (ind: number, cur: string, parent: number | null) => {
    const id = T.add(cur || 'start', parent);
    if (ind === d.length) {
      res.push(cur);
      T.tones[id] = 'done';
      r.add('res.push_back(curr);', `Every digit has a letter: ${cur}.`, view(ind, { [id]: 'change' }));
      return;
    }
    r.add('string letters = mp[digits[index]];', `Digit ${d[ind]} has the letters ${PHONE[d[ind]]}. Try each in turn.`, view(ind, { [id]: 'active' }));
    for (const c of PHONE[d[ind]]) go(ind + 1, cur + c, id);
    T.tones[id] = 'mark';
  };
  go(0, '', null);
  r.add('return res;', `${plural(res.length, 'combination')}.`, [out('res', res)], { ans: res.join(', ') });
  return r.frames;
};

const palParts = ({ s }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const T = callTree();
  const c = [...(s as string)];
  const ans: string[] = [];
  const cur: string[] = [];
  const view = (ind: number, i: number, extra: Tones = {}, t: Tones[string] = 'active'): View[] => [T.view(extra), row(c, { ...span(0, ind - 1, 'dim'), ...(i >= ind ? span(ind, i, t) : {}) }, ind < c.length ? { ind } : {}), out('curr', cur), out('ans', ans)];
  const go = (ind: number, parent: number | null) => {
    const id = T.add(cur.length ? cur.at(-1)! : 'start', parent);
    if (ind === c.length) {
      ans.push(cur.join('|'));
      T.tones[id] = 'done';
      R.add('ans.push_back(curr);', `Every letter is in a palindrome piece: ${cur.join(' | ')}.`, view(ind, -1, { [id]: 'change' }));
      return;
    }
    for (let i = ind; i < c.length; i++) {
      const piece = c.slice(ind, i + 1).join('');
      if (piece !== [...piece].reverse().join('')) {
        R.add('if (isPalindrome(temp)) {', `${q(piece)} is not a palindrome: skip it.`, view(ind, i, { [id]: 'active' }, 'compare'));
        continue;
      }
      cur.push(piece);
      R.add('curr.push_back(temp);', `${q(piece)} is a palindrome. Cut it off and partition the rest.`, view(ind, i, { [id]: 'active' }, 'change'));
      go(i + 1, id);
      cur.pop();
    }
    if (!T.tones[id]) T.tones[id] = 'mark';
  };
  go(0, null);
  r.add('return ans;', `${plural(ans.length, 'partition')}: ${ans.join(', ')}.${R.tail()}`, [out('ans', ans)], { ans: ans.join(', ') });
  return r.frames;
};

const gridOf = (text: string) => text.split(';').map((l) => [...l.trim()]);
const wordSearch = ({ board, word }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const b = gridOf(board);
  const w = [...(word as string)];
  const path: string[] = [];
  const view = (t: Tones = {}, ind = path.length): View[] => [{ k: 'grid', rows: b.map((l) => [...l]), tones: { ...Object.fromEntries(path.map((p) => [p, 'mark'])), ...t } }, row(w, { ...span(0, ind - 1, 'done'), ...(ind < w.length ? { [ind]: 'active' } : {}) }, ind < w.length ? { ind } : {}, undefined, 'word')];
  R.add('bool exist', `Start a search from every cell holding '${w[0]}'. Each step moves up, down, left or right, and a cell on the current path is marked '#' so it is not used twice.`, view({}, 0));
  const solve = (i: number, j: number, ind: number): boolean => {
    if (ind === w.length) {
      R.add('if (ind == (int)word.length()) return true;', `All ${w.length} letters are matched.`, view());
      return true;
    }
    if (i < 0 || j < 0 || i >= b.length || j >= b[0].length) return false;
    if (b[i][j] !== w[ind]) {
      R.add('return false;', b[i][j] === '#' ? `(${i}, ${j}) is already on the path.` : `(${i}, ${j}) holds '${b[i][j]}', not '${w[ind]}'.`, view({ [`${i},${j}`]: 'compare' }, ind));
      return false;
    }
    const val = b[i][j];
    b[i][j] = '#';
    path.push(`${i},${j}`);
    R.add("board[row][col] = '#';", `(${i}, ${j}) matches '${val}', letter ${ind + 1} of ${w.length}. Mark it and look around it.`, view({ [`${i},${j}`]: 'change' }, ind + 1));
    const found = solve(i + 1, j, ind + 1) || solve(i - 1, j, ind + 1) || solve(i, j + 1, ind + 1) || solve(i, j - 1, ind + 1);
    b[i][j] = val;
    path.pop();
    if (!found) R.add('board[row][col] = val;', `No way on from (${i}, ${j}). Unmark it.`, view({ [`${i},${j}`]: 'compare' }, ind));
    return found;
  };
  for (let i = 0; i < b.length; i++)
    for (let j = 0; j < b[0].length; j++) {
      if (b[i][j] !== w[0]) continue;
      if (solve(i, j, 0)) {
        r.add('return true;@2', `The word is in the grid: true.${R.tail()}`, view({}, w.length), { ans: true });
        return r.frames;
      }
    }
  r.add('return false;@2', `No start cell leads to the whole word: false.${R.tail()}`, view({}, 0), { ans: false });
  return r.frames;
};
const boardCheck = ({ board }: Args) => {
  const g = gridOf(board);
  return g.every((l) => l.length === g[0].length) ? null : 'Board: every row needs the same number of letters.';
};

const rat = ({ m }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const g: number[][] = (m as number[][]).map((l) => [...l]);
  const [H, W] = [g.length, g[0].length];
  const res: string[] = [];
  let cur = '';
  const onPath = new Set<string>();
  const view = (t: Tones = {}): View[] => [{ k: 'grid', rows: g.map((l, i) => l.map((x, j) => (onPath.has(`${i},${j}`) ? '•' : x))), tones: { ...Object.fromEntries(g.flatMap((l, i) => l.flatMap((x, j) => (x === 0 && !onPath.has(`${i},${j}`) ? [[`${i},${j}`, 'dim']] : [])))), ...Object.fromEntries([...onPath].map((p) => [p, 'mark'])), ...t } }, out('curr', [...cur]), out('res', res)];
  if (g[0][0] === 0) {
    r.add('vector<string> ratInMaze', 'The rat starts at (0, 0).', view({ '0,0': 'active' }));
    r.add('if (maze.empty() || maze[0][0] == 0) return {};', 'The start cell is blocked: no path.', view({ '0,0': 'compare' }), { ans: 'none' });
    return r.frames;
  }
  R.add('vector<string> ratInMaze', `Walk from (0, 0) to (${H - 1}, ${W - 1}) through 1s, trying D, R, L, U in that order. Cells on the current path are set to 0 so the rat never loops.`, view({ '0,0': 'active' }));
  const moves: [string, number, number][] = [['D', 1, 0], ['R', 0, 1], ['L', 0, -1], ['U', -1, 0]];
  const solve = (i: number, j: number) => {
    if (i === H - 1 && j === W - 1) {
      res.push(cur);
      R.add('res.push_back(curr);', `Reached the corner: ${cur || 'an empty path'}.`, view({ [`${i},${j}`]: 'done' }));
      return;
    }
    g[i][j] = 0;
    onPath.add(`${i},${j}`);
    for (const [ch, di, dj] of moves) {
      const [a, b] = [i + di, j + dj];
      if (a < 0 || b < 0 || a >= H || b >= W || g[a][b] !== 1) continue;
      cur += ch;
      R.add(`curr.push_back('${ch}');`, `From (${i}, ${j}) move ${ch} to (${a}, ${b}).`, view({ [`${a},${b}`]: 'active' }));
      solve(a, b);
      cur = cur.slice(0, -1);
    }
    g[i][j] = 1;
    onPath.delete(`${i},${j}`);
    R.add('maze[row][col] = 1;', `Every move from (${i}, ${j}) is tried. Free the cell for other paths.`, view({ [`${i},${j}`]: 'compare' }));
  };
  solve(0, 0);
  res.sort();
  r.add('sort(res.begin(), res.end());', res.length ? `${plural(res.length, 'path')}, sorted: ${res.map((p) => p || '(empty)').join(', ')}.${R.tail()}` : `The corner cannot be reached.${R.tail()}`, view(), { ans: res.length ? res.map((p) => p || '(empty)').join(', ') : 'none' });
  return r.frames;
};

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const wordBreakBt = ({ s, dict: raw }: Args) => {
  const r = new Rec();
  const R = capped(r);
  const c = [...(s as string)];
  const dict = new Set(words(raw));
  const calls: string[] = [];
  const view = (ind: number, i: number, t: Tones[string] = 'active'): View[] => [row(c, { ...span(0, ind - 1, 'dim'), ...(i >= ind ? span(ind, i, t) : {}) }, ind < c.length ? { ind } : {}), { k: 'stack', label: 'call stack', items: [...calls] }, out('dictionary', [...dict])];
  R.add('unordered_set<string> dict', 'Try every prefix of what is left as the first word. If it is in the dictionary, the rest must split too.', view(0, -1));
  const solve = (ind: number): boolean => {
    calls.push(`solve(${ind})`);
    if (ind === c.length) {
      R.add('if (ind == (int)s.length()) return true;', 'Nothing is left: the split worked.', view(ind, -1));
      calls.pop();
      return true;
    }
    for (let i = ind; i < c.length; i++) {
      const word = c.slice(ind, i + 1).join('');
      if (!dict.has(word)) {
        R.add('if (dict.find(word) != dict.end()) {', `${q(word)} is not a word.`, view(ind, i, 'compare'));
        continue;
      }
      R.add('if (solve(s, i + 1, dict)) {', `${q(word)} is a word. Can the rest, from index ${i + 1}, be split?`, view(ind, i, 'change'));
      if (solve(i + 1)) {
        calls.pop();
        return true;
      }
    }
    R.add('return false;', `No prefix from index ${ind} works.`, view(ind, -1));
    calls.pop();
    return false;
  };
  const ok = solve(0);
  r.add('return solve(s, 0, dict);', `${ok ? 'The string splits into dictionary words: true.' : 'No split works: false.'}${R.tail()}`, view(c.length, -1), { ans: ok });
  return r.frames;
};

export default [
  { id: 'count-good-numbers', title: 'Count good numbers', group: G, blurb: 'Fast power, one bit at a time', file: BA + '01-count_good_numbers.cpp', fns: ['long long power', 'int countGoodNumbers'], build: goodNumbers, inputs: [{ key: 'n', label: 'n (length)', kind: 'int', value: '4', min: 1, max: 60 }], examples: ex(['n'], ['One digit', '1'], ['Two digits', '2'], ['Long', '50']) },
  { id: 'sort-stack', title: 'Sort a stack with recursion', group: G, blurb: 'Hold the top, sort the rest, insert', file: BA + '02-sort_stack_using_recursion.cpp', fns: ['void insertSorted', 'void sortStack'], build: stackRec('sort'), inputs: [{ key: 'arr', label: 'Stack, bottom to top', kind: 'ints', value: '3, 1, 4, 2', min: 1, max: 5 }], examples: ex(['arr'], ['Already sorted', '1, 2, 3'], ['Reversed', '3, 2, 1'], ['Repeats', '2, 1, 2'], ['One value', '7']) },
  { id: 'reverse-stack', title: 'Reverse a stack with recursion', group: G, blurb: 'Hold the top, reverse the rest, put it under', file: BA + '03-reverse_stack_using_recursion.cpp', fns: ['void insertAtBottom', 'void reverseStack'], build: stackRec('reverse'), inputs: [{ key: 'arr', label: 'Stack, bottom to top', kind: 'ints', value: '1, 2, 3, 4', min: 1, max: 5 }], examples: ex(['arr'], ['Two values', '5, 9'], ['One value', '7'], ['Repeats', '1, 1, 2']) },
  { id: 'binary-strings-no-11', title: 'Binary strings without consecutive 1s', group: G, blurb: "A '1' only after a '0'", file: SP + '01-generate_binary_strings_with_1s.cpp', fns: ['void solve', 'vector<string> validStrings'], build: binaryStrings, inputs: [{ key: 'n', label: 'n (length)', kind: 'int', value: '3', min: 1, max: 4 }], examples: ex(['n'], ['One', '1'], ['Two', '2'], ['Four', '4']) },
  { id: 'subseq-sum-condition', title: 'Subsequences with min + max ≤ target', group: G, blurb: 'Fix the minimum, count the middle', file: SP + '03-subsequences_with_sum_condition.cpp', fns: ['int numSubseq'], build: numSubseq, inputs: [{ key: 'arr', label: 'nums', kind: 'ints', value: '3, 5, 6, 7', min: 1, max: 10, range: [1, 20] }, { key: 'target', label: 'target', kind: 'int', value: '9', min: 1, max: 40 }], examples: ex(['arr', 'target'], ['Repeats', '3, 3, 6, 8', '10'], ['None fit', '5, 6', '4'], ['All fit', '1, 2, 3', '10']) },
  { id: 'subseq-sum-k', title: 'Subsequence with sum k', group: G, blurb: 'Take it or leave it', file: SP + '04-subsequences_with_sum_k.cpp', fns: ['bool solve', 'bool checkSubsequenceSum'], build: sumK, inputs: [{ key: 'arr', label: 'arr', kind: 'ints', value: '1, 2, 3', min: 1, max: 4, range: [1, 20] }, { key: 'k', label: 'k', kind: 'int', value: '5', min: 0, max: 80 }], examples: ex(['arr', 'k'], ['Impossible', '2, 4', '3'], ['k is 0', '5, 1', '0'], ['Needs all', '1, 2, 4', '7']) },
  { id: 'combination-sum', title: 'Combination sum', group: G, blurb: 'Reuse allowed, stop on overshoot', file: SP + '05-combination_sum.cpp', fns: ['void solve', 'vector<vector<int>> combinationSum'], build: combos('reuse'), check: distinctCheck, inputs: [{ key: 'arr', label: 'Candidates', kind: 'ints', value: '2, 3, 6, 7', min: 1, max: 4, range: [2, 9] }, { key: 'k', label: 'target', kind: 'int', value: '7', min: 1, max: 12 }], examples: ex(['arr', 'k'], ['Several ways', '2, 3, 5', '8'], ['Impossible', '4', '7'], ['One value', '3', '9']) },
  { id: 'combination-sum-ii', title: 'Combination sum II', group: G, blurb: 'Use once, skip equal neighbours', file: SP + '06-combination_sum_2.cpp', fns: ['void solve', 'vector<vector<int>> combinationSum2'], build: combos('once'), inputs: [{ key: 'arr', label: 'Candidates', kind: 'ints', value: '10, 1, 2, 7, 6, 1, 5', min: 1, max: 7, range: [1, 12] }, { key: 'k', label: 'target', kind: 'int', value: '8', min: 1, max: 15 }], examples: ex(['arr', 'k'], ['Repeats', '2, 5, 2, 1, 2', '5'], ['Impossible', '3, 3', '5'], ['All the same', '1, 1, 1', '2']) },
  { id: 'subsets-ii', title: 'Subsets II', group: G, blurb: 'Every path is a subset', file: SP + '08-subsets_2.cpp', fns: ['void solve', 'vector<vector<int>> subsetsWithDup'], build: combos('subsets'), inputs: [{ key: 'arr', label: 'nums', kind: 'ints', value: '1, 2, 2', min: 1, max: 4 }], examples: ex(['arr'], ['No repeats', '1, 2, 3'], ['All the same', '4, 4, 4'], ['One value', '0']) },
  { id: 'combination-sum-iii', title: 'Combination sum III', group: G, blurb: 'k numbers from 1 to 9', file: SP + '09-combination_sum_3.cpp', fns: ['void solve', 'vector<vector<int>> combinationSum3'], build: sum3, inputs: [{ key: 'k', label: 'k (how many)', kind: 'int', value: '3', min: 1, max: 3 }, { key: 'n', label: 'n (sum)', kind: 'int', value: '9', min: 1, max: 30 }], examples: ex(['k', 'n'], ['One way', '3', '7'], ['Impossible', '2', '18'], ['One number', '1', '5']) },
  { id: 'phone-letters', title: 'Letter combinations of a phone number', group: G, blurb: 'One letter per digit', file: SP + '10-letter_combinations_of_phone.cpp', fns: ['void solve', 'vector<string> letterCombinations'], build: phone, inputs: [{ key: 'digits', label: 'digits', kind: 'text', value: '23', max: 3, pattern: /^[2-9]+$/, hint: 'use digits 2 to 9' }], examples: ex(['digits'], ['One digit', '2'], ['Four letters', '79'], ['Three digits', '234']) },
  { id: 'palindrome-partitioning', title: 'Palindrome partitioning', group: G, blurb: 'Cut off a palindrome, recurse', file: TC + '01-palindrome_partitioning.cpp', fns: ['bool isPalindrome', 'void solve', 'vector<vector<string>> partition'], build: palParts, inputs: [{ key: 's', label: 's', kind: 'text', value: 'aab', max: 6, pattern: /^[a-z]+$/, hint: 'use lowercase letters' }], examples: ex(['s'], ['All the same', 'aaa'], ['No long palindrome', 'abc'], ['Palindrome inside', 'abba']) },
  { id: 'word-search', title: 'Word search', group: G, blurb: 'Mark the path, undo on the way back', file: TC + '02-word_search.cpp', fns: ['bool solve', 'bool exist'], build: wordSearch, check: boardCheck, inputs: [{ key: 'board', label: 'Board (rows separated by semicolons)', kind: 'text', value: 'ABCE; SFCS; ADEE', max: 24, pattern: /^\s*[A-Z]{1,4}(\s*;\s*[A-Z]{1,4}){0,3}\s*$/, hint: 'write up to 4 rows of up to 4 capital letters, like ABCE; SFCS' }, { key: 'word', label: 'word', kind: 'text', value: 'ABCCED', max: 8, pattern: /^[A-Z]+$/, hint: 'use capital letters' }], examples: ex(['board', 'word'], ['Present', 'ABCE; SFCS; ADEE', 'SEE'], ['Cell used twice', 'ABCE; SFCS; ADEE', 'ABCB'], ['One cell', 'A', 'A'], ['Turns back', 'AB; CD', 'ABDC']) },
  { id: 'rat-in-maze', title: 'Rat in a maze', group: G, blurb: 'Try D, R, L, U and step back', file: TC + '04-rat_in_a_maze.cpp', fns: ['void solve', 'vector<string> ratInMaze'], build: rat, check: ({ m }) => (m.at(-1).at(-1) === 1 ? null : 'Maze: the bottom-right cell must be 1.'), inputs: [{ key: 'm', label: 'Maze (rows separated by semicolons)', kind: 'rows', value: '1, 0, 0, 0; 1, 1, 0, 1; 1, 1, 0, 0; 0, 1, 1, 1', max: 4, cols: [1, 4], range: [0, 1] }], examples: ex(['m'], ['Blocked start', '0, 1; 1, 1'], ['No way through', '1, 0; 0, 1'], ['Open 3 × 3', '1, 1, 1; 1, 1, 1; 1, 1, 1'], ['One cell', '1']) },
  { id: 'word-break-backtracking', title: 'Word break (backtracking)', group: G, blurb: 'Every prefix as the first word', file: TC + '05-word_break_backtracking.cpp', fns: ['bool solve', 'bool wordBreak'], build: wordBreakBt, inputs: [{ key: 's', label: 's', kind: 'text', value: 'catsandog', max: 13, pattern: /^[a-z]+$/, hint: 'use lowercase letters' }, { key: 'dict', label: 'Dictionary (words separated by spaces)', kind: 'text', value: 'cats dog sand and cat', max: 40, pattern: /^[a-z ]+$/, hint: 'use lowercase words separated by spaces' }], examples: ex(['s', 'dict'], ['Splits', 'leetcode', 'leet code'], ['A word reused', 'aaaa', 'a aa'], ['Repeat words', 'applepenapple', 'apple pen']) },
  { id: 'distinct-subsequences-ii', title: 'Distinct subsequences II', group: G, blurb: 'Double, then remove what repeats', file: SP + '11-distinct_subsequences_ii.cpp', fns: ['int distinctSubseqTab'], build: distinct, inputs: [{ key: 's', label: 's', kind: 'text', value: 'abab', max: 12, pattern: /^[a-z]+$/, hint: 'use lowercase letters' }], examples: ex(['s'], ['All different', 'abc'], ['One letter', 'aaa'], ['Repeats far apart', 'abcba']) },
  { id: 'm-coloring', title: 'M-coloring', group: G, blurb: 'Color, recurse, take it back', file: TC + '06-m_coloring.cpp', fns: ['bool isSafe', 'bool solve', 'bool graphColoring'], build: coloring, check: coloringCheck, inputs: [{ key: 'V', label: 'Vertices (V)', kind: 'int', value: '4', min: 1, max: 6 }, { key: 'edges', label: 'Edges (a pair per row)', kind: 'rows', value: '0, 1; 1, 3; 2, 3; 3, 0; 0, 2', min: 0, max: 10, cols: [2, 2], range: [0, 5] }, { key: 'm', label: 'Colors (m)', kind: 'int', value: '3', min: 1, max: 4 }], examples: ex(['V', 'edges', 'm'], ['Two colors are too few', '4', '0, 1; 1, 3; 2, 3; 3, 0; 0, 2', '2'], ['No edges', '3', '', '1'], ['Disconnected', '5', '0, 1; 1, 2; 3, 4', '2'], ['Odd cycle', '5', '0, 1; 1, 2; 2, 3; 3, 4; 4, 0', '2']) },
  { id: 'sudoku-solver', title: 'Sudoku solver', group: G, blurb: 'Fill the first empty cell, undo on a dead end', file: TC + '07-sudoku_solver.cpp', fns: ['bool isValid', 'bool solve', 'void solveSudoku'], build: sudoku, check: sudokuCheck, inputs: [{ key: 'm', label: 'Board (9 rows of 9 digits, 0 = empty)', kind: 'rows', value: LEET, min: 9, max: 9, cols: [9, 9], range: [0, 9] }], examples: ex(['m'], ['Three blanks', blank([[0, 2], [4, 4], [8, 6]])], ['A whole box blank', blank([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]])], ['Already solved', SOLVED], ['No solution', '1,2,3,4,5,6,7,8,0; 0,0,0,0,0,0,0,0,9; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0; 0,0,0,0,0,0,0,0,0']) },
  { id: 'expression-add-operators', title: 'Expression add operators', group: G, blurb: 'Undo the last term for a *', file: TC + '08-expression_add_operators.cpp', fns: ['void solve', 'vector<string> addOperators'], build: operators, inputs: [{ key: 'num', label: 'num', kind: 'text', value: '232', max: 5, pattern: /^\d+$/, hint: 'use digits only' }, { key: 'target', label: 'target', kind: 'int', value: '8', min: -999, max: 999 }], examples: ex(['num', 'target'], ['Two answers', '123', '6'], ['Leading zero', '105', '5'], ['No answer', '99', '1'], ['Zeros', '00', '0']) },
] satisfies Viz[];
