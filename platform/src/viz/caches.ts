// The hard stack and queue problems: word break, and the LRU and LFU caches.
// Cache inputs are a list of operations such as "put 1 1, get 1".
import { type Args, cells, type Example, out, Rec, row, span, type Tones, type Val, type View, type Viz } from './core.ts';

const F = 'Module 09-Stacks & Queues/04-Hard/';
const G = 'Stacks and queues';
const q = (s: string) => `"${s}"`;
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.flatMap((k, i) => (v[i] === undefined ? [] : [[k, v[i]]]))) }));

// ---------- word break ----------

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const wordBreak = ({ s, dict: raw }: Args) => {
  const r = new Rec();
  const c = [...(s as string)];
  const n = c.length;
  const dict = words(raw);
  const set = new Set(dict);
  const maxLen = Math.max(...dict.map((w) => w.length));
  const dp: Val[] = Array(n + 1).fill('');
  dp[0] = 'T';
  const table = (t: Tones = {}): View => ({ k: 'array', label: 'dp[i]: can s[0..i) be split?', cells: cells(dp), tones: t });
  const dictView = (hot?: string): View => ({ k: 'array', label: 'wordDict', cells: cells(dict), tones: hot === undefined ? {} : Object.fromEntries(dict.flatMap((w, k) => (w === hot ? [[k, 'done']] : []))), index: false, wrap: true });
  r.add('dp[0] = true;', `dp[i] says whether the first i characters split into words. The empty prefix needs no words, so dp[0] is true. The longest word has ${maxLen} letters, so a last word can start at most ${maxLen} back.`, [row(c), table({ 0: 'done' }), dictView()], { maxLen });
  for (let i = 1; i <= n; i++) {
    let ok = false;
    for (let j = i - 1; j >= Math.max(0, i - maxLen); j--) {
      const piece = c.slice(j, i).join('');
      const view = (t: Tones[string], hot?: string) => [row(c, span(j, i - 1, t), { j, i: i - 1 }, [j, i - 1]), table({ [j]: dp[j] === 'T' ? 'mark' : 'dim', [i]: 'active' }), dictView(hot)];
      if (dp[j] !== 'T') {
        r.add('if (dp[j] && dict.count(s.substr(j, i - j)))', `i = ${i}, j = ${j}: dp[${j}] is false, so a last word starting at ${j} cannot help.`, view('dim'), { i, j });
        continue;
      }
      if (set.has(piece)) {
        dp[i] = 'T';
        ok = true;
        r.add('dp[i] = true;', `i = ${i}, j = ${j}: s[0..${j}) splits and ${q(piece)} is a word, so dp[${i}] = true.`, [row(c, span(j, i - 1, 'done'), { j, i: i - 1 }, [j, i - 1]), table({ [j]: 'mark', [i]: 'change' }), dictView(piece)], { i, j });
        break;
      }
      r.add('if (dp[j] && dict.count(s.substr(j, i - j)))', `i = ${i}, j = ${j}: dp[${j}] is true, but ${q(piece)} is not a word.`, view('compare'), { i, j });
    }
    if (!ok) {
      dp[i] = 'F';
      r.add('for (int i = 1; i <= n; i++)', `No last word fits, so dp[${i}] = false: ${q(c.slice(0, i).join(''))} cannot be split.`, [row(c, span(0, i - 1, 'dim')), table({ [i]: 'change' }), dictView()], { i });
    }
  }
  const ans = dp[n] === 'T';
  r.add('return dp[n];', ans ? `dp[${n}] is true: the whole string splits into words.` : `dp[${n}] is false: no split covers the whole string.`, [row(c, span(0, n - 1, ans ? 'done' : 'dim')), table({ [n]: 'done' }), dictView()], { ans });
  return r.frames;
};

// ---------- caches ----------

type Op = { get: boolean; key: number; val: number };
const parseOps = (s: string): Op[] =>
  s
    .split(',')
    .map((x) => x.trim().split(/\s+/))
    .filter((p) => p[0])
    .map((p) => ({ get: p[0] === 'get', key: Number(p[1]), val: Number(p[2] ?? 0) }));
export const opsInput = (value: string) => ({ key: 'ops', label: 'Operations (put key value, get key)', kind: 'text' as const, value, max: 160, pattern: /^\s*(put \d{1,2} \d{1,2}|get \d{1,2})(\s*,\s*(put \d{1,2} \d{1,2}|get \d{1,2}))*\s*$/, hint: 'write operations like "put 1 10, get 1", separated by commas' });
export const opsCheck = ({ ops }: Args) => (parseOps(ops).length <= 14 ? null : 'Operations: use at most 14.');
const name = (o: Op) => (o.get ? `get(${o.key})` : `put(${o.key}, ${o.val})`);
const results = (got: number[]) => (got.length ? got.join(', ') : 'no get calls');

/** The code lines an LRU solution uses for each step, and the order it does them in. */
type LruLines = { init: string; miss: string; unlink: string; front: string; setVal: string; move: string; pick: string; evict: string; add: string; addAgain: string; done: string; moveFirst: boolean; addFirst: boolean };
export const lruWith = (L: LruLines) => ({ cap, ops }: Args) => {
  const r = new Rec();
  const list: number[] = []; // keys, most recent first
  const mp = new Map<number, number>();
  const got: number[] = [];
  const view = (tones: Record<number, Tones[string]> = {}, note = ''): View[] => {
    const vals: Val[] = ['head', ...list, 'tail'];
    const t: Tones = { 0: 'dim', [vals.length - 1]: 'dim' };
    list.forEach((k, i) => tones[k] && (t[i + 1] = tones[k]));
    return [
      { k: 'list', label: `recency list (most recent first)${note}`, vals, next: vals.map((_, i) => (i + 1 < vals.length ? i + 1 : null)), prev: vals.map((_, i) => (i > 0 ? i - 1 : null)), ptr: {}, tones: t },
      { k: 'map', label: 'mp (key → value)', entries: [...mp].sort(([a], [b]) => a - b), empty: 'empty' },
      out('get results', got),
    ];
  };
  const front = (k: number) => {
    list.splice(list.indexOf(k), 1);
    list.unshift(k);
  };
  r.add(L.init, `Capacity ${cap}. head and tail are dummies, so every real node always has two neighbours.`, view());
  for (const o of parseOps(ops)) {
    const has = mp.has(o.key);
    if (o.get) {
      if (!has) {
        got.push(-1);
        r.add(L.miss, `${name(o)}: ${o.key} is not in the cache: -1.`, view());
        continue;
      }
      list.splice(list.indexOf(o.key), 1);
      r.add(L.unlink, `${name(o)}: found. Unlink ${o.key}; reading it counts as a use.`, view({}, `, ${o.key} unlinked`));
      list.unshift(o.key);
      got.push(mp.get(o.key)!);
      r.add(L.front, `Put ${o.key} right after head: it is now the most recent. Return ${mp.get(o.key)}.`, view({ [o.key]: 'done' }));
      continue;
    }
    if (has) {
      const steps = [
        () => {
          mp.set(o.key, o.val);
          r.add(L.setVal, `${L.moveFirst ? 'Then update' : `${name(o)}: ${o.key} is already cached. Update`} its value to ${o.val}.`, view({ [o.key]: 'change' }));
        },
        () => {
          front(o.key);
          r.add(L.move, `${L.moveFirst ? `${name(o)}: ${o.key} is already cached. ` : ''}Move ${o.key} to the front: it was just used.`, view({ [o.key]: 'done' }));
        },
      ];
      (L.moveFirst ? steps.reverse() : steps).forEach((f) => f());
      continue;
    }
    const add = (again: boolean) => {
      list.unshift(o.key);
      mp.set(o.key, o.val);
      r.add(again ? L.addAgain : L.add, `${name(o)}: add ${o.key} at the front and to the map.`, view({ [o.key]: 'change' }));
    };
    if (mp.size < cap) {
      add(false);
      continue;
    }
    if (L.addFirst) add(true);
    const lruKey = list.at(-1)!;
    r.add(L.pick, `${L.addFirst ? 'That is one key too many.' : `${name(o)}: ${o.key} is new and the cache is full.`} The node before tail is ${lruKey}, the least recently used.`, view({ [lruKey]: 'compare' }));
    list.pop();
    mp.delete(lruKey);
    r.add(L.evict, `Evict ${lruKey} from the list and the map.`, view());
    if (!L.addFirst) add(true);
  }
  r.add(L.done, `The get calls returned: ${results(got)}.`, view(), { ans: results(got) });
  return r.frames;
};
const lru = lruWith({ init: 'LRUCache(int capacity) : cap(capacity)', miss: 'if (!mp.count(key)) return -1;', unlink: 'remove(node);', front: 'addFront(node);', setVal: 'node->val = value;', move: 'addFront(node);@2', pick: 'Node* lru = tail->prev;', evict: 'mp.erase(lru->key);', add: 'addFront(node);@3', addAgain: 'addFront(node);@3', done: 'class LRUCache', moveFirst: false, addFirst: false });

const lfu = ({ cap, ops }: Args) => {
  const r = new Rec();
  const lists = new Map<number, number[]>(); // count -> keys, most recent first
  const val = new Map<number, number>();
  const freq = new Map<number, number>();
  const got: number[] = [];
  let minFreq = 0;
  const view = (hot?: number, t: Tones[string] = 'active'): View[] => [
    ...[...lists.keys()]
      .sort((a, b) => a - b)
      .map(
        (f): View => ({
          k: 'list',
          label: `freqList[${f}]: used ${f} time${f === 1 ? '' : 's'}${f === minFreq ? ' (minFreq)' : ''}`,
          vals: lists.get(f)!,
          next: lists.get(f)!.map((_, i, a) => (i + 1 < a.length ? i + 1 : null)),
          ptr: {},
          tones: Object.fromEntries(lists.get(f)!.flatMap((k, i) => (k === hot ? [[i, t]] : []))),
        }),
      ),
    ...(lists.size ? [] : [out('freqList', [])]),
    { k: 'map', label: 'keyNode (key → value)', entries: [...val].sort(([a], [b]) => a - b), hot, empty: 'empty' },
    out('get results', got),
  ];
  const touch = (key: number) => {
    const f = freq.get(key)!;
    const from = lists.get(f)!;
    from.splice(from.indexOf(key), 1);
    lists.set(f + 1, [key, ...(lists.get(f + 1) ?? [])]);
    freq.set(key, f + 1);
    let more = '';
    if (!from.length) {
      lists.delete(f);
      if (minFreq === f) {
        minFreq = f + 1;
        more = ` freqList[${f}] is now empty and was the lowest count, so minFreq = ${minFreq}.`;
      } else more = ` freqList[${f}] is now empty, so it is erased.`;
    }
    r.add(more.includes('minFreq =') ? 'if (minFreq == f) minFreq = f + 1;' : 'to.splice(to.begin(), from, it);', `${key} has now been used ${f + 1} times: move it to the front of freqList[${f + 1}].${more}`, view(key, 'change'), { minFreq });
  };
  r.add('LFUCache(int capacity) : cap(capacity) {}', `Capacity ${cap}. Keys are grouped by how often they were used; each group is kept in recency order.`, view(), { minFreq });
  for (const o of parseOps(ops)) {
    if (o.get) {
      if (!val.has(o.key)) {
        got.push(-1);
        r.add('if (!keyNode.count(key)) return -1;', `${name(o)}: ${o.key} is not in the cache: -1.`, view(), { minFreq });
        continue;
      }
      touch(o.key);
      got.push(val.get(o.key)!);
      r.add('return keyNode[key]->val;', `${name(o)} returns ${val.get(o.key)}.`, view(o.key, 'done'), { minFreq });
      continue;
    }
    if (cap === 0) {
      r.add('if (cap == 0) return;', `${name(o)}: a cache with capacity 0 holds nothing.`, view(), { minFreq });
      continue;
    }
    if (val.has(o.key)) {
      val.set(o.key, o.val);
      r.add('keyNode[key]->val = value;', `${name(o)}: ${o.key} is already cached. Update its value to ${o.val}; this counts as a use.`, view(o.key, 'change'), { minFreq });
      touch(o.key);
      continue;
    }
    if (val.size === cap) {
      const lowest = lists.get(minFreq)!;
      const victim = lowest.at(-1)!;
      r.add('keyNode.erase(lowest.back().key);', `${name(o)}: ${o.key} is new and the cache is full. The fewest uses is ${minFreq}; the least recent key with that count is ${victim}. Evict it.`, view(victim, 'compare'), { minFreq });
      lowest.pop();
      val.delete(victim);
      freq.delete(victim);
      if (!lowest.length) lists.delete(minFreq);
    }
    lists.set(1, [o.key, ...(lists.get(1) ?? [])]);
    val.set(o.key, o.val);
    freq.set(o.key, 1);
    minFreq = 1;
    r.add('minFreq = 1;', `${name(o)}: ${o.key} starts with 1 use, at the front of freqList[1]. Nothing can have fewer uses, so minFreq = 1.`, view(o.key, 'change'), { minFreq });
  }
  r.add('class LFUCache', `The get calls returned: ${results(got)}.`, view(), { minFreq, ans: results(got) });
  return r.frames;
};

const DEMO = 'put 1 1, put 2 2, get 1, put 3 3, get 2, put 4 4, get 1, get 3, get 4';
const LFU_DEMO = 'put 1 1, put 2 2, get 1, put 3 3, get 2, get 3, put 4 4, get 1, get 3, get 4';

export default [
  {
    id: 'word-break',
    title: 'Word break',
    group: G,
    blurb: 'Which prefixes split into words',
    file: F + '03-word_break.cpp',
    fns: ['bool wordBreak'],
    build: wordBreak,
    check: ({ dict }) => (words(dict).length <= 6 && words(dict).every((w) => w.length <= 6) ? null : 'Words: use at most 6 words of at most 6 letters.'),
    inputs: [
      { key: 's', label: 's', kind: 'text', value: 'leetcode', max: 14, pattern: /^[a-z]+$/, hint: 'use lowercase letters only' },
      { key: 'dict', label: 'wordDict (separated by spaces)', kind: 'text', value: 'leet code', max: 41, pattern: /^[a-z ]+$/, hint: 'use lowercase words separated by spaces' },
    ],
    examples: ex(['s', 'dict'], ['A word reused', 'applepenapple', 'apple pen'], ['No split', 'catsandog', 'cats dog sand and cat'], ['Short words', 'aaaaab', 'a aa aaa'], ['Two ways', 'catsdog', 'cat cats dog sdog']),
  },
  { id: 'lru-cache', title: 'LRU cache', group: G, blurb: 'A hash map plus a recency list', file: F + '04-lru_cache.cpp', fns: ['class LRUCache'], build: lru, check: opsCheck, inputs: [{ key: 'cap', label: 'Capacity', kind: 'int', value: '2', min: 1, max: 4 }, opsInput(DEMO)], examples: ex(['cap', 'ops'], ['Updating a key', '2', 'put 1 1, put 2 2, put 1 10, put 3 3, get 1, get 2'], ['Capacity 1', '1', 'put 5 50, put 5 55, get 5, put 6 60, get 5, get 6'], ['A read saves a key', '3', 'put 1 1, put 2 2, put 3 3, get 1, put 4 4, get 2, get 1']) },
  { id: 'lfu-cache', title: 'LFU cache', group: G, blurb: 'One recency list per use count', file: F + '05-lfu_cache.cpp', fns: ['class LFUCache'], build: lfu, check: opsCheck, inputs: [{ key: 'cap', label: 'Capacity', kind: 'int', value: '2', min: 0, max: 4 }, opsInput(LFU_DEMO)], examples: ex(['cap', 'ops'], ['Ties go by recency', '2', 'put 1 1, put 2 2, put 3 3, get 1, get 2, get 3'], ['Capacity 0', '0', 'put 1 1, get 1'], ['A popular key stays', '2', 'put 1 1, get 1, get 1, put 2 2, put 3 3, get 1, get 2, get 3']) },
] satisfies Viz[];
