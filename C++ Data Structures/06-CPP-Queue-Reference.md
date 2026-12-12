# C++ `queue` / `priority_queue` — Practical Reference

> Both queue adaptors in one place: plain FIFO `queue` (BFS, level-order, simulation) and `priority_queue` (heaps: max/min, custom comparators, top-K, Dijkstra, merge-K).
> Header: `<queue>` for both (already pulled in by `<bits/stdc++.h>`). `deque` gets its own note: [07-CPP-Deque-Reference.md](07-CPP-Deque-Reference.md).

---

## Table of Contents

1. [Which One Do I Reach For?](#1-which-one-do-i-reach-for)
2. [`queue` — FIFO](#2-queue--fifo)
3. [`queue` Idioms](#3-queue-idioms)
4. [`priority_queue` — Heap](#4-priority_queue--heap)
5. [Min-Heap and Custom Comparators](#5-min-heap-and-custom-comparators)
6. [`priority_queue` Idioms](#6-priority_queue-idioms)
7. [Heap Algorithms on a `vector`](#7-heap-algorithms-on-a-vector)
8. [Complexity Summary](#8-complexity-summary)
9. [Pitfalls](#9-pitfalls)

---

## 1. Which One Do I Reach For?

| Need | Use |
| --- | --- |
| Process in arrival order (BFS, task simulation, streaming) | `queue<T>` |
| Always take the largest next | `priority_queue<T>` (max-heap) |
| Always take the smallest next | `priority_queue<T, vector<T>, greater<T>>` (min-heap) |
| Take from both ends / sliding-window max / 0-1 BFS | `deque<T>` — see [07](07-CPP-Deque-Reference.md) |
| Smallest/largest **and** erase arbitrary elements / iterate in order | `set` / `multiset` — see [03](03-CPP-Map-Reference.md) |
| Fixed-capacity ring buffer | hand-rolled circular queue over an array (Module 09) |

---

## 2. `queue` — FIFO

**First In, First Out.** Push at the back, pop from the front.

```text
push 1, push 2, push 3     front -> [1, 2, 3] <- back
pop  -> removes 1                   [2, 3]
front -> 2,  back -> 3
```

### Declaring

```cpp
queue<int> q;                         // backed by deque<int> (default)
queue<int, list<int>> ql;             // any container with front/back/push_back/pop_front
queue<pair<int,int>> qp;              // grid BFS: {row, col}
queue<TreeNode*> qt;                  // tree level-order

deque<int> d = {1, 2, 3};
queue<int> q2(d);                     // front() == 1

// queue<int> bad = {1, 2, 3};        // no initializer-list constructor
// queue<int, vector<int>> bad2;      // vector has no pop_front -> fails when you call pop()
```

### The whole interface

```cpp
q.push(x);         // add at back
q.emplace(a, b);   // construct in place at back
q.front();         // oldest element - UB if empty
q.back();          // newest element - UB if empty
q.pop();           // remove front - returns void, UB if empty
q.empty();
q.size();
q.swap(other);
```

No iteration, no indexing, no `clear()` (use `q = queue<int>();` or `while (!q.empty()) q.pop();`).

```cpp
int x = q.front();   // read-and-remove is always two steps
q.pop();
```

---

## 3. `queue` Idioms

### 3.1 BFS on a graph (shortest path in unweighted graph)

```cpp
vector<int> bfs(int src, vector<vector<int>>& adj) {
  int n = adj.size();
  vector<int> dist(n, -1);
  queue<int> q;
  dist[src] = 0;
  q.push(src);
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
      if (dist[v] == -1) {             // mark when PUSHING, not when popping
        dist[v] = dist[u] + 1;
        q.push(v);
      }
    }
  }
  return dist;
}
```

### 3.2 Level-order traversal (snapshot the size)

```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
  vector<vector<int>> res;
  if (!root) return res;
  queue<TreeNode*> q;
  q.push(root);
  while (!q.empty()) {
    int sz = q.size();                 // freeze the level size BEFORE the loop
    vector<int> level;
    for (int i = 0; i < sz; i++) {
      TreeNode* node = q.front(); q.pop();
      level.push_back(node->val);
      if (node->left)  q.push(node->left);
      if (node->right) q.push(node->right);
    }
    res.push_back(level);
  }
  return res;
}
```

Same "snapshot `q.size()`" trick gives you BFS layer-by-layer on graphs (rotting oranges, word ladder: answer = number of layers).

### 3.3 Grid BFS

```cpp
int dr[] = {-1, 1, 0, 0};
int dc[] = {0, 0, -1, 1};

queue<pair<int,int>> q;
q.push({sr, sc});
vis[sr][sc] = true;
while (!q.empty()) {
  auto [r, c] = q.front(); q.pop();
  for (int k = 0; k < 4; k++) {
    int nr = r + dr[k], nc = c + dc[k];
    if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
    if (vis[nr][nc] || grid[nr][nc] == '#') continue;
    vis[nr][nc] = true;
    q.push({nr, nc});
  }
}
```

Multi-source BFS: push **all** sources at the start with distance 0, then run the same loop.

### 3.4 Simulation / round-robin

```cpp
// Josephus-style: every k-th person is eliminated
queue<int> q;
for (int i = 1; i <= n; i++) q.push(i);
while (q.size() > 1) {
  for (int i = 1; i < k; i++) { q.push(q.front()); q.pop(); }   // rotate k-1 to the back
  q.pop();                                                      // eliminate k-th
}
int survivor = q.front();
```

### 3.5 Reverse a queue (with a stack)

```cpp
stack<int> st;
while (!q.empty()) { st.push(q.front()); q.pop(); }
while (!st.empty()) { q.push(st.top()); st.pop(); }
```

---

## 4. `priority_queue` — Heap

A binary heap stored in a `vector`. `top()` is always the **largest** element (by `operator<`) by default.

```cpp
priority_queue<int> pq;               // MAX-heap
pq.push(3); pq.push(10); pq.push(5);
pq.top();                             // 10
pq.pop();                             // removes 10
pq.top();                             // 5
```

### The whole interface

```cpp
pq.push(x);        // O(log n)
pq.emplace(a, b);  // O(log n), construct in place
pq.top();          // O(1), const reference - UB if empty
pq.pop();          // O(log n), returns void - UB if empty
pq.empty();
pq.size();
pq.swap(other);
```

No iteration, no `find`, no erase-by-value, no decrease-key, no `clear()`.

### Building from existing data — O(n), not O(n log n)

```cpp
vector<int> v = {3, 1, 4, 1, 5, 9};
priority_queue<int> pq(v.begin(), v.end());           // heapify in O(n)

priority_queue<int, vector<int>, greater<int>> mn(v.begin(), v.end());   // min-heap, also O(n)
```

Prefer this over pushing `n` elements one by one when you already have them all.

### Pairs sort lexicographically

```cpp
priority_queue<pair<int,int>> pq;     // max by .first, ties -> max by .second
pq.push({2, 7}); pq.push({5, 1}); pq.push({5, 3});
pq.top();                             // {5, 3}
```

So for "max frequency first" you push `{freq, value}` — no comparator needed.

---

## 5. Min-Heap and Custom Comparators

### 5.1 Min-heap

```cpp
priority_queue<int, vector<int>, greater<int>> pq;    // MIN-heap
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pqp;   // min by .first, then .second
```

The middle `vector<T>` argument is mandatory once you supply a comparator.

**Negation trick** (ints only): push `-x`, read `-pq.top()`. Works, but watch out for `INT_MIN` overflow and readability.

### 5.2 The comparator direction is inverted — read this once, carefully

The comparator answers **"does `a` go *below* `b`?"** — i.e. `cmp(a, b) == true` means `a` has *lower* priority. The element that is "greatest" under `cmp` ends up on top.

| Comparator | `sort` would give | `priority_queue` top |
| --- | --- | --- |
| `less<T>` (default), `a < b` | ascending | **largest** |
| `greater<T>`, `a > b` | descending | **smallest** |

So it's the *opposite* of what the same comparator does in `sort`. If your heap comes out backwards, flip the comparison.

### 5.3 Lambda comparator

```cpp
// Min-heap by .second
auto cmp = [](const pair<int,int>& a, const pair<int,int>& b) {
  return a.second > b.second;         // '>' -> smaller .second on top
};
priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);
```

Pass `cmp` to the constructor — before C++20 a lambda type isn't default-constructible, so `pq` without `(cmp)` won't compile there.

### 5.4 Struct comparator (works everywhere, can be a member type)

```cpp
struct Cmp {
  bool operator()(const pair<int,int>& a, const pair<int,int>& b) const {
    if (a.first != b.first) return a.first < b.first;     // larger .first on top
    return a.second > b.second;                           // tie: smaller .second on top
  }
};
priority_queue<pair<int,int>, vector<pair<int,int>>, Cmp> pq;
```

### 5.5 Custom struct with `operator<`

```cpp
struct Task {
  int priority, id;
  bool operator<(const Task& o) const { return priority < o.priority; }   // higher priority on top
};
priority_queue<Task> pq;
pq.push({3, 1});
```

---

## 6. `priority_queue` Idioms

### 6.1 K-th largest / top-K largest — min-heap of size K

```cpp
int findKthLargest(vector<int>& nums, int k) {
  priority_queue<int, vector<int>, greater<int>> pq;     // min-heap
  for (int x : nums) {
    pq.push(x);
    if ((int)pq.size() > k) pq.pop();                    // evict the smallest
  }
  return pq.top();                                        // smallest of the k largest
}
```

O(n log k) time, O(k) space. Mirror image: **top-K smallest → max-heap of size K**.

### 6.2 Top-K frequent elements

```cpp
vector<int> topKFrequent(vector<int>& nums, int k) {
  unordered_map<int,int> freq;
  for (int x : nums) freq[x]++;

  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;  // {freq, val}, min-heap
  for (auto& [val, f] : freq) {
    pq.push({f, val});
    if ((int)pq.size() > k) pq.pop();
  }
  vector<int> res;
  while (!pq.empty()) { res.push_back(pq.top().second); pq.pop(); }
  return res;
}
```

### 6.3 Merge K sorted lists / arrays

```cpp
// arrays version: heap holds {value, arrayIdx, elemIdx}
vector<int> mergeK(vector<vector<int>>& arrs) {
  using T = tuple<int,int,int>;
  priority_queue<T, vector<T>, greater<T>> pq;
  for (int i = 0; i < (int)arrs.size(); i++)
    if (!arrs[i].empty()) pq.push({arrs[i][0], i, 0});

  vector<int> res;
  while (!pq.empty()) {
    auto [val, i, j] = pq.top(); pq.pop();
    res.push_back(val);
    if (j + 1 < (int)arrs[i].size()) pq.push({arrs[i][j + 1], i, j + 1});
  }
  return res;
}
```

For linked lists, use a comparator on `ListNode*`: `[](ListNode* a, ListNode* b){ return a->val > b->val; }`.

### 6.4 Dijkstra (min-heap of `{dist, node}` with lazy deletion)

```cpp
vector<long long> dijkstra(int src, vector<vector<pair<int,int>>>& adj) {   // adj[u] = {v, w}
  int n = adj.size();
  vector<long long> dist(n, LLONG_MAX);
  priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
  dist[src] = 0;
  pq.push({0, src});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;                 // stale entry - skip (lazy deletion)
    for (auto [v, w] : adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push({dist[v], v});                 // push a new entry instead of decrease-key
      }
    }
  }
  return dist;
}
```

`greater<>` (no type) is the transparent version — saves retyping the pair type.

### 6.5 Running median — two heaps

```cpp
priority_queue<int> lo;                              // max-heap: smaller half
priority_queue<int, vector<int>, greater<int>> hi;   // min-heap: larger half

void addNum(int x) {
  lo.push(x);
  hi.push(lo.top()); lo.pop();                       // move largest of lo to hi
  if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }   // keep lo.size() >= hi.size()
}
double findMedian() {
  if (lo.size() > hi.size()) return lo.top();
  return (lo.top() + (double)hi.top()) / 2.0;
}
```

### 6.6 Greedy "always pick the best available"

```cpp
// Last stone weight: smash the two heaviest repeatedly
priority_queue<int> pq(stones.begin(), stones.end());
while (pq.size() > 1) {
  int a = pq.top(); pq.pop();
  int b = pq.top(); pq.pop();
  if (a != b) pq.push(a - b);
}
return pq.empty() ? 0 : pq.top();
```

Same shape for: minimum cost to connect ropes (min-heap, push `a + b`), task scheduler, meeting rooms II (min-heap of end times).

### 6.7 Draining a heap gives sorted order

```cpp
while (!pq.empty()) { cout << pq.top() << " "; pq.pop(); }   // descending for a max-heap
```

That's heap sort. Destructive — copy the heap first (`auto tmp = pq;`) if you still need it.

---

## 7. Heap Algorithms on a `vector`

When you need heap behaviour **and** access to the underlying array (iterate, inspect, clear), use the `<algorithm>` heap functions directly:

```cpp
vector<int> h = {3, 1, 4, 1, 5};
make_heap(h.begin(), h.end());              // O(n), h.front() is max

h.push_back(9);
push_heap(h.begin(), h.end());              // O(log n) - sift the new back element up

pop_heap(h.begin(), h.end());               // O(log n) - moves max to h.back()
int mx = h.back();
h.pop_back();

is_heap(h.begin(), h.end());                // check the heap property
sort_heap(h.begin(), h.end());              // O(n log n) - ascending; h is no longer a heap
```

All of them take an optional comparator; pass `greater<int>()` for a min-heap — and pass the **same** comparator to every call.

---

## 8. Complexity Summary

| Operation | `queue` | `priority_queue` |
| --- | --- | --- |
| `push` / `emplace` | O(1) | O(log n) |
| `pop` | O(1) | O(log n) |
| `front` / `back` / `top` | O(1) | O(1) |
| `empty` / `size` | O(1) | O(1) |
| Build from `n` elements | O(n) | O(n) via range constructor; O(n log n) via `n` pushes |
| Find / erase arbitrary element | not supported | not supported (use `set`/`multiset` or lazy deletion) |

BFS: O(V + E). Dijkstra with binary heap: O((V + E) log V). Top-K with size-K heap: O(n log k).

---

## 9. Pitfalls

1. **`front()` / `top()` / `pop()` on empty is undefined behaviour.** Check `!q.empty()` first.
2. **Inverted comparator** (§5.2). `greater` → min-heap. A lambda `a > b` → smaller on top. When in doubt, push three numbers and print.
3. **BFS: mark visited when you push, not when you pop.** Marking on pop lets the same node enter the queue many times — correct answers, but can blow up to O(V·E) and TLE/MLE on grids.
4. **Level-order: `for (int i = 0; i < q.size(); i++)` is wrong** — `q.size()` changes as you push children. Snapshot it into `sz` first.
5. **`queue<T, vector<T>>` doesn't work** — `vector` has no `pop_front`. Use the default `deque` or `list`.
6. **`priority_queue` can't update priorities.** Push the new value and skip stale entries on pop (Dijkstra pattern), or switch to `set<pair<...>>` where you can erase + reinsert.
7. **Mixed signed/unsigned in size checks.** `pq.size() > k` with `int k` is fine for positive `k`, but cast (`(int)pq.size()`) to avoid surprises if `k` can be ≤ 0.
8. **Lambda comparator not passed to the constructor** — `priority_queue<T, vector<T>, decltype(cmp)> pq;` fails to compile pre-C++20. Write `pq(cmp)`.
9. **Overflow in Dijkstra.** `dist[u] + w` with `INT_MAX` as infinity overflows; use `long long` / `LLONG_MAX`, and skip when `dist[u]` is still infinity if weights can make it wrap.

---

## Related Notes

- [05-CPP-Stack-Reference.md](05-CPP-Stack-Reference.md) — `stack`, the LIFO counterpart
- [07-CPP-Deque-Reference.md](07-CPP-Deque-Reference.md) — `deque`: the default container under `queue`; monotonic deque and 0-1 BFS
- [08-CPP-Priority-Queue-Reference.md](08-CPP-Priority-Queue-Reference.md) — full `priority_queue` deep dive: heap internals, from-scratch heap, top-K / K-way merge / two-heap / lazy-deletion patterns
- [03-CPP-Map-Reference.md](03-CPP-Map-Reference.md) — `set`/`multiset` when you need an ordered "heap" with erase
- [04-CPP-Pair-Reference.md](04-CPP-Pair-Reference.md) — why `priority_queue<pair<int,int>>` orders by `.first` then `.second`
- [Module 09 — Stacks & Queues](../Module%2009-Stacks%20%26%20Queues/) — implementing a queue from scratch with an array
