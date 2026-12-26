import { type Args, cells, Rec, type Tones, type Val, type View, type Viz } from './core.ts';

const G = 'Module 15-Graphs/';
type Edge = { a: number; b: number; w?: number };

const NODES = [[0.08, 0.5], [0.32, 0.14], [0.32, 0.86], [0.62, 0.14], [0.62, 0.86], [0.92, 0.5]].map(([x, y], id) => ({ id, x, y }));
const LINKS: Edge[] = [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3 }, { a: 1, b: 4 }, { a: 2, b: 4 }, { a: 3, b: 5 }, { a: 4, b: 5 }];
const ROADS: Edge[] = [{ a: 0, b: 1, w: 4 }, { a: 0, b: 2, w: 1 }, { a: 1, b: 2, w: 2 }, { a: 1, b: 3, w: 5 }, { a: 2, b: 4, w: 8 }, { a: 1, b: 4, w: 3 }, { a: 3, b: 5, w: 3 }, { a: 4, b: 5, w: 2 }];
const TASKS: Edge[] = [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 4 }, { a: 1, b: 4 }, { a: 3, b: 5 }, { a: 4, b: 5 }];

const adjOf = (edges: Edge[], directed = false) => {
  const adj: { v: number; w: number }[][] = NODES.map(() => []);
  for (const { a, b, w = 1 } of edges) {
    adj[a].push({ v: b, w });
    if (!directed) adj[b].push({ v: a, w });
  }
  return adj;
};
const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const out = (label: string, v: Val[]): View => ({ k: 'array', label, cells: cells(v), index: false, empty: 'empty' });

const bfs = () => {
  const r = new Rec();
  const adj = adjOf(LINKS);
  const q = [0];
  const seen = new Set([0]);
  const done: Tones = {};
  const tree: Tones = {};
  const res: number[] = [];
  const view = (extra: Tones = {}, e: Tones = {}): View[] => [
    { k: 'graph', nodes: NODES, edges: LINKS, tones: { ...Object.fromEntries([...seen].map((s) => [s, 'mark'])), ...done, ...extra }, edgeTones: { ...tree, ...e } },
    { k: 'queue', label: 'q', items: [...q], ends: ['front', 'back'] },
    out('result', res),
  ];
  r.add('visited[0] = true', 'Start at vertex 0. Mark it as soon as it enters the queue.', view());
  while (q.length) {
    const u = q.shift()!;
    res.push(u);
    r.add('result.push_back(u)', `Take ${u} from the front of the queue and record it.`, view({ [u]: 'active' }));
    for (const { v } of adj[u]) {
      const fresh = !seen.has(v);
      r.add('if (!visited[v])', `Neighbour ${v}: ${fresh ? 'not seen before.' : 'already visited, skip it.'}`, view({ [u]: 'active', [v]: 'compare' }, { [key(u, v)]: 'active' }));
      if (fresh) {
        seen.add(v);
        q.push(v);
        tree[key(u, v)] = 'done';
        r.add('q.push(v)', `Mark ${v} and add it to the back of the queue.`, view({ [u]: 'active', [v]: 'change' }));
      }
    }
    done[u] = 'done';
  }
  r.add('return result', `Vertices came out in order of distance from 0: ${res.join(', ')}.`, view());
  return r.frames;
};

const dfs = () => {
  const r = new Rec();
  const adj = adjOf(LINKS);
  const seen = new Set<number>();
  const stack: number[] = [];
  const done: Tones = {};
  const tree: Tones = {};
  const res: number[] = [];
  const view = (extra: Tones = {}, e: Tones = {}): View[] => [
    { k: 'graph', nodes: NODES, edges: LINKS, tones: { ...Object.fromEntries(stack.map((s) => [s, 'mark'])), ...done, ...extra }, edgeTones: { ...tree, ...e } },
    { k: 'stack', label: 'call stack', items: stack.map((s) => `dfs(${s})`) },
    out('result', res),
  ];
  const go = (u: number) => {
    seen.add(u);
    stack.push(u);
    res.push(u);
    r.add('result.push_back(u)', `Visit ${u}: mark it and record it at once.`, view({ [u]: 'active' }));
    for (const { v } of adj[u]) {
      const fresh = !seen.has(v);
      r.add('if (!visited[v]) dfs', `From ${u}, look at ${v}: ${fresh ? 'unvisited, so dive in now.' : 'already visited, skip it.'}`, view({ [u]: 'active', [v]: 'compare' }, { [key(u, v)]: 'active' }));
      if (fresh) {
        tree[key(u, v)] = 'done';
        go(v);
      }
    }
    stack.pop();
    done[u] = 'done';
    r.add('for (int v : adj[u])', `${u} has no unvisited neighbours left. Go back${stack.length ? ` to ${stack.at(-1)}` : ' to the caller'}.`, view({ [u]: 'done' }));
  };
  go(0);
  r.add('void dfs', `Every vertex was reached: ${res.join(', ')}.`, view());
  return r.frames;
};

const dijkstra = ({ src }: Args) => {
  const r = new Rec();
  const adj = adjOf(ROADS);
  const dist = NODES.map(() => Infinity);
  dist[src] = 0;
  let pq: [number, number][] = [[0, src]];
  const done: Tones = {};
  const show = (d: number) => (d === Infinity ? '∞' : d);
  const view = (extra: Tones = {}, e: Tones = {}): View[] => [
    { k: 'graph', nodes: NODES, edges: ROADS, tones: { ...done, ...extra }, edgeTones: e, badges: Object.fromEntries(dist.map((d, i) => [i, show(d)])) },
    { k: 'queue', label: 'pq (distance, vertex), smallest first', items: pq.map(([d, v]) => `${d}, ${v}`), ends: ['top', ''] },
  ];
  r.add('dist[src] = 0', `Only the source, ${src}, has a known distance. The small number at each vertex is dist.`, view({ [src]: 'active' }));
  while (pq.length) {
    const [d, u] = pq.shift()!;
    if (d > dist[u]) {
      r.add('if (d > dist[ver]) continue', `(${d}, ${u}) is stale: ${u} was already reached at distance ${dist[u]}. Skip it.`, view({ [u]: 'compare' }), { d, ver: u });
      continue;
    }
    done[u] = 'done';
    r.add('int ver = pq.top().second', `${u} is the closest unsettled vertex, at distance ${d}. No other route can beat that, so it is final.`, view({ [u]: 'active' }), { d, ver: u });
    for (const { v, w } of adj[u]) {
      const better = d + w < dist[v];
      r.add('if (d + wt < dist[nbr])', `To ${v} through ${u}: ${d} + ${w} = ${d + w}. ${better ? `Better than ${show(dist[v])}.` : `Not better than ${show(dist[v])}.`}`, view({ [u]: 'active', [v]: 'compare' }, { [key(u, v)]: 'active' }), { d, ver: u, nbr: v, wt: w });
      if (better) {
        dist[v] = d + w;
        pq = [...pq, [d + w, v] as [number, number]].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        r.add('dist[nbr] = d + wt', `Update dist[${v}] to ${d + w} and push the new pair.`, view({ [u]: 'active', [v]: 'change' }, { [key(u, v)]: 'change' }), { d, ver: u, nbr: v, wt: w });
      }
    }
  }
  r.add('return dist', `Shortest distances from ${src}: ${dist.map(show).join(', ')}.`, view());
  return r.frames;
};

const kahn = () => {
  const r = new Rec();
  const adj = adjOf(TASKS, true);
  const deg = NODES.map(() => 0);
  TASKS.forEach((e) => deg[e.b]++);
  const q: number[] = [];
  const order: number[] = [];
  const done: Tones = {};
  const gone: Tones = {};
  const view = (extra: Tones = {}, e: Tones = {}): View[] => [
    { k: 'graph', nodes: NODES, edges: TASKS, directed: true, tones: { ...Object.fromEntries(q.map((x) => [x, 'mark'])), ...done, ...extra }, edgeTones: { ...gone, ...e }, badges: Object.fromEntries(deg.map((d, i) => [i, d])) },
    { k: 'queue', label: 'q', items: [...q], ends: ['front', 'back'] },
    out('order', order),
  ];
  r.add('for (int v : adj[u]) indeg[v]++', 'Count the edges coming into each vertex. The small number at each vertex is its in-degree.', view());
  deg.forEach((d, v) => {
    if (d) return;
    q.push(v);
    r.add('if (indeg[ver] == 0) q.push(ver)', `Nothing has to come before ${v}, so it is ready.`, view({ [v]: 'change' }));
  });
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    done[u] = 'done';
    r.add('order.push_back(ver)', `Take ${u} and place it next in the order.`, view({ [u]: 'active' }));
    for (const { v } of adj[u]) {
      deg[v]--;
      gone[key(u, v)] = 'dim';
      if (!deg[v]) q.push(v);
      r.add('if (--indeg[nbr] == 0) q.push(nbr)', `Remove the edge ${u} → ${v}. ${v} still waits for ${deg[v]}${deg[v] ? '.' : ', so it is ready: queue it.'}`, view({ [u]: 'active', [v]: deg[v] ? 'compare' : 'change' }, { [key(u, v)]: 'active' }));
    }
  }
  r.add('return order', `All ${order.length} vertices were placed, so there is no cycle. Order: ${order.join(', ')}.`, view());
  return r.frames;
};

const oranges = () => {
  const r = new Rec();
  const g = [[2, 1, 1, 0], [1, 1, 0, 1], [0, 1, 1, 1]];
  const q: [number, number][] = [];
  let fresh = 0;
  let minutes = 0;
  const base = (): Tones => Object.fromEntries(g.flatMap((row, i) => row.map((v, j) => [`${i},${j}`, v === 2 ? 'done' : v === 0 ? 'dim' : undefined] as const)).filter((e) => e[1])) as Tones;
  const view = (extra: Tones = {}): View[] => [{ k: 'grid', label: '0 empty, 1 fresh, 2 rotten', rows: g.map((x) => [...x]), tones: { ...base(), ...extra } }, { k: 'queue', label: 'que (row, col)', items: q.map(([a, b]) => `${a}, ${b}`), ends: ['front', 'back'] }];
  g.forEach((row, i) => row.forEach((v, j) => (v === 2 ? q.push([i, j]) : v === 1 && fresh++)));
  r.add('queue<pair<int, int>> que', `Queue every rotten orange and count the fresh ones: ${fresh}.`, view(), { fresh, minutes });
  while (q.length) {
    const size = q.length;
    let spread = false;
    r.add('int levelSize = que.size()', `${size} orange${size > 1 ? 's' : ''} can spread rot during this minute.`, view(Object.fromEntries(q.map(([a, b]) => [`${a},${b}`, 'mark']))), { fresh, minutes, levelSize: size });
    for (let i = 0; i < size; i++) {
      const [a, b] = q.shift()!;
      const hit: Tones = {};
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (g[x]?.[y] !== 1) continue;
        g[x][y] = 2;
        fresh--;
        spread = true;
        q.push([x, y]);
        hit[`${x},${y}`] = 'change';
      }
      const k = Object.keys(hit).length;
      r.add('que.pop()', k ? `(${a}, ${b}) rots ${k} fresh neighbour${k > 1 ? 's' : ''}.` : `(${a}, ${b}) has no fresh neighbour.`, view({ ...hit, [`${a},${b}`]: 'active' }), { fresh, minutes, levelSize: size });
    }
    if (spread) minutes++;
    r.add('if (spread) minutes++', spread ? `Something rotted, so the minute counts: ${minutes}.` : 'Nothing rotted in this round, so the minute does not count.', view(), { fresh, minutes });
  }
  r.add('return fresh == 0', fresh ? `${fresh} fresh oranges were never reached: -1.` : `No fresh orange is left. Answer: ${minutes} minutes.`, view(), { fresh, minutes });
  return r.frames;
};

const floyd = () => {
  const r = new Rec();
  const n = 4;
  const I = Infinity;
  const d = [[0, 3, I, 7], [8, 0, 2, I], [5, I, 0, 1], [2, I, I, 0]];
  const head = Array.from({ length: n }, (_, i) => i);
  const view = (tones: Tones = {}): View[] => [{ k: 'grid', label: 'dist[i][j]', rows: d.map((x) => x.map((v) => (v === I ? '∞' : v))), tones, rowHead: head, colHead: head }];
  const show = (v: number) => (v === I ? '∞' : v);
  r.add('int n = dist.size()', 'dist[i][j] starts as the direct edge from i to j. ∞ means there is none.', view());
  for (let k = 0; k < n; k++) {
    const cross = Object.fromEntries(head.flatMap((x) => [[`${k},${x}`, 'mark'], [`${x},${k}`, 'mark']])) as Tones;
    r.add('for (int k = 0; k < n; ++k)', `Now allow paths to pass through vertex ${k}. Row ${k} and column ${k} hold the pieces.`, view(cross), { k });
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        if (i === j || i === k || j === k || d[i][k] === I || d[k][j] === I) continue;
        const via = d[i][k] + d[k][j];
        const old = d[i][j];
        if (via < old) d[i][j] = via;
        r.add('dist[i][j] = min(', `${i} → ${k} → ${j} costs ${d[i][k]} + ${d[k][j]} = ${via}. ${via < old ? `Better than ${show(old)}.` : `Not better than ${show(old)}.`}`, view({ ...cross, [`${i},${k}`]: 'compare', [`${k},${j}`]: 'compare', [`${i},${j}`]: via < old ? 'change' : 'active' }), { k, i, j });
      }
  }
  r.add('for (int k = 0; k < n; ++k)', 'Every vertex has been tried as a stop. The table now holds all shortest distances.', view(Object.fromEntries(head.flatMap((i) => head.map((j) => [`${i},${j}`, 'done']))) as Tones));
  return r.frames;
};

const TOWNS = [[0.06, 0.1], [0.42, 0.45], [0.94, 0.1], [0.06, 0.92], [0.6, 0.92]].map(([x, y], id) => ({ id, x, y }));
const PRIM: Edge[] = [{ a: 0, b: 1, w: 2 }, { a: 0, b: 3, w: 6 }, { a: 1, b: 2, w: 3 }, { a: 1, b: 3, w: 8 }, { a: 1, b: 4, w: 5 }, { a: 2, b: 4, w: 7 }, { a: 3, b: 4, w: 9 }];
const KRUSKAL: Edge[] = [...PRIM, { a: 0, b: 2, w: 4 }];

const prim = () => {
  const r = new Rec();
  const adj = adjOf(PRIM);
  const vis: Tones = {};
  const tree: Tones = {};
  let sum = 0;
  // from: the tree end of the edge, only needed to draw it
  let pq = [{ wt: 0, ver: 0, from: 0 }];
  const view = (extra: Tones = {}, e: Tones = {}): View[] => [
    { k: 'graph', nodes: TOWNS, edges: PRIM, tones: { ...vis, ...extra }, edgeTones: { ...tree, ...e } },
    { k: 'queue', label: 'pq (weight, vertex), cheapest first', items: pq.map((x) => `${x.wt}, ${x.ver}`), ends: ['top', ''] },
  ];
  r.add('pq.push({0, 0})', 'Start the tree at vertex 0 with a pretend edge of weight 0.', view({ 0: 'mark' }), { sum });
  while (pq.length) {
    const { wt, ver, from } = pq.shift()!;
    if (vis[ver]) {
      r.add('if (vis[ver]) continue', `(${wt}, ${ver}) is stale: ${ver} is already in the tree, so edge ${from}-${ver} would close a cycle. Skip it.`, view({ [ver]: 'compare' }, { [key(from, ver)]: 'dim' }), { wt, ver, sum });
      tree[key(from, ver)] = 'dim';
      continue;
    }
    vis[ver] = 'done';
    sum += wt;
    if (ver !== from) tree[key(from, ver)] = 'done';
    r.add('sum += wt', ver === from ? 'Vertex 0 joins the tree at no cost.' : `Edge ${from}-${ver} is the cheapest one leaving the tree. Take it: the sum grows by ${wt} to ${sum}.`, view({ [ver]: 'active' }), { wt, ver, sum });
    for (const { v, w } of adj[ver]) {
      if (vis[v]) continue;
      pq = [...pq, { wt: w, ver: v, from: ver }].sort((x, y) => x.wt - y.wt || x.ver - y.ver);
      r.add('if (!vis[nbr]) pq.push({w, nbr})', `${v} is still outside. Edge ${ver}-${v} of weight ${w} becomes a candidate.`, view({ [ver]: 'active', [v]: 'change' }, { [key(ver, v)]: 'active' }), { ver, nbr: v, w, sum });
    }
  }
  r.add('return sum', `Every vertex is connected by ${TOWNS.length - 1} edges with a total weight of ${sum}.`, view(), { sum });
  return r.frames;
};

const kruskal = () => {
  const r = new Rec();
  const V = TOWNS.length;
  const sorted = [...KRUSKAL].sort((x, y) => x.w! - y.w! || x.a - y.a || x.b - y.b);
  const parent = TOWNS.map((t) => t.id);
  const size = parent.map(() => 1);
  const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
  const tones: Tones = {};
  const col: Tones = {};
  let sum = 0;
  let taken = 0;
  const paint = (j: number, tone: Tones[string]) => Object.fromEntries([0, 1, 2].map((i) => [`${i},${j}`, tone])) as Tones;
  const view = (extra: Tones = {}, e: Tones = {}, c: Tones = {}): View[] => [
    { k: 'graph', nodes: TOWNS, edges: KRUSKAL, tones: extra, edgeTones: { ...tones, ...e } },
    { k: 'grid', label: 'sorted edges', rows: [sorted.map((x) => x.w!), sorted.map((x) => x.a), sorted.map((x) => x.b)], rowHead: ['wt', 'u', 'v'], tones: { ...col, ...c } },
    { k: 'map', label: 'sets (root → members)', entries: parent.filter((p, i) => p === i).map((p) => [p, parent.map((_, i) => i).filter((i) => find(i) === p).join(' ')]) },
  ];
  r.add('sort(sorted.begin(), sorted.end())', 'Sort the edges by weight. Every vertex starts in a set of its own.', view(), { sum, taken });
  for (const [j, { a: u, b: v, w }] of sorted.entries()) {
    let rx = find(u);
    let ry = find(v);
    const id = key(u, v);
    const vars = () => ({ wt: w!, u, v, sum, taken });
    if (rx === ry) {
      r.add('if (!dsu.unionSet(u, v)) continue', `${u} and ${v} are both in the set of ${rx}, so edge ${u}-${v} would close a cycle. Skip it.`, view({ [u]: 'compare', [v]: 'compare' }, { [id]: 'compare' }, paint(j, 'compare')), vars());
      tones[id] = 'dim';
      Object.assign(col, paint(j, 'dim'));
      continue;
    }
    r.add('if (!dsu.unionSet(u, v)) continue', `The cheapest edge left is ${u}-${v}, weight ${w}. ${u} is in the set of ${rx} and ${v} in the set of ${ry}, so it joins two sets.`, view({ [u]: 'active', [v]: 'active' }, { [id]: 'active' }, paint(j, 'active')), vars());
    if (size[rx] < size[ry]) [rx, ry] = [ry, rx];
    parent[ry] = rx;
    size[rx] += size[ry];
    sum += w!;
    tones[id] = 'done';
    Object.assign(col, paint(j, 'done'));
    r.add('sum += wt', `Take it. The two sets become one and the sum is ${sum}.`, view({ [u]: 'done', [v]: 'done' }), vars());
    if (++taken === V - 1) {
      r.add('if (++taken == V - 1) break', `${taken} edges are enough to connect ${V} vertices. Stop here.`, view(), vars());
      break;
    }
  }
  r.add('return sum', `The minimum spanning tree weighs ${sum}.`, view(Object.fromEntries(TOWNS.map((t) => [t.id, 'done'])) as Tones), { sum, taken });
  return r.frames;
};

const dsu = ({ pairs }: Args) => {
  const r = new Rec();
  const N = 5;
  const ids = Array.from({ length: N }, (_, i) => i + 1);
  const parent = [0, ...ids];
  const rank = Array(N + 1).fill(0);
  // the forest: roots on top, each tree as wide as its leaves
  const forest = (tones: Tones): View => {
    const pos: Record<number, { x: number; y: number }> = {};
    let next = 0;
    const place = (x: number, depth: number): number => {
      const xs = ids.filter((c) => c !== x && parent[c] === x).map((c) => place(c, depth + 1));
      const at = xs.length ? (xs[0] + xs.at(-1)!) / 2 : next++;
      pos[x] = { x: at, y: depth };
      return at;
    };
    ids.filter((x) => parent[x] === x).forEach((x) => place(x, 0));
    return { k: 'graph', directed: true, nodes: ids.map((id) => ({ id, x: (pos[id].x + 0.5) / next, y: 0.05 + pos[id].y * 0.45 })), edges: ids.filter((x) => parent[x] !== x).map((x) => ({ a: x, b: parent[x] })), tones };
  };
  const view = (tones: Tones = {}, p: Tones = {}, k: Tones = {}): View[] => [
    forest(tones),
    { k: 'array', label: 'parent', cells: cells(parent.slice(1)), index: ids, tones: p },
    { k: 'array', label: 'rank', cells: cells(rank.slice(1)), index: ids, tones: k },
  ];
  const find = (x: number): number => {
    const path = [x];
    while (parent[path.at(-1)!] !== path.at(-1)) path.push(parent[path.at(-1)!]);
    const root = path.at(-1)!;
    path.slice(0, -1).forEach((y) => r.add('return parent[x] = find(parent[x])', `find(${x}): ${y} is not a root. Follow its arrow up to ${parent[y]}.`, view({ [y]: 'active', [parent[y]]: 'compare' }, { [y - 1]: 'active' }), { x: y }));
    r.add('if (parent[x] == x) return x', `${root} points to itself, so it is the root${x === root ? '' : ` of ${x}'s tree`}.`, view({ [root]: 'done' }, { [root - 1]: 'done' }), { x: root });
    // the recursion unwinds from the root down; only nodes below its children move
    for (const y of path.slice(0, -2).reverse()) {
      parent[y] = root;
      r.add('return parent[x] = find(parent[x])', `Path compression: ${y} now points straight at ${root}, so the next find is one step.`, view({ [y]: 'change', [root]: 'done' }, { [y - 1]: 'change' }), { x: y });
    }
    return root;
  };
  r.add('parent[i] = i', 'Every element starts as the root of its own tree. An arrow will point from an element to its parent.', view());
  for (let i = 0; i < pairs.length; i += 2) {
    const [x, y] = [pairs[i], pairs[i + 1]];
    r.add('void unionSet(int x, int y)', `Join the sets that hold ${x} and ${y}.`, view({ [x]: 'active', [y]: 'active' }), { x, y });
    const rx = find(x);
    const ry = find(y);
    if (rx === ry) {
      r.add('if (rx == ry) return', `Both have root ${rx}, so they are already in one set. Nothing changes.`, view({ [rx]: 'done' }), { x, y, rx, ry });
      continue;
    }
    const [a, b] = [rank[rx], rank[ry]];
    const [top, low] = a < b ? [ry, rx] : [rx, ry];
    parent[low] = top;
    r.add(a < b ? 'parent[rx] = ry' : a > b ? 'parent[ry] = rx' : 'parent[ry] = rx@2', a === b ? `Both ranks are ${a}, so either can go on top. Hang ${low} under ${top}.` : `Rank ${Math.min(a, b)} is below rank ${Math.max(a, b)}. Hang ${low} under ${top}, and the tree gets no taller.`, view({ [low]: 'change', [top]: 'active' }, { [low - 1]: 'change' }, { [low - 1]: 'compare', [top - 1]: 'compare' }), { x, y, rx, ry });
    if (a === b) {
      rank[rx]++;
      r.add('rank[rx]++', `Two trees of equal rank joined, so the rank of ${rx} goes up to ${rank[rx]}.`, view({ [rx]: 'active' }, {}, { [rx - 1]: 'change' }), { x, y, rx, ry });
    }
  }
  const roots = ids.filter((x) => parent[x] === x);
  r.add('class MyDSU', `Done. ${roots.length} set${roots.length > 1 ? 's' : ''} left, named by ${roots.length > 1 ? 'the roots' : 'the root'} ${roots.join(', ')}.`, view(Object.fromEntries(roots.map((x) => [x, 'done'])) as Tones), { sets: roots.length });
  return r.frames;
};

const queens = ({ n }: Args) => {
  const r = new Rec();
  const at: number[] = [];
  let found = 0;
  let skipped = 0;
  // the full search can take thousands of steps: past this many frames they are counted, not shown
  const add = (...a: Parameters<Rec['add']>) => (r.frames.length < 560 ? r.add(...a) : skipped++);
  const board = () => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (at[i] === j ? '♛' : '')));
  const base = () => Object.fromEntries(at.map((c, i) => [`${i},${c}`, 'mark'])) as Tones;
  const view = (extra: Tones = {}): View[] => [{ k: 'grid', rows: board(), tones: { ...base(), ...extra }, rowHead: [...Array(n).keys()], colHead: [...Array(n).keys()] }];
  add('void solve', `Place one queen per row on a ${n} × ${n} board so that none attack each other. Every arrangement is searched.`, view(), { row: 0, found });
  const go = (row: number) => {
    if (row === n) {
      found++;
      add('ans.push_back(convert(board))', `Every row has a queen: solution ${found}. Keep searching for more.`, view(Object.fromEntries(at.map((c, i) => [`${i},${c}`, 'done'])) as Tones), { row, found });
      return;
    }
    for (let col = 0; col < n; col++) {
      const foe = at.findIndex((c, i) => c === col || Math.abs(c - col) === row - i);
      if (foe >= 0) {
        add('if (isSafe(board, row, col, n))', `(${row}, ${col}) is attacked by the queen at (${foe}, ${at[foe]}).`, view({ [`${row},${col}`]: 'change', [`${foe},${at[foe]}`]: 'compare' }), { row, col, found });
        continue;
      }
      at.push(col);
      add("board[row][col] = 'Q'", `(${row}, ${col}) is safe. Place a queen and move to row ${row + 1}.`, view({ [`${row},${col}`]: 'active' }), { row, col, found });
      go(row + 1);
      at.pop();
      add("board[row][col] = '.'", `Back from row ${row + 1}. Take the queen at (${row}, ${col}) away and try further right.`, view({ [`${row},${col}`]: 'change' }), { row, col, found });
    }
  };
  go(0);
  r.add('void solve', `Every option is tried: ${found ? `${found} solution${found > 1 ? 's' : ''}` : 'no solution'} on a ${n} × ${n} board.${skipped ? ` (${skipped} more steps not shown)` : ''}`, view(), { found, ans: found });
  return r.frames;
};

const sieve = ({ n }: Args) => {
  const r = new Rec();
  const comp = Array(n).fill(false);
  const W = 10;
  const rows = Array.from({ length: Math.ceil(n / W) }, (_, i) => Array.from({ length: W }, (_, j) => (i * W + j < n ? i * W + j : '')));
  const at = (x: number) => `${Math.floor(x / W)},${x % W}`;
  const base = (): Tones => ({ [at(0)]: 'dim', ...(n > 1 ? { [at(1)]: 'dim' } : {}), ...Object.fromEntries(comp.map((c, i) => [at(i), c]).filter((e) => e[1]).map((e) => [e[0], 'dim'])) }) as Tones;
  const view = (extra: Tones = {}): View[] => [{ k: 'grid', rows, tones: { ...base(), ...extra } }];
  r.add('vector<bool> isComposite', `Every number below ${n} counts as prime until something crosses it out.`, view());
  let i = 2;
  for (; i * i < n; i++) {
    if (comp[i]) {
      r.add('if (!isComposite[i])', `${i} is crossed out already, and so are all its multiples.`, view({ [at(i)]: 'compare' }), { i });
      continue;
    }
    r.add('if (!isComposite[i])', `${i} was never crossed out, so it is prime. Start at ${i} × ${i} = ${i * i}, because smaller multiples have a smaller factor.`, view({ [at(i)]: 'active' }), { i });
    const hit: Tones = {};
    for (let j = i * i; j < n; j += i) {
      comp[j] = true;
      hit[at(j)] = 'change';
    }
    r.add('isComposite[j] = true', `Cross out ${i * i}, ${i * i + i}, ${i * i + 2 * i} and so on.`, view({ ...hit, [at(i)]: 'active' }), { i });
  }
  const primes = comp.map((c, x) => (!c && x > 1 ? x : 0)).filter(Boolean);
  r.add('return count', `${i} × ${i} is not below ${n}, so the crossing out is finished. ${primes.length} primes remain.`, view(Object.fromEntries(primes.map((p) => [at(p), 'done'])) as Tones), { count: primes.length });
  return r.frames;
};

export default [
  { id: 'bfs', title: 'Breadth-first search', group: 'Graphs', blurb: 'Spread out ring by ring', file: G + '01-Learning/02-bfs_traversal.cpp', fns: ['vector<int> bfsOfGraph'], build: bfs, inputs: [] },
  { id: 'dfs', title: 'Depth-first search', group: 'Graphs', blurb: 'Go deep, then back up', file: G + '01-Learning/03-dfs_traversal.cpp', fns: ['void dfs'], build: dfs, inputs: [] },
  { id: 'topological-sort', title: "Kahn's algorithm", group: 'Graphs', blurb: 'Order tasks by in-degree', file: G + '03-Topo Sort/02-kahns_algorithm.cpp', fns: ['vector<int> topoSort'], build: kahn, inputs: [] },
  { id: 'dijkstra', title: "Dijkstra's algorithm", group: 'Graphs', blurb: 'Always settle the closest vertex', file: G + '04-Shortest Path Algorithms/03-dijkstras_algorithm.cpp', fns: ['vector<int> dijkstra'], build: dijkstra, inputs: [{ key: 'src', label: 'Source vertex', kind: 'int', value: '0', min: 0, max: 5 }] },
  { id: 'floyd-warshall', title: 'Floyd-Warshall', group: 'Graphs', blurb: 'All pairs, one middle stop at a time', file: G + '04-Shortest Path Algorithms/11-floyd_warshall_algorithm.cpp', fns: ['void floydWarshall'], build: floyd, inputs: [] },
  { id: 'prim', title: "Prim's algorithm", group: 'Graphs', blurb: 'Grow one tree by its cheapest edge', file: G + '05-MST & Disjoint Sets/01-mst_prims_algorithm.cpp', fns: ['int primMST'], build: prim, inputs: [] },
  { id: 'kruskal', title: "Kruskal's algorithm", group: 'Graphs', blurb: 'Cheapest edges first, no cycles', file: G + '05-MST & Disjoint Sets/04-kruskals_algorithm.cpp', fns: ['int kruskalsMST'], build: kruskal, inputs: [] },
  { id: 'disjoint-set', title: 'Disjoint set union', group: 'Graphs', blurb: 'Union by rank, with path compression', file: G + '05-MST & Disjoint Sets/02-disjoint_set_union_by_rank.cpp', fns: ['class MyDSU'], check: ({ pairs }) => (pairs.length % 2 ? 'Unions: enter an even number of values, two for each union.' : null), build: dsu, inputs: [{ key: 'pairs', label: 'Unions, two values each', kind: 'ints', value: '1, 2, 3, 4, 4, 5, 2, 5, 1, 4', min: 2, max: 16, range: [1, 5] }] },
  { id: 'rotting-oranges', title: 'Rotting oranges', group: 'Grids', blurb: 'BFS from many starts at once', file: G + '02-BFS & DFS Traversals/03-rotting_oranges.cpp', fns: ['int orangesRotting'], build: oranges, inputs: [] },
  { id: 'n-queens', title: 'N-Queens', group: 'Grids', blurb: 'Place, recurse, take back', file: 'Module 07-Recursion/03-Try All Combos/03-n_queens.cpp', fns: ['void solve'], build: queens, inputs: [{ key: 'n', label: 'Board size', kind: 'int', value: '4', min: 1, max: 6 }], examples: [{ label: 'One square', set: { n: '1' } }, { label: 'No solution', set: { n: '3' } }, { label: 'Five', set: { n: '5' } }] },
  { id: 'sieve', title: 'Sieve of Eratosthenes', group: 'Bits and numbers', blurb: 'Cross out multiples', file: 'Module 08-Bit Manipulation/03-Advanced Math/03-sieve_of_eratosthenes.cpp', fns: ['int countPrimes'], build: sieve, inputs: [{ key: 'n', label: 'Limit', kind: 'int', value: '50', min: 3, max: 100 }], examples: [['Smallest limit', '3'], ['Limit is not counted', '11'], ['Square of a prime', '25'], ['One past the square', '26'], ['Up to 100', '100']].map(([label, n]) => ({ label, set: { n } })) },
] satisfies Viz[];
