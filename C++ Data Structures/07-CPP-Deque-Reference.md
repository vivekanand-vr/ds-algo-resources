# C++ `std::deque` — Practical Reference

> Double-ended queue: O(1) push/pop at **both** ends plus random access. Covers the interface, how it differs from `vector`, iterator invalidation, and the two patterns it exists for in DSA — the **monotonic deque** (sliding window max/min) and **0-1 BFS**.
> Header: `<deque>` (already pulled in by `<bits/stdc++.h>`).

---

## Table of Contents

1. [What a Deque Is](#1-what-a-deque-is)
2. [Declaring and Initialising](#2-declaring-and-initialising)
3. [Element Access](#3-element-access)
4. [Modifiers](#4-modifiers)
5. [Iterating](#5-iterating)
6. [`deque` vs `vector` vs `list`](#6-deque-vs-vector-vs-list)
7. [Monotonic Deque — Sliding Window Max/Min](#7-monotonic-deque--sliding-window-maxmin)
8. [0-1 BFS](#8-0-1-bfs)
9. [Other Idioms](#9-other-idioms)
10. [Complexity Summary](#10-complexity-summary)
11. [Pitfalls](#11-pitfalls)

---

## 1. What a Deque Is

```text
push_front / pop_front                 push_back / pop_back
            <-->  [ a, b, c, d, e ]  <-->
                    ^ dq[0]      ^ dq[4]
```

Pronounced "deck". Internally a list of fixed-size chunks plus an index of chunk pointers, so:

- adding at either end never moves existing elements,
- `dq[i]` is still O(1) (two lookups: which chunk, then offset),
- memory is **not contiguous** — no `.data()`, and a bit slower than `vector` for plain scanning.

It is a full sequence container (iterators, indexing, `insert`, `erase`, STL algorithms) — unlike `stack`/`queue`, which are adaptors built *on top of* `deque` by default.

---

## 2. Declaring and Initialising

```cpp
deque<int> dq;                        // empty
deque<int> a(5);                      // {0, 0, 0, 0, 0}
deque<int> b(5, -1);                  // {-1, -1, -1, -1, -1}
deque<int> c = {1, 2, 3};             // initializer list (unlike stack/queue)
deque<int> d(v.begin(), v.end());     // from any range, e.g. a vector
deque<int> e(c);                      // copy
deque<pair<int,int>> dp;              // {value, index} - common in window problems
```

---

## 3. Element Access

```cpp
dq.front();        // first element - UB if empty
dq.back();         // last element - UB if empty
dq[i];             // no bounds check
dq.at(i);          // bounds-checked, throws out_of_range
dq.size();
dq.empty();
```

---

## 4. Modifiers

```cpp
// Ends - O(1)
dq.push_back(x);      dq.emplace_back(a, b);
dq.push_front(x);     dq.emplace_front(a, b);
dq.pop_back();        // void, UB if empty
dq.pop_front();       // void, UB if empty

// Middle - O(n) (shifts toward the closer end)
dq.insert(dq.begin() + i, x);
dq.erase(dq.begin() + i);
dq.erase(dq.begin() + l, dq.begin() + r);   // erase [l, r)

// Whole container
dq.clear();
dq.resize(n);         // grow with 0s / shrink from the back
dq.assign(n, val);
dq.swap(other);       // O(1)
dq.shrink_to_fit();   // non-binding request to release unused chunks
```

There is no `reserve()` / `capacity()` — a deque never needs to relocate, so there's nothing to reserve.

---

## 5. Iterating

```cpp
for (int x : dq) cout << x << " ";                  // front to back
for (int i = 0; i < (int)dq.size(); i++) cout << dq[i];
for (auto it = dq.rbegin(); it != dq.rend(); ++it) cout << *it;   // back to front

sort(dq.begin(), dq.end());                          // random-access iterators -> all algorithms work
reverse(dq.begin(), dq.end());
auto it = find(dq.begin(), dq.end(), 7);
int mx = *max_element(dq.begin(), dq.end());
```

---

## 6. `deque` vs `vector` vs `list`

| | `vector` | `deque` | `list` |
| --- | --- | --- | --- |
| `push_back` / `pop_back` | O(1) amortised | O(1) | O(1) |
| `push_front` / `pop_front` | **O(n)** | **O(1)** | O(1) |
| Random access `[i]` | O(1) | O(1) | not supported |
| Insert/erase in middle | O(n) | O(n) | O(1) given an iterator |
| Contiguous memory | yes | no | no |
| Growth moves elements | yes (reallocation) | no | no |
| References survive `push_front`/`push_back` | no (on reallocation) | **yes** | yes |
| Cache-friendliness | best | good | poor |

Use `deque` when you need the **front** end to be cheap. Otherwise `vector` is the default.

`dq.erase(dq.begin())` on a `vector` is the classic accidental O(n²) — if you're doing that in a loop, you wanted a `deque` (or `queue`).

---

## 7. Monotonic Deque — Sliding Window Max/Min

The reason most people meet `deque` in DSA. Keep **indices** in the deque so that:

- their values are **decreasing** front → back (for max),
- the front is always the max of the current window,
- indices that slid out of the window are dropped from the front.

```cpp
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
  deque<int> dq;                                     // indices; nums[dq] decreasing
  vector<int> res;
  for (int i = 0; i < (int)nums.size(); i++) {
    if (!dq.empty() && dq.front() <= i - k)          // 1. front fell out of the window
      dq.pop_front();
    while (!dq.empty() && nums[dq.back()] <= nums[i]) // 2. smaller values can never be the max again
      dq.pop_back();
    dq.push_back(i);                                 // 3. add current
    if (i >= k - 1) res.push_back(nums[dq.front()]); // 4. window complete -> record
  }
  return res;
}
```

```text
nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3
i=2 window [1,3,-1]   dq(values) = [3,-1]     max 3
i=3 window [3,-1,-3]  dq = [3,-1,-3]          max 3
i=4 window [-1,-3,5]  3 expired; 5 pops all   max 5
i=5 window [-3,5,3]   dq = [5,3]              max 5
i=6 window [5,3,6]    6 pops all              max 6
i=7 window [3,6,7]    7 pops 6                max 7
```

O(n) total — every index is pushed once and popped at most once.

| Want | Deque keeps values | Pop back while |
| --- | --- | --- |
| Window **max** | decreasing | `nums[dq.back()] <= nums[i]` |
| Window **min** | increasing | `nums[dq.back()] >= nums[i]` |

Same structure powers: shortest subarray with sum ≥ K (monotonic deque over prefix sums), longest subarray where `max - min <= limit` (one max-deque + one min-deque), jump game VI / constrained subsequence sum (DP + window max).

---

## 8. 0-1 BFS

Shortest paths when every edge weight is **0 or 1** — O(V + E), no heap needed. Weight-0 neighbours go to the **front** (same distance), weight-1 neighbours to the **back** (distance + 1), so the deque stays sorted by distance like Dijkstra's heap would.

```cpp
vector<int> zeroOneBFS(int src, vector<vector<pair<int,int>>>& adj) {   // adj[u] = {v, w}, w in {0,1}
  int n = adj.size();
  vector<int> dist(n, INT_MAX);
  deque<int> dq;
  dist[src] = 0;
  dq.push_back(src);
  while (!dq.empty()) {
    int u = dq.front(); dq.pop_front();
    for (auto [v, w] : adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        if (w == 0) dq.push_front(v);
        else        dq.push_back(v);
      }
    }
  }
  return dist;
}
```

Typical problems: minimum obstacles to remove in a grid (empty cell = 0, obstacle = 1), minimum cost to make a grid path valid (follow arrow = 0, change arrow = 1).

---

## 9. Other Idioms

```cpp
// --- Palindrome check from both ends ---
deque<char> dq(s.begin(), s.end());
bool pal = true;
while (dq.size() > 1) {
  if (dq.front() != dq.back()) { pal = false; break; }
  dq.pop_front(); dq.pop_back();
}

// --- Rotate left by k (move front to back) ---
for (int i = 0; i < k; i++) { dq.push_back(dq.front()); dq.pop_front(); }
// or: rotate(dq.begin(), dq.begin() + k % dq.size(), dq.end());

// --- Zigzag level order: alternate which end you read from ---
deque<TreeNode*> level;   // left-to-right: pop_front, push children to back
                          // right-to-left: pop_back, push children (right first) to front

// --- Build a string from both sides ---
deque<char> out;
out.push_front('b'); out.push_back('c'); out.push_front('a');
string res(out.begin(), out.end());   // "abc"

// --- Keep only the last k items (recent-history buffer) ---
dq.push_back(x);
if ((int)dq.size() > k) dq.pop_front();

// --- Deque as stack AND queue: design front/middle/back queue, browser history, etc. ---
```

---

## 10. Complexity Summary

| Operation | Time |
| --- | --- |
| `push_front` / `push_back` / `emplace_*` | O(1) |
| `pop_front` / `pop_back` | O(1) |
| `front` / `back` / `[i]` / `at(i)` | O(1) |
| `insert` / `erase` in the middle | O(min(i, n − i)) |
| `clear` | O(n) |
| `swap` | O(1) |
| `sort` | O(n log n) |

Monotonic deque: O(n) for the whole array. 0-1 BFS: O(V + E).

---

## 11. Pitfalls

1. **`front()` / `back()` / `pop_*()` on empty is undefined behaviour.** Always guard with `!dq.empty()` — and put it first: `while (!dq.empty() && nums[dq.back()] <= x)`.
2. **Storing values instead of indices** in a sliding window. You then can't tell when the front has left the window. Store the index; look up the value with `nums[dq.front()]`.
3. **Off-by-one on window expiry.** The front is out of the window when `dq.front() <= i - k` (equivalently `< i - k + 1`).
4. **`<` vs `<=` when popping.** For window max, popping on `<=` keeps the deque strictly decreasing and is fine; popping only on `<` keeps duplicates — also correct, just more elements. Mixing them up in *count* problems (e.g. "number of subarrays where X is the max") changes the answer, so pick the tie rule deliberately.
5. **Iterator invalidation.** `push_front`/`push_back` invalidate **all iterators** (but not references/pointers to elements). `insert`/`erase` in the middle invalidate everything. Don't hold an iterator across a push.
6. **Assuming contiguity.** `&dq[0] + i` is not `&dq[i]` in general — no pointer arithmetic, no `.data()`, can't pass to C APIs expecting an array.
7. **Memory overhead.** Each deque allocates chunks; a `vector<deque<int>>` with thousands of tiny deques uses far more memory than `vector<vector<int>>`.
8. **0-1 BFS with weights other than 0/1** silently gives wrong answers — use Dijkstra.

---

## Related Notes

- [06-CPP-Queue-Reference.md](06-CPP-Queue-Reference.md) — `queue` and `priority_queue` (both default to / build on deque-like behaviour)
- [05-CPP-Stack-Reference.md](05-CPP-Stack-Reference.md) — `stack`, whose default underlying container is `deque`
- [08-CPP-Priority-Queue-Reference.md](08-CPP-Priority-Queue-Reference.md) — heaps; Dijkstra is the general version of 0-1 BFS
- [01-CPP-Vector-Reference.md](01-CPP-Vector-Reference.md) — the contiguous alternative, and why `erase(begin())` on it is O(n)
- [Module 10 — Sliding Window & Two Pointers](../Module%2010-Sliding%20Window%20%26%20Two%20Pointers/) — where the monotonic deque gets used
