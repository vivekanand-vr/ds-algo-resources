# C++ `std::priority_queue` — Practical Reference

> A heap behind a three-method interface: `push`, `top`, `pop`. Covers declaring max/min heaps, the (inverted) comparator rules, how the heap works inside and how to write one from scratch, when to use `set` instead, and the patterns it exists for in DSA — **top-K**, **K-way merge**, **two heaps**, **greedy scheduling**, **lazy deletion**, and **Dijkstra / Prim**.
> Header: `<queue>` (already pulled in by `<bits/stdc++.h>`).

---

## Table of Contents

1. [What a Priority Queue Is](#1-what-a-priority-queue-is)
2. [Declaring and Initialising](#2-declaring-and-initialising)
3. [The Whole Interface](#3-the-whole-interface)
4. [Min-Heap and Custom Comparators](#4-min-heap-and-custom-comparators)
5. [How the Heap Works Inside](#5-how-the-heap-works-inside)
6. [`priority_queue` vs `set` / `multiset` vs `sort`](#6-priority_queue-vs-set--multiset-vs-sort)
7. [Pattern: Top-K](#7-pattern-top-k)
8. [Pattern: K-Way Merge](#8-pattern-k-way-merge)
9. [Pattern: Two Heaps](#9-pattern-two-heaps)
10. [Pattern: Greedy Scheduling](#10-pattern-greedy-scheduling)
11. [Pattern: Lazy Deletion](#11-pattern-lazy-deletion)
12. [Graphs: Dijkstra and Prim](#12-graphs-dijkstra-and-prim)
13. [Complexity Summary](#13-complexity-summary)
14. [Pitfalls](#14-pitfalls)

---

## 1. What a Priority Queue Is

```text
push(x) --->  [ heap ]  ---> top() / pop()   always the "best" element
                             (largest by default)
```

A container adaptor (like `stack` / `queue`) that wraps a `vector` and keeps it arranged as a **binary heap**: a complete binary tree where every parent is ≥ its children (max-heap). Stored level by level in the array — no pointers:

```text
            9               index:   0  1  2  3  4  5
          /   \             value:   9  5  8  1  3  4
         5     8
        / \   /             parent(i) = (i - 1) / 2
       1   3 4              left(i)   = 2*i + 1
                            right(i)  = 2*i + 2
```

What that buys you:

- `top()` is O(1) — the best element is always at index 0,
- `push` / `pop` are O(log n) — at most one root-to-leaf path is touched,
- the rest of the array is only **partially** ordered — no iteration, no search, no "second largest" without popping.

Use it whenever an algorithm repeatedly asks "give me the smallest/largest thing *right now*" while new things keep arriving.

---

## 2. Declaring and Initialising

```cpp
priority_queue<int> maxHeap;                                   // MAX-heap (default)
priority_queue<int, vector<int>, greater<int>> minHeap;        // MIN-heap
priority_queue<int, vector<int>, greater<>> minHeap2;          // same; greater<> deduces the type

vector<int> v = {3, 1, 4, 1, 5, 9};
priority_queue<int> fromRange(v.begin(), v.end());             // heapify - O(n), not O(n log n)
priority_queue<int, vector<int>, greater<int>> minFromRange(v.begin(), v.end());

priority_queue<pair<int,int>> pairHeap;                        // by .first, ties by .second (both max)
priority_queue<int> copyHeap(maxHeap);                         // copy - O(n)
```

No initializer list for the elements (`priority_queue<int> pq = {1, 2, 3};` does not compile) — build a `vector` first and use the range constructor.

---

## 3. The Whole Interface

```cpp
pq.push(x);         // O(log n)
pq.emplace(a, b);   // O(log n), constructs the element in place (e.g. a pair)
pq.top();           // O(1), const reference - UB if empty
pq.pop();           // O(log n), returns void - UB if empty
pq.size();
pq.empty();
pq.swap(other);     // O(1)
```

That's it. **Not** available: iteration, `find`, erase-by-value, change-priority, `clear()`.

```cpp
// "pop and use" is always two steps
int best = pq.top();
pq.pop();

// clear: assign an empty heap (or swap with one)
pq = priority_queue<int>();
```

---

## 4. Min-Heap and Custom Comparators

### 4.1 The comparator is inverted — read this once

The comparator answers **"does `a` have *lower* priority than `b`?"**. The element that would sort **last** under it ends up on **top**.

| Comparator | `sort` order | `priority_queue` top |
| --- | --- | --- |
| `less<T>` (default), `a < b` | ascending | **largest** |
| `greater<T>`, `a > b` | descending | **smallest** |

Rule of thumb: **write the comparator as if for `sort`, and the heap gives you the opposite end.** Want the smallest on top? Use `>`.

### 4.2 Pairs and tuples — often no comparator needed

```cpp
priority_queue<pair<int,int>> pq;      // max by .first, ties -> max by .second
pq.push({2, 7}); pq.push({5, 1}); pq.push({5, 3});
pq.top();                              // {5, 3}
```

Put the key you're ranking by in `.first`: `{freq, value}`, `{dist, node}`, `{deadline, id}`. Add `greater<>` for the min version. For three fields use `tuple<int,int,int>` — same lexicographic rule.

### 4.3 Lambda comparator

```cpp
// Min-heap by .second
auto bySecond = [](const pair<int,int>& a, const pair<int,int>& b) {
  return a.second > b.second;          // '>' -> smaller .second on top
};
priority_queue<pair<int,int>, vector<pair<int,int>>, decltype(bySecond)> pq(bySecond);
```

Pass the lambda to the constructor (`pq(bySecond)`) — before C++20 a lambda type isn't default-constructible.

A lambda can **capture** data, which a struct comparator can't easily do:

```cpp
unordered_map<int,int> freq;           // filled elsewhere
auto byFreq = [&freq](int a, int b) { return freq[a] < freq[b]; };   // most frequent on top
priority_queue<int, vector<int>, decltype(byFreq)> pq(byFreq);
```

### 4.4 Struct comparator

```cpp
struct ByFirstThenSecond {
  bool operator()(const pair<int,int>& a, const pair<int,int>& b) const {
    if (a.first != b.first) return a.first < b.first;   // larger .first on top
    return a.second > b.second;                         // tie: smaller .second on top
  }
};
priority_queue<pair<int,int>, vector<pair<int,int>>, ByFirstThenSecond> pq;   // no constructor arg needed
```

### 4.5 Custom type with `operator<`

```cpp
struct Task {
  int priority, id;
  bool operator<(const Task& other) const { return priority < other.priority; }   // higher priority on top
};
priority_queue<Task> pq;
pq.push({3, 1});
pq.emplace(Task{5, 2});
```

### 4.6 Negation trick

For plain integers, push `-x` into a max-heap and read `-pq.top()` to get a min-heap. Works, but breaks on `INT_MIN` and hurts readability — prefer `greater<>`.

---

## 5. How the Heap Works Inside

Two operations keep the heap property:

- **Sift up** (after `push`): place the new element at the end, swap it with its parent while it beats the parent.
- **Sift down** (after `pop`): move the last element to the root, swap it with its **better** child while a child beats it.

```text
push(7) into max-heap [9, 5, 8, 1, 3, 4]

  append:  [9, 5, 8, 1, 3, 4, 7]     7 at index 6, parent = 2 (value 8)
  8 >= 7 -> stop.                     final [9, 5, 8, 1, 3, 4, 7]

pop() from [9, 5, 8, 1, 3, 4, 7]

  move last to root:  [7, 5, 8, 1, 3, 4]
  children 5, 8 -> 8 is bigger and beats 7 -> swap:  [8, 5, 7, 1, 3, 4]
  index 2's children: index 5 (value 4) -> 4 < 7 -> stop.
```

**Heapify in O(n):** sift down every non-leaf from `n/2 - 1` back to `0`. Most nodes are near the bottom and sift only a step or two, so the total is O(n), not O(n log n). That's what the range constructor does.

### 5.1 A min-heap from scratch

```cpp
class MinHeap {
  vector<int> heap;

  void siftUp(int child) {
    while (child > 0) {
      int parent = (child - 1) / 2;
      if (heap[parent] <= heap[child]) break;          // heap property holds
      swap(heap[parent], heap[child]);
      child = parent;
    }
  }

  void siftDown(int parent) {
    int n = heap.size();
    while (true) {
      int smallest = parent;
      int left = 2 * parent + 1, right = 2 * parent + 2;
      if (left < n && heap[left] < heap[smallest]) smallest = left;
      if (right < n && heap[right] < heap[smallest]) smallest = right;
      if (smallest == parent) break;                   // both children are >= parent
      swap(heap[parent], heap[smallest]);
      parent = smallest;
    }
  }

public:
  MinHeap() = default;
  MinHeap(vector<int> values) : heap(move(values)) {   // heapify - O(n)
    for (int i = (int)heap.size() / 2 - 1; i >= 0; i--) siftDown(i);
  }

  void push(int value) { heap.push_back(value); siftUp(heap.size() - 1); }
  void pop() {
    heap[0] = heap.back();
    heap.pop_back();
    if (!heap.empty()) siftDown(0);
  }
  int top() const { return heap[0]; }
  int size() const { return heap.size(); }
  bool empty() const { return heap.empty(); }
};
```

For a max-heap, flip `<` / `<=` to `>` / `>=`. Interviewers ask for this directly ("implement a heap"), and it's the base for things STL can't do, like **decrease-key** (keep a `position[id]` array updated on every swap, then `siftUp(position[id])`).

### 5.2 The `<algorithm>` heap functions

When you want heap behaviour **and** access to the array (iterate, inspect, clear), use these directly on a `vector`:

```cpp
vector<int> h = {3, 1, 4, 1, 5};
make_heap(h.begin(), h.end());               // O(n), h.front() is the max

h.push_back(9);
push_heap(h.begin(), h.end());               // O(log n), sifts the new back element up

pop_heap(h.begin(), h.end());                // O(log n), moves the max to h.back()
int largest = h.back();
h.pop_back();

is_heap(h.begin(), h.end());
sort_heap(h.begin(), h.end());               // O(n log n), ascending; no longer a heap
```

All take an optional comparator (`greater<>()` for a min-heap) — pass the **same** one to every call.

---

## 6. `priority_queue` vs `set` / `multiset` vs `sort`

| Need | Use |
| --- | --- |
| All the data up front, want it in order once | `sort` — simpler and faster |
| Repeatedly take the min **or** max while inserting | `priority_queue` |
| Need **both** min and max, or erase arbitrary elements, or update priorities | `set` / `multiset` |
| Only the top K of a stream | `priority_queue` of size K |
| K-th element of a fixed array, once | `nth_element` — O(n) average |

| | `priority_queue` | `multiset` |
| --- | --- | --- |
| Insert | O(log n) | O(log n) |
| Get min / max | O(1), one end only | O(1), **both** ends (`begin()`, `prev(end())`) |
| Remove top | O(log n) | O(log n) |
| Erase an arbitrary value | no (see §11) | O(log n): `ms.erase(ms.find(x))` |
| Iterate in order | no | yes |
| Constant factor / memory | small (one array) | larger (tree nodes) |

The heap is the leaner tool; switch to `multiset` as soon as you catch yourself needing erase or the other end.

---

## 7. Pattern: Top-K

Keep a heap of size K holding the K best seen so far; its top is the **worst of the best**, so it's the one to evict.

| Want | Heap | Evict when size > K |
| --- | --- | --- |
| K largest / K-th largest | **min**-heap | the smallest |
| K smallest / K-th smallest / K closest | **max**-heap | the largest |

```cpp
int findKthLargest(vector<int>& nums, int k) {
  priority_queue<int, vector<int>, greater<int>> kLargest;   // min-heap
  for (int x : nums) {
    kLargest.push(x);
    if ((int)kLargest.size() > k) kLargest.pop();            // evict the smallest
  }
  return kLargest.top();                                     // smallest of the k largest
}
```

```cpp
// K closest points to the origin - max-heap of {squaredDist, index}
vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
  priority_queue<pair<int,int>> farthestOnTop;
  for (int i = 0; i < (int)points.size(); i++) {
    int squaredDist = points[i][0] * points[i][0] + points[i][1] * points[i][1];
    farthestOnTop.push({squaredDist, i});
    if ((int)farthestOnTop.size() > k) farthestOnTop.pop();
  }
  vector<vector<int>> result;
  while (!farthestOnTop.empty()) {
    result.push_back(points[farthestOnTop.top().second]);
    farthestOnTop.pop();
  }
  return result;
}
```

O(n log k) time, O(k) space. Same shape: top-K frequent elements (`{freq, value}`), K-th largest in a stream (keep the heap as a member), sort a K-sorted array (min-heap of size K+1).

---

## 8. Pattern: K-Way Merge

Several sorted sources; repeatedly take the smallest **front** among them. Heap holds one candidate per source: `{value, sourceIdx, positionInSource}`.

```cpp
vector<int> mergeKSorted(vector<vector<int>>& arrays) {
  using Entry = tuple<int,int,int>;                          // {value, arrayIdx, elemIdx}
  priority_queue<Entry, vector<Entry>, greater<>> fronts;
  for (int i = 0; i < (int)arrays.size(); i++)
    if (!arrays[i].empty()) fronts.push({arrays[i][0], i, 0});

  vector<int> merged;
  while (!fronts.empty()) {
    auto [value, arrayIdx, elemIdx] = fronts.top(); fronts.pop();
    merged.push_back(value);
    if (elemIdx + 1 < (int)arrays[arrayIdx].size())
      fronts.push({arrays[arrayIdx][elemIdx + 1], arrayIdx, elemIdx + 1});
  }
  return merged;
}
```

O(N log K) for N total elements. For linked lists push `ListNode*` with `[](ListNode* a, ListNode* b) { return a->val > b->val; }`.

The same "frontier" idea works on **implicitly** sorted grids:

```cpp
// K-th smallest in a row- and column-sorted matrix
int kthSmallest(vector<vector<int>>& matrix, int k) {
  int n = matrix.size();
  using Entry = tuple<int,int,int>;                          // {value, row, col}
  priority_queue<Entry, vector<Entry>, greater<>> frontier;
  for (int row = 0; row < min(n, k); row++) frontier.push({matrix[row][0], row, 0});

  for (int popped = 1; popped < k; popped++) {               // pop k-1 smallest
    auto [value, row, col] = frontier.top(); frontier.pop();
    if (col + 1 < n) frontier.push({matrix[row][col + 1], row, col + 1});
  }
  return get<0>(frontier.top());
}
```

Also: K pairs with smallest sums (seed `{nums1[i] + nums2[0], i, 0}`, advance `j`), smallest range covering K lists (track the current max alongside the min-heap).

---

## 9. Pattern: Two Heaps

Split the data into a lower half (max-heap) and an upper half (min-heap) so the **boundary** is always at the tops.

```cpp
class MedianFinder {
  priority_queue<int> lowerHalf;                             // max-heap
  priority_queue<int, vector<int>, greater<int>> upperHalf;  // min-heap
public:
  void addNum(int x) {
    lowerHalf.push(x);
    upperHalf.push(lowerHalf.top()); lowerHalf.pop();        // largest of lower moves up
    if (upperHalf.size() > lowerHalf.size()) {               // keep lower.size() >= upper.size()
      lowerHalf.push(upperHalf.top()); upperHalf.pop();
    }
  }
  double findMedian() {
    if (lowerHalf.size() > upperHalf.size()) return lowerHalf.top();
    return (lowerHalf.top() + (double)upperHalf.top()) / 2.0;
  }
};
```

A different two-heap shape — **unlock, then pick the best unlocked** — shows up in IPO / course scheduling:

```cpp
// IPO: start with capital w, do at most k projects, maximise final capital
int findMaximizedCapital(int k, int w, vector<int>& profits, vector<int>& capital) {
  int n = profits.size();
  vector<pair<int,int>> projects;                            // {capitalNeeded, profit}
  for (int i = 0; i < n; i++) projects.push_back({capital[i], profits[i]});
  sort(projects.begin(), projects.end());                    // "locked" list, cheapest first

  priority_queue<int> affordableProfits;                     // max-heap of unlocked profits
  int nextLocked = 0;
  while (k--) {
    while (nextLocked < n && projects[nextLocked].first <= w)
      affordableProfits.push(projects[nextLocked++].second);
    if (affordableProfits.empty()) break;
    w += affordableProfits.top(); affordableProfits.pop();
  }
  return w;
}
```

---

## 10. Pattern: Greedy Scheduling

"Always act on the most urgent / largest / earliest-ending thing" — the heap is the to-do list.

```cpp
// Meeting rooms II: min-heap of end times of rooms currently in use
int minMeetingRooms(vector<vector<int>>& intervals) {
  sort(intervals.begin(), intervals.end());                  // by start time
  priority_queue<int, vector<int>, greater<int>> roomEndTimes;
  for (auto& meeting : intervals) {
    if (!roomEndTimes.empty() && roomEndTimes.top() <= meeting[0])
      roomEndTimes.pop();                                    // earliest-free room is reused
    roomEndTimes.push(meeting[1]);
  }
  return roomEndTimes.size();
}
```

```cpp
// Reorganize string: no two adjacent chars equal. Always place the most frequent char,
// but hold the one just used out of the heap for one step.
string reorganizeString(string s) {
  vector<int> freq(26, 0);
  for (char c : s) freq[c - 'a']++;

  priority_queue<pair<int,char>> mostFrequent;               // {count, char}
  for (int i = 0; i < 26; i++)
    if (freq[i] > 0) mostFrequent.push({freq[i], char('a' + i)});

  string result;
  pair<int,char> cooling = {0, '#'};                         // char used last step
  while (!mostFrequent.empty()) {
    auto [count, ch] = mostFrequent.top(); mostFrequent.pop();
    result += ch;
    if (cooling.first > 0) mostFrequent.push(cooling);       // its cooldown is over
    cooling = {count - 1, ch};
  }
  return cooling.first > 0 ? "" : result;                    // leftover -> impossible
}
```

Same family: task scheduler with cooldown `n` (hold used tasks in a `queue` of `{count, readyTime}`), minimum cost to connect ropes (min-heap, push `a + b`), last stone weight (max-heap), single-threaded CPU (sort by enqueue time + min-heap by `{processingTime, index}`), furthest building you can reach (min-heap of the ladders used so far).

---

## 11. Pattern: Lazy Deletion

`priority_queue` can't erase or update an element. Instead, **leave the stale entry in the heap and skip it when it reaches the top.**

**Variant A — check against the truth** (Dijkstra, "latest value wins" problems): store enough in the entry to tell whether it's still current.

```cpp
auto [dist, node] = pq.top(); pq.pop();
if (dist > bestDist[node]) continue;                         // outdated entry - skip
```

**Variant B — a second "to-delete" heap** (sliding window median, erasing known values):

```cpp
struct ErasableMaxHeap {
  priority_queue<int> heap, pendingErase;                    // both max-heaps

  void push(int x)  { heap.push(x); }
  void erase(int x) { pendingErase.push(x); }                // x must currently be in the heap
  int top()  { cleanTop(); return heap.top(); }
  void pop() { cleanTop(); heap.pop(); }
  int size() { return heap.size() - pendingErase.size(); }

private:
  void cleanTop() {                                          // drop erased values sitting on top
    while (!pendingErase.empty() && heap.top() == pendingErase.top()) {
      heap.pop();
      pendingErase.pop();
    }
  }
};
```

Memory grows with stale entries, but each is popped at most once, so the amortised cost stays O(log n). If that's too much bookkeeping, use a `multiset`.

---

## 12. Graphs: Dijkstra and Prim

Both are "expand the cheapest frontier entry next", with lazy deletion.

```cpp
// Dijkstra: shortest distances from src, non-negative weights. adj[u] = {v, w}
vector<long long> dijkstra(int src, vector<vector<pair<int,int>>>& adj) {
  int n = adj.size();
  vector<long long> bestDist(n, LLONG_MAX);
  priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> frontier;  // {dist, node}
  bestDist[src] = 0;
  frontier.push({0, src});
  while (!frontier.empty()) {
    auto [dist, u] = frontier.top(); frontier.pop();
    if (dist > bestDist[u]) continue;                        // stale
    for (auto [v, w] : adj[u]) {
      if (dist + w < bestDist[v]) {
        bestDist[v] = dist + w;
        frontier.push({bestDist[v], v});                     // push again instead of decrease-key
      }
    }
  }
  return bestDist;
}
```

```cpp
// Prim: total weight of a minimum spanning tree (connected, undirected graph)
long long primMST(vector<vector<pair<int,int>>>& adj) {
  int n = adj.size();
  vector<bool> inTree(n, false);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> frontier;   // {edgeWeight, node}
  frontier.push({0, 0});
  long long totalWeight = 0;
  while (!frontier.empty()) {
    auto [weight, u] = frontier.top(); frontier.pop();
    if (inTree[u]) continue;                                 // already joined via a cheaper edge
    inTree[u] = true;
    totalWeight += weight;
    for (auto [v, w] : adj[u])
      if (!inTree[v]) frontier.push({w, v});
  }
  return totalWeight;
}
```

The only difference: Dijkstra ranks by **total distance from the source**, Prim by **the single edge weight** into the tree. Both run in O((V + E) log V). For 0/1 weights, 0-1 BFS with a `deque` drops the log factor.

---

## 13. Complexity Summary

| Operation | Time |
| --- | --- |
| `push` / `emplace` | O(log n) |
| `pop` | O(log n) |
| `top` / `size` / `empty` | O(1) |
| Build from `n` elements (range constructor / `make_heap`) | O(n) |
| Build by `n` pushes | O(n log n) |
| Drain the whole heap (heap sort) | O(n log n) |
| Find / erase arbitrary / update priority | not supported (lazy deletion §11, or `multiset`) |

| Pattern | Time | Space |
| --- | --- | --- |
| Top-K over n items | O(n log k) | O(k) |
| K-way merge of N items | O(N log K) | O(K) |
| Running median, per insert | O(log n) | O(n) |
| Dijkstra / Prim | O((V + E) log V) | O(V + E) |

---

## 14. Pitfalls

1. **`top()` / `pop()` on empty is undefined behaviour.** Guard with `!pq.empty()` — and put it first: `while (!pq.empty() && pq.top() <= time)`.
2. **Inverted comparator** (§4.1). `greater` gives a **min**-heap; a lambda `a > b` puts the **smaller** on top. If unsure, push 3, 1, 2 and print the top.
3. **Wrong heap for top-K.** K *largest* needs a **min**-heap (evict the smallest); K *smallest* needs a **max**-heap. Using the "obvious" one makes you keep all n elements.
4. **`pop()` returns `void`.** Read `top()` first. And with structured bindings, copy before popping: `auto [d, u] = pq.top(); pq.pop();` is fine (`auto` copies); `auto& [d, u] = pq.top(); pq.pop();` leaves dangling references.
5. **Lambda comparator not passed to the constructor** — `priority_queue<T, vector<T>, decltype(cmp)> pq;` fails before C++20. Write `pq(cmp)`.
6. **Comparator must be a strict weak ordering.** Use `<` or `>`, never `<=` / `>=` — non-strict comparators are undefined behaviour and can corrupt the heap.
7. **Forgetting the middle template argument.** `priority_queue<int, greater<int>>` doesn't compile; it's `priority_queue<int, vector<int>, greater<int>>`.
8. **Mutating something the comparator reads.** If the comparator looks up `freq[x]` and you change `freq[x]` while `x` is in the heap, the heap is silently broken. Push a fresh `{newFreq, x}` and skip stale ones instead.
9. **Overflow in distances.** Using `INT_MAX` as infinity and computing `dist + w` overflows; use `long long` / `LLONG_MAX`, and only relax from nodes whose distance is finite.
10. **Iterating "to look inside".** There's no way to — draining a copy (`auto snapshot = pq;`) is O(n log n). If you need to inspect the contents regularly, use `make_heap` on a `vector` (§5.2) or a `multiset`.

---

## Related Notes

- [06-CPP-Queue-Reference.md](06-CPP-Queue-Reference.md) — `queue` and a shorter `priority_queue` overview side by side
- [07-CPP-Deque-Reference.md](07-CPP-Deque-Reference.md) — monotonic deque (sliding window max in O(n) beats a heap's O(n log k)) and 0-1 BFS
- [03-CPP-Map-Reference.md](03-CPP-Map-Reference.md) — `set` / `multiset` when you need erase, both ends, or ordered iteration
- [04-CPP-Pair-Reference.md](04-CPP-Pair-Reference.md) — why `priority_queue<pair<int,int>>` orders by `.first` then `.second`
- [01-CPP-Vector-Reference.md](01-CPP-Vector-Reference.md) — the container underneath, and `make_heap` / `push_heap` / `pop_heap`
- [Module 12 — Greedy Algorithms](../Module%2012-Greedy%20Algorithms/) — where the scheduling patterns show up
