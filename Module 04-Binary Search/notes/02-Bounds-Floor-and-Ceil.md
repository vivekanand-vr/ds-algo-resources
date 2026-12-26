# Bounds, Floor and Ceil — One Search, Many Answers

> **Lower bound** and **upper bound** are the two primitive searches. Floor, ceil, insert position, first/last occurrence and occurrence count are all just *one or two* of them, with a small adjustment.

---

## Table of Contents

1. [The Two Primitives](#1-the-two-primitives)
2. [Everything Derived From Them](#2-everything-derived-from-them)
3. [First and Last Occurrence](#3-first-and-last-occurrence)
4. [Counting Occurrences](#4-counting-occurrences)
5. [Search Insert Position](#5-search-insert-position)
6. [Floor and Ceil — Two Conventions](#6-floor-and-ceil--two-conventions)
7. [Floor and Ceil as Values, in One Pass](#7-floor-and-ceil-as-values-in-one-pass)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. The Two Primitives

For a sorted array and a value `x`:

| Name | Definition | `P(i)` that flips | Returns |
| --- | --- | --- | --- |
| **lower bound** `lb(x)` | first index with `arr[i] >= x` | `arr[i] >= x` | `n` if every element is `< x` |
| **upper bound** `ub(x)` | first index with `arr[i] > x` | `arr[i] > x` | `n` if every element is `<= x` |

```cpp
// lower bound
int low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] < x) low = mid + 1;
    else              high = mid - 1;     // mid may itself be the answer, so it is not skipped over
}
return low;                               // never -1: on a miss it is where x would be inserted
```

The upper bound is identical with `arr[mid] <= x` in place of `arr[mid] < x`. The *only* difference between the two is whether an element **equal to `x`** counts as "too small" (upper) or "big enough" (lower).

```
arr = {5, 7, 7, 8, 8, 10}    idx   0  1  2  3  4  5
                                   5  7  7  8  8  10

lb(8) = 3   (first 8)          ub(8) = 5   (first element > 8, i.e. just past the last 8)
lb(7) = 1                      ub(7) = 3
lb(6) = 1   (6 absent)         ub(6) = 1   (equal: no element is 6)
lb(11) = 6 = n                 ub(11) = 6 = n
```

When `x` is absent, `lb(x) == ub(x)` — an empty range.

---

## 2. Everything Derived From Them

| You want | Formula | Why |
| --- | --- | --- |
| first index of `x` | `lb(x)` (if `arr[lb] == x`) | first element `>= x` is `x` itself when present |
| last index of `x` | `ub(x) - 1` | one before the first element `> x` |
| **count** of `x` | `ub(x) - lb(x)` | the width of the block of `x`s |
| insert position of `x` | `lb(x)` | first slot that keeps order |
| index of **floor** (largest `<= x`) | `ub(x) - 1` | last element not exceeding `x` |
| index of **ceil**, `>= x` convention | `lb(x)` | first element not below `x` |
| index of **strict ceil** (smallest `> x`) | `ub(x)` | first element exceeding `x` |
| number of elements `< x` | `lb(x)` | everything before the first `>= x` |
| number of elements `<= x` | `ub(x)` | everything before the first `> x` |

For **integers**, `ub(x) == lb(x + 1)`, which lets one function serve both — that is exactly what [07](../01-BS%20on%201D%20Arrays/07-first_last_position_in_sorted.cpp) and [08](../01-BS%20on%201D%20Arrays/08-count_occurences_in_sorted_array.cpp) do. It does not work for doubles, and it overflows when `x == INT_MAX`.

---

## 3. First and Last Occurrence

```cpp
int first = lowerBound(nums, target);
int last  = lowerBound(nums, target + 1) - 1;       // one before the first element > target
if (first < n && nums[first] == target) return {first, last};
return {-1, -1};
```

The final `if` matters: on an **absent** target the two bounds coincide, which leaves `last = first - 1` — a *backwards* range that looks plausible. Always verify `nums[first] == target` (and `first < n`) before trusting the result.

Two binary searches, `O(log n)` total — compared with one search followed by a linear walk outward, which degrades to `O(n)` on an array full of `target`.

→ [07-first_last_position_in_sorted.cpp](../01-BS%20on%201D%20Arrays/07-first_last_position_in_sorted.cpp)

---

## 4. Counting Occurrences

```cpp
return lowerBound(nums, target + 1) - lowerBound(nums, target);
```

`(# elements <= target) - (# elements < target) = (# elements == target)`.

**No presence check is needed**: when `target` is absent both bounds are equal and the difference is already `0`. That is the cleaner twin of §3 — counting needs only the *width*, never the position.

→ [08-count_occurences_in_sorted_array.cpp](../01-BS%20on%201D%20Arrays/08-count_occurences_in_sorted_array.cpp)

---

## 5. Search Insert Position

> Return the index of `target`, or where it would be inserted to keep the array sorted.

This **is** the lower bound. The file returns early on an exact match and otherwise records `ans = mid + 1` each time `nums[mid] < t`:

```cpp
if (nums[mid] == t) return mid;
else if (nums[mid] < t) { l = mid + 1; ans = l; }    // insert position is just after mid
else                      h = mid - 1;               // insert position is at or before mid
```

`ans` always equals the current `low`, so the loop is the lower-bound loop with an early exit; the returned value is the same.

→ [03-search_insert_position.cpp](../01-BS%20on%201D%20Arrays/03-search_insert_position.cpp)

---

## 6. Floor and Ceil — Two Conventions

A **near-miss** search: no exact hit is required, you want the *closest qualifying element*. The qualifying probe is only "best so far" — record it and keep shrinking (see [01 §6](01-Binary-Search-Fundamentals.md#6-exact-search-vs-near-miss-search)).

### Floor — largest element `<= x`

```cpp
int lowb = -1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] <= x) { lowb = mid; low = mid + 1; }   // qualifies; a larger one may be right of it
    else                 high = mid - 1;                // too big, and so is everything right of it
}
return lowb;
```

This equals `ub(x) - 1`. Starting `lowb` at `-1` makes "no floor exists" return `-1` with no special case.

→ [02-find_floor.cpp](../01-BS%20on%201D%20Arrays/02-find_floor.cpp)

### Ceil — mirror image

```cpp
int highb = -1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] < x) low = mid + 1;
    else              { highb = mid; high = mid - 1; } // qualifies; a smaller one may be left of it
}
return highb;
```

**Watch the convention.** The branch is `arr[mid] < x`, so an element *equal* to `x` lands on the ceil side and is recorded: when `x` is present it is its own ceil. This is the usual definition, "smallest element `>= x`", and the result is `lb(x)`. Writing `arr[mid] <= x` instead gives the **strict** ceil, the smallest element `> x`, which is `ub(x)`.

| Convention | Equal elements | Branch condition | Equals |
| --- | --- | --- | --- |
| ceil `>= x` (usual, this file) | belong to the ceil side | `arr[mid] < x` → go right | `lb(x)` |
| strict ceil `> x` | belong to the floor side | `arr[mid] <= x` → go right | `ub(x)` |

For `x = 5` in `{1,2,8,10,11,12,19}` both give index `2`. They differ only when `x` is **present**: `x = 8` → `lb` gives index `2` (value 8), the strict version gives index `3` (value 10). The two differ by one comparison, so read the problem statement to see which one is wanted.

→ [06-find_ceil.cpp](../01-BS%20on%201D%20Arrays/06-find_ceil.cpp)

### Floor and ceil are mirror images

```
arr[mid] <= x : record floor candidate, move RIGHT  (better floor, if any, is larger = further right)
arr[mid] >  x : record ceil  candidate, move LEFT   (better ceil, if any, is smaller = further left)
```

Each recorded candidate only ever improves, because the move that follows it is toward the better side.

---

## 7. Floor and Ceil as Values, in One Pass

When the problem wants the **values** `{floor, ceil}` of a sorted array, both searches share the same probes, so run **one** search:

```cpp
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] == x) return {x, x};          // distance zero on both sides - nothing can beat it
    else if (arr[mid] < x) { floorVal = arr[mid]; low = mid + 1; }
    else                   { ceilVal  = arr[mid]; high = mid - 1; }
}
return {floorVal, ceilVal};                    // each still -1 if never recorded
```

Two different branches update two different candidates, and no probe is ever asked to update both. The equal case is the **only** place an early return is justified: an exact hit is simultaneously the largest `<= x` and the smallest `>= x`.

→ [05-find_floor_and_ceil.cpp](../01-BS%20on%201D%20Arrays/05-find_floor_and_ceil.cpp)

### The unsorted version is a scan, not a search

With no ordering, no probe proves anything about a half, so **every element must be read** — `O(n)` is a hard lower bound for a single query.

```cpp
for (int num : arr) {
    if (num <= x && (!hasFloor || num > floorVal)) { floorVal = num; hasFloor = true; }
    if (num >= x && (!hasCeil  || num < ceilVal))  { ceilVal  = num; hasCeil  = true; }
}
```

Sorting first costs `O(n log n)` — worse for one query, better only when **many** queries hit the same array.

→ [04-find_floor_and_ceil_unsorted.cpp](../01-BS%20on%201D%20Arrays/04-find_floor_and_ceil_unsorted.cpp)

---

## 8. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Trusting `last = ub - 1` on an absent target | returns `{first, first-1}` | check `nums[first] == target` |
| `lb(target + 1)` with `target == INT_MAX` | overflow | separate `upperBound`, or `long long` |
| Using `-1` as "unset" in the **unsorted** scan | wrong floor/ceil when the array contains `-1` | separate `hasFloor` / `hasCeil` flags; use `-1` only in the *returned* value |
| Returning on the first qualifying probe in floor/ceil | returns *a* floor, not the *largest* one | record and keep searching |
| Mixing the two ceil conventions | off by one exactly when `x` is present | write the examples with `x` present, and decide `<` vs `<=` from them |
| `lb(x + 1)` trick on doubles | wrong | write a real `upperBound` |
| Reading `arr[lb]` when `lb == n` | out of bounds | test `lb < n` first |

Why `-1` as the unset marker fails: on `{-1, -3}` with `x = 5`, the floor is `-1` (the larger of the two). After reading `-1`, a test like `floorVal == -1` to mean "nothing recorded yet" treats that real floor as unset, so `-3` overwrites it and the scan returns `-3`. A boolean flag has no such ambiguity.

---

## 9. Related Problems in This Module

| Problem | Reduces to |
| --- | --- |
| [02 Find floor](../01-BS%20on%201D%20Arrays/02-find_floor.cpp) | `ub(x) - 1`, recorded-candidate form |
| [03 Search insert position](../01-BS%20on%201D%20Arrays/03-search_insert_position.cpp) | `lb(x)` |
| [04 Floor and ceil (unsorted)](../01-BS%20on%201D%20Arrays/04-find_floor_and_ceil_unsorted.cpp) | linear scan |
| [05 Floor and ceil (sorted)](../01-BS%20on%201D%20Arrays/05-find_floor_and_ceil.cpp) | one search, two candidates |
| [06 Find ceil](../01-BS%20on%201D%20Arrays/06-find_ceil.cpp) | ceil `>= x` = `lb(x)`, recorded-candidate form |
| [07 First and last position](../01-BS%20on%201D%20Arrays/07-first_last_position_in_sorted.cpp) | `lb(x)` and `lb(x + 1) - 1` |
| [08 Count occurrences](../01-BS%20on%201D%20Arrays/08-count_occurences_in_sorted_array.cpp) | `lb(x + 1) - lb(x)` |

Next: [Rotated Sorted Arrays](03-Rotated-Sorted-Arrays.md).
