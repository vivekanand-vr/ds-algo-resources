# C++ `set` / `multiset` / `unordered_set` — Practical Reference

> Everything you actually use while solving problems that need membership tests, deduplication, or a sorted collection with fast insert/erase: construction, member functions, ordered vs hashed trade-offs, floor/ceil queries, set algebra, complexities, and the traps.
> Headers: `<set>` (`set`, `multiset`), `<unordered_set>` (`unordered_set`, `unordered_multiset`) — both pulled in by `<bits/stdc++.h>`.
> The map side of the same split — and the short `set` summary — is in [03-CPP-Map-Reference.md](03-CPP-Map-Reference.md#8-set--unordered_set); this note goes deeper on the sets themselves.

---

## Table of Contents

1. [Which One Do I Reach For?](#1-which-one-do-i-reach-for)
2. [Declaring and Initialising](#2-declaring-and-initialising)
3. [Insertion and Erasure](#3-insertion-and-erasure)
4. [Lookup](#4-lookup)
5. [Ordered Queries — min, max, floor, ceil, neighbours](#5-ordered-queries--min-max-floor-ceil-neighbours)
6. [Iterating](#6-iterating)
7. [`multiset` — Duplicates Allowed](#7-multiset--duplicates-allowed)
8. [`unordered_set` — Hashed](#8-unordered_set--hashed)
9. [Custom Comparators and Keys](#9-custom-comparators-and-keys)
10. [Set Algebra](#10-set-algebra)
11. [Passing Sets to Functions](#11-passing-sets-to-functions)
12. [Complexity Summary](#12-complexity-summary)
13. [Common Pitfalls](#13-common-pitfalls)
14. [Idiom Cookbook](#14-idiom-cookbook)

---

## 1. Which One Do I Reach For?

| Need | Container |
| --- | --- |
| Fast "have I seen this?" test, order doesn't matter | `unordered_set<K>` |
| Sorted iteration, min / max, floor / ceil, range queries | `set<K>` |
| Same as above but **duplicates must be kept** | `multiset<K>` |
| Count of each value, no order needed | `unordered_map<K,int>` (see [03-CPP-Map-Reference.md](03-CPP-Map-Reference.md)) |
| Dedupe a `vector` once, then never touch it again | `sort` + `unique` (cheaper than building a set) |
| Small fixed range of integers (`0..n`, `a`-`z`) | `vector<bool>` / `bitset` / plain array — no hashing, no tree |

Default to `unordered_set` for pure membership (average O(1)). Switch to `set` when the algorithm needs the elements **sorted**, needs the **nearest element ≥ / ≤ x**, or needs a worst-case O(log n) bound (`unordered_set` can degrade to O(n) under adversarial hash collisions).

```
set<K>             -> red-black tree, sorted, unique elements, O(log n)
multiset<K>        -> red-black tree, sorted, duplicates kept,  O(log n)
unordered_set<K>   -> hash table, no order, unique elements, average O(1), worst O(n)
```

---

## 2. Declaring and Initialising

```cpp
set<int> a;                                  // empty ordered set
unordered_set<int> b;                        // empty hash set

set<int> s = {5, 3, 5, 1};                   // {1, 3, 5} - duplicates collapse, sorted
multiset<int> ms = {5, 3, 5, 1};             // {1, 3, 5, 5} - duplicates kept, sorted

vector<int> v = {4, 1, 4, 2};
set<int> fromVec(v.begin(), v.end());        // range constructor: {1, 2, 4}
unordered_set<int> us(v.begin(), v.end());   // same elements, no order

set<int> copy(s);                            // copy of s

set<int, greater<int>> desc = {1, 3, 2};     // custom ordering: {3, 2, 1}
set<string> words;                           // any type with operator< works

unordered_set<int> big;
big.reserve(100000);                         // pre-size the bucket array - avoids rehashing
```

An empty `set` has no allocated node, but each element is its own heap node — there is no `reserve` for the ordered sets, and inserting n elements means n allocations.

---

## 3. Insertion and Erasure

| Call | Effect | Return | Complexity (set / unordered_set) |
| --- | --- | --- | --- |
| `s.insert(x)` | insert if absent | `pair<iterator,bool>` — `.second` is `true` if inserted | O(log n) / average O(1) |
| `ms.insert(x)` | **always** inserts (multiset) | iterator to the new element | O(log n) |
| `s.insert(first, last)` | insert a range | `void` | O(k log n) / average O(k) |
| `s.emplace(args...)` | construct in place, only if absent | `pair<iterator,bool>` | O(log n) / average O(1) |
| `s.erase(x)` | remove **all** elements equal to `x` | number removed (`0`/`1` for `set`) | O(log n) / average O(1) |
| `s.erase(it)` | remove one element by iterator | iterator to the next element | O(1) amortised |
| `s.erase(first, last)` | remove a range | iterator after the range | O(k + log n) |
| `s.clear()` | remove everything | — | O(n) |
| `s.swap(other)` | exchange contents | — | **O(1)** |
| `s.extract(x)` / `s.extract(it)` | detach a node without destroying it — **C++17** | node handle | O(log n) / average O(1) |
| `s.merge(other)` | move elements from `other` that `s` lacks — **C++17** | — | O(k log n) |

```cpp
set<int> s;

auto [it, inserted] = s.insert(7);   // inserted == true,  *it == 7
auto [it2, again]   = s.insert(7);   // inserted == false, it2 points at the existing 7

if (!s.insert(x).second) { /* x was already present */ }   // the "seen before?" idiom in one call

s.erase(7);                          // removes 7, returns 1
s.erase(99);                         // no-op, returns 0
```

### Changing an element

Elements of a `set` are **immutable** — you cannot assign through an iterator, because that could break the sort order. To "change" a key, remove it and insert the new value:

```cpp
s.erase(oldValue);
s.insert(newValue);

// C++17: reuse the node, no deallocation / reallocation
auto handle = s.extract(oldValue);
handle.value() = newValue;
s.insert(std::move(handle));
```

---

## 4. Lookup

| Call | If element is missing | Notes |
| --- | --- | --- |
| `s.find(x)` | returns `s.end()` | the idiomatic existence check |
| `s.count(x)` | returns `0` | `0` or `1` for `set` / `unordered_set`; the real count for `multiset` |
| `s.contains(x)` | returns `false` | **C++20 only** — cleanest check when available |

```cpp
if (s.find(x) != s.end()) { ... }     // exists, does not insert
if (s.count(x))           { ... }     // equivalent, shorter
```

Unlike `map::operator[]`, nothing in `set` silently inserts on a lookup, so existence checks are always safe.

For a `multiset`, `count(x)` costs O(log n + k) where `k` is the number of copies, so avoid calling it just as a boolean on heavily duplicated data — `find(x) != end()` is O(log n).

---

## 5. Ordered Queries — min, max, floor, ceil, neighbours

Only `set` / `multiset` keep sorted order, so these do **not** exist on `unordered_set`.

| Want | Code | Complexity |
| --- | --- | --- |
| Smallest element | `*s.begin()` | O(1) |
| Largest element | `*s.rbegin()` | O(1) |
| **Ceil** — smallest element `>= x` | `s.lower_bound(x)` | O(log n) |
| Smallest element `> x` (strict successor) | `s.upper_bound(x)` | O(log n) |
| **Floor** — largest element `<= x` | `upper_bound(x)` then step back | O(log n) |
| Largest element `< x` (strict predecessor) | `lower_bound(x)` then step back | O(log n) |
| All elements in `[a, b]` | `lower_bound(a)` … `upper_bound(b)` | O(log n + k) |
| Pop smallest / largest | `s.erase(s.begin())` / `s.erase(prev(s.end()))` | O(1) amortised |

```cpp
set<int> s = {1, 5, 9, 14};

auto ceilIt = s.lower_bound(6);              // -> 9   (first element >= 6)
if (ceilIt != s.end()) cout << *ceilIt;

auto it = s.upper_bound(6);                  // -> 9   (first element > 6)
if (it != s.begin()) {
    cout << *prev(it);                       // -> 5   (floor: largest element <= 6)
}

auto lo = s.lower_bound(5);                  // range [5, 9] inclusive
auto hi = s.upper_bound(9);
for (auto r = lo; r != hi; ++r) cout << *r << " ";   // 5 9
```

```
 elements:     1       5       9       14
                       ^       ^
 x = 6:       floor = 5    ceil = 9       <- lower_bound(6) == upper_bound(6) == 9
```

**Rules that prevent the usual bugs**

- Use the **member** `s.lower_bound(x)` / `s.upper_bound(x)` — O(log n). The free function `std::lower_bound(s.begin(), s.end(), x)` works but is **O(n)**, because a set's iterators aren't random-access.
- `lower_bound` / `upper_bound` return `end()` when nothing qualifies — **never dereference without checking**.
- `prev(it)` on `s.begin()` is undefined behaviour: test `it != s.begin()` first.
- There is **no rank / k-th element** in `std::set`: `distance(s.begin(), it)` is O(n). For order statistics use a Fenwick tree, a sorted `vector`, or GCC's policy-based `tree`.

The floor / ceil pair is exactly the BST problems in [Module 14 — floor](../Module%2014-Binary%20Search%20Trees/02-Medium/02-find_floor_in_bst.cpp) and [Module 14 — ceil](../Module%2014-Binary%20Search%20Trees/02-Medium/01-find_ceil_in_bst.cpp); a `std::set` is a balanced BST, so `lower_bound` is the library version of that walk.

---

## 6. Iterating

```cpp
// set / multiset: ascending order, automatically
for (int x : s) cout << x << " ";

// descending order
for (auto it = s.rbegin(); it != s.rend(); ++it) cout << *it << " ";

// unordered_set: NO guaranteed order, can change between runs and after inserts
for (int x : us) cout << x << " ";

// iterator form
for (auto it = s.begin(); it != s.end(); ++it) cout << *it << " ";
```

- Iterating a `set` visits elements in sorted order for free — a quick way to sort and deduplicate.
- Every element is `const` through its iterator (`*it` is a `const int&`).
- Inserting into a `set` does not invalidate other iterators; erasing invalidates only the erased one. A `unordered_set` insert may rehash and invalidate **all iterators** (references stay valid).

### Erasing while iterating

```cpp
for (auto it = s.begin(); it != s.end(); ) {
    if (*it % 2 == 0) it = s.erase(it);   // erase returns the next iterator
    else ++it;
}

// C++20
erase_if(s, [](int x) { return x % 2 == 0; });
```

Never `s.erase(it)` inside a range-`for` — it invalidates the iterator the loop is about to advance.

---

## 7. `multiset` — Duplicates Allowed

A sorted bag: like `set`, but equal elements are all kept.

```cpp
multiset<int> ms = {3, 1, 3, 2, 3};

ms.count(3);                     // 3
ms.insert(3);                    // now four 3s
ms.erase(3);                     // removes ALL the 3s
ms.erase(ms.find(2));            // removes exactly ONE 2 (erase by iterator)

auto range = ms.equal_range(3);  // [first 3, one past last 3)
```

**The classic mistake:** `ms.erase(x)` deletes **every** copy of `x`. To remove a single occurrence, erase by iterator: `if (auto it = ms.find(x); it != ms.end()) ms.erase(it);`.

A `multiset` is the standard tool for a **sliding window with removals** — insert the incoming element, erase one copy of the outgoing one, read the window's min and max from the ends:

```cpp
multiset<int> window;
for (int i = 0; i < n; i++) {
    window.insert(nums[i]);
    if (i >= k) window.erase(window.find(nums[i - k]));   // remove exactly one copy
    if (i >= k - 1) result.push_back(*window.rbegin());   // window maximum
}
```

That runs in O(n log k). When only the maximum (or minimum) is needed, a monotonic deque does it in O(n) — see [Monotonic Deque](../Module%2009-Stacks%20%26%20Queues/notes/05-Monotonic-Deque.md).

`unordered_multiset` exists too, but is rarely needed — `unordered_map<K,int>` counting is usually clearer.

---

## 8. `unordered_set` — Hashed

Backed by a hash table (buckets + chaining). No ordering guarantee, average O(1) insert / erase / lookup.

```cpp
unordered_set<int> seen;
seen.reserve(expectedSize);          // pre-allocate buckets, avoids rehashing during inserts
seen.max_load_factor(0.5f);          // trade memory for fewer collisions (rarely needed)

size_t buckets = seen.bucket_count();
```

- **No** `lower_bound`, `upper_bound`, `rbegin`, or sorted iteration.
- Finding the min / max means scanning every element — O(n).
- Worst case degrades to O(n) per operation if many elements collide in one bucket. The default hash for `int` / `string` is fine in practice, but a real concern against adversarial input in a competitive setting. `set` is the safe fallback when a bound matters more than average speed.

```cpp
// Duplicate detection in one pass
unordered_set<int> seen;
for (int x : nums) {
    if (!seen.insert(x).second) return true;   // insert failed -> x was already there
}
return false;
```

---

## 9. Custom Comparators and Keys

`set` / `multiset` need a **strict weak ordering**. By default that is `operator<`; supply your own as the second template argument.

```cpp
set<int, greater<int>> desc;                       // descending

// functor
struct ByLength {
    bool operator()(const string& a, const string& b) const { return a.size() < b.size(); }
};
set<string, ByLength> byLen;

// lambda (C++20 can omit the decltype; before that, pass the lambda to the constructor)
auto cmp = [](const pair<int,int>& a, const pair<int,int>& b) { return a.second < b.second; };
set<pair<int,int>, decltype(cmp)> byValue(cmp);

// pair / tuple keys work out of the box in an ORDERED set (they have operator<)
set<pair<int,int>> points;
points.insert({2, 3});
```

> **The comparator also defines "equal".** Two elements `a`, `b` are treated as duplicates when neither `cmp(a,b)` nor `cmp(b,a)` is true. In `set<string, ByLength>` above, `"cat"` and `"dog"` are *the same element* — the second insert is silently ignored. Include every field that matters (use a tie-breaker, e.g. compare length, then the string itself).
>
> A comparator that is not a strict weak ordering — `<=` instead of `<`, or one that is not transitive — is undefined behaviour: crashes, duplicates, or lost elements.

### `unordered_set` keys

`unordered_set` needs a hash. `int` and `string` are built in; **`pair` is not**, and a struct needs both `operator==` and a hash functor:

```cpp
struct PairHash {
    size_t operator()(const pair<int,int>& p) const {
        return hash<long long>()(((long long)p.first << 32) ^ (unsigned int)p.second);
    }
};
unordered_set<pair<int,int>, PairHash> visited;
```

For grids it is simpler to encode the cell into one integer — `key = row * numCols + col` — and use `unordered_set<int>`. The same patterns are in [03-CPP-Map-Reference.md §9](03-CPP-Map-Reference.md#9-custom-keys).

---

## 10. Set Algebra

The `<algorithm>` set operations need **sorted ranges**, so they work on `set`, on a sorted `vector`, and **not** on `unordered_set`.

| Function | Result |
| --- | --- |
| `set_union` | elements in `a` or `b` |
| `set_intersection` | elements in both |
| `set_difference` | elements in `a` but not in `b` |
| `set_symmetric_difference` | elements in exactly one of them |
| `includes(a, b)` | `true` if every element of `b` is in `a` |

```cpp
set<int> a = {1, 2, 3, 4}, b = {3, 4, 5};

vector<int> out;                                                  // output into a vector
set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(out));   // {3, 4}

set<int> result;                                                  // output into a set
set_union(a.begin(), a.end(), b.begin(), b.end(), inserter(result, result.begin()));  // {1,2,3,4,5}

bool subset = includes(a.begin(), a.end(), b.begin(), b.end());   // false
```

Each call is O(|a| + |b|). Writing into a `set` needs `inserter(result, result.begin())`; `back_inserter` is only valid for containers with `push_back`, so it does **not** compile with a `set`.

For `unordered_set`, loop and test membership instead:

```cpp
unordered_set<int> common;
for (int x : smaller) if (larger.count(x)) common.insert(x);
```

---

## 11. Passing Sets to Functions

```cpp
void byValue(set<int> s);                 // COPIES every node - O(n), usually a mistake
void byRef(set<int>& s);                  // no copy, caller sees modifications
void byConstRef(const set<int>& s);       // no copy, read-only <- default choice for input
```

`find`, `count`, `lower_bound`, and `upper_bound` are all `const`, so read-only lookups work through a `const set&` with no workaround (unlike `map::operator[]`).

---

## 12. Complexity Summary

| Operation | `set` / `multiset` (tree) | `unordered_set` (hash) |
| --- | --- | --- |
| `insert`, `erase` (by key), `find`, `count` | O(log n) | average O(1), worst O(n) |
| `erase(iterator)` | O(1) amortised | O(1) average |
| `lower_bound` / `upper_bound` / `equal_range` | O(log n) | not available |
| Smallest / largest element | O(1) (`begin` / `rbegin`) | O(n) scan |
| Iteration | O(n), sorted | O(n), unspecified order |
| `clear` | O(n) | O(n) |
| `swap` | O(1) | O(1) |
| Memory per element | tree node (three pointers + colour + value) | bucket slot + chained node |

---

## 13. Common Pitfalls

1. **`ms.erase(x)` on a `multiset`.** Removes **all** copies. Erase one with `ms.erase(ms.find(x))`.
2. **Dereferencing `lower_bound` / `upper_bound` / `find` results without checking `end()`.** Undefined behaviour.
3. **`prev(it)` on `begin()`.** Undefined behaviour — guard with `it != s.begin()`.
4. **`std::lower_bound(s.begin(), s.end(), x)` instead of `s.lower_bound(x)`.** The free function is O(n) on a set.
5. **Trying to modify an element through an iterator.** Elements are `const`. Erase and re-insert (or `extract`).
6. **Comparator that conflates different elements.** The comparator defines equality — a length-only comparator drops strings of the same length.
7. **Using `<=` in a comparator.** Not a strict weak ordering; undefined behaviour.
8. **`pair` / struct in an `unordered_set` with no hash.** Won't compile. Use `set`, an encoded `int` key, or a custom hash.
9. **Assuming `unordered_set` iteration order is stable.** It isn't, even across runs on some implementations.
10. **Looking for `min` / `max` / floor / ceil on an `unordered_set`.** They need sorted order — use `set`.
11. **`back_inserter` with a `set` output.** Doesn't compile; use `inserter(result, result.begin())`.
12. **Running `set_union` / `set_intersection` on unsorted data or an `unordered_set`.** The result is garbage — both ranges must be sorted by the same ordering.
13. **Expecting `distance(s.begin(), it)` to be fast.** It is O(n) — a set has no rank query.
14. **Using a `set` just to deduplicate a `vector` once.** `sort` + `erase(unique(...))` avoids n node allocations.
15. **Erasing inside a range-`for`.** Invalidates the iterator — use `it = s.erase(it)` in an explicit loop.
16. **Passing a large set by value.** Silent O(n) copy of every node — take `const set<K>&`.

---

## 14. Idiom Cookbook

```cpp
// --- Deduplicate and sort in one step ---
set<int> uniq(v.begin(), v.end());
vector<int> sortedUnique(uniq.begin(), uniq.end());

// --- Dedupe a vector in place (no tree allocations) ---
sort(v.begin(), v.end());
v.erase(unique(v.begin(), v.end()), v.end());

// --- Seen-before check in one call ---
unordered_set<int> seen;
for (int x : nums) {
    if (!seen.insert(x).second) { /* duplicate */ }
}

// --- Contains-duplicate within distance k (sliding window of a set) ---
unordered_set<int> window;
for (int i = 0; i < n; i++) {
    if (i > k) window.erase(nums[i - k - 1]);
    if (!window.insert(nums[i]).second) return true;
}

// --- Longest consecutive sequence in O(n) ---
unordered_set<int> numSet(nums.begin(), nums.end());
int best = 0;
for (int x : numSet) {
    if (!numSet.count(x - 1)) {                // x starts a run only if x-1 is absent
        int len = 1;
        while (numSet.count(x + len)) len++;
        best = max(best, len);
    }
}

// --- Floor and ceil of x in a sorted set ---
auto ceilIt = s.lower_bound(x);                            // smallest >= x  (end() if none)
auto up = s.upper_bound(x);
int floorVal = (up == s.begin()) ? -1 : *prev(up);          // largest <= x

// --- Closest element to x ---
auto it = s.lower_bound(x);
int best = INT_MAX;
if (it != s.end()) best = *it;
if (it != s.begin() && (best == INT_MAX || x - *prev(it) <= best - x)) best = *prev(it);

// --- Pop the smallest / largest ---
int smallest = *s.begin();   s.erase(s.begin());
int largest  = *s.rbegin();  s.erase(prev(s.end()));

// --- Sliding-window maximum with a multiset (O(n log k)) ---
multiset<int> window;
for (int i = 0; i < n; i++) {
    window.insert(nums[i]);
    if (i >= k) window.erase(window.find(nums[i - k]));
    if (i >= k - 1) out.push_back(*window.rbegin());
}

// --- Visited cells of a grid ---
unordered_set<int> visited;
visited.insert(r * numCols + c);
if (visited.count(nr * numCols + nc)) { ... }

// --- Intersection of two sets ---
vector<int> common;
set_intersection(a.begin(), a.end(), b.begin(), b.end(), back_inserter(common));
```

---

## Related Notes

- [03-CPP-Map-Reference.md](03-CPP-Map-Reference.md) — `map` / `unordered_map`, hashing custom keys, ordered-vs-hashed trade-offs
- [08-CPP-Priority-Queue-Reference.md](08-CPP-Priority-Queue-Reference.md) — when only the min or max is needed, a heap is lighter than a `set` / `multiset`
- [07-CPP-Deque-Reference.md](07-CPP-Deque-Reference.md) — the deque behind the O(n) sliding-window maximum
- [../Module%2003-Arrays/02-Medium/10-longest_consecutive.cpp](../Module%2003-Arrays/02-Medium/10-longest_consecutive.cpp) — the `unordered_set` pattern from §14
- [../Module%2014-Binary%20Search%20Trees/](../Module%2014-Binary%20Search%20Trees/) — floor / ceil on a BST, the idea behind `lower_bound`
