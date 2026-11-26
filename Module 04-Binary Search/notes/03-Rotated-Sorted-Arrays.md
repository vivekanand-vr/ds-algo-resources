# Rotated Sorted Arrays — Find the Sorted Half

> Rotating a sorted array leaves **two sorted runs** glued together. Binary search still works because, around any `mid`, **at least one half is plainly sorted** — and a sorted half can be tested against `x` with two comparisons.

---

## Table of Contents

1. [What a Rotation Looks Like](#1-what-a-rotation-looks-like)
2. [The Key Observation](#2-the-key-observation)
3. [Search for a Target — Distinct Values](#3-search-for-a-target--distinct-values)
4. [Search With Duplicates](#4-search-with-duplicates)
5. [Find the Minimum](#5-find-the-minimum)
6. [How Many Rotations?](#6-how-many-rotations)
7. [Which Comparison When?](#7-which-comparison-when)
8. [Common Pitfalls](#8-common-pitfalls)
9. [Related Problems in This Module](#9-related-problems-in-this-module)

---

## 1. What a Rotation Looks Like

`{0, 1, 2, 4, 5, 6, 7}` rotated right by 4 becomes `{4, 5, 6, 7, 0, 1, 2}`:

```
idx:    0  1  2  3 | 4  5  6
value:  4  5  6  7 | 0  1  2
        └ run 1 ──┘ └ run 2 ┘      every element of run 1 is greater than every element of run 2
                    ▲
                    the minimum — the rotation point
```

- Rotating right `k` times puts the original first element at index `k`, so **the minimum sits at index `k`**. This is why "find the minimum" and "find the number of rotations" are the same search.
- `k = 0` (or `k = n`) means the array is not rotated at all — a single sorted run.

---

## 2. The Key Observation

Take any window `[low, high]` and `mid` inside it. The break (the drop from `7` to `0`) lies in one half only, so **the other half has no break and is sorted**.

```
{4, 5, 6, 7, 0, 1, 2}     low=0, mid=3, high=6
 └─ low..mid: 4 5 6 7 ─┘  arr[low] <= arr[mid]  -> NO break here, left half is sorted
                  └ mid..high: 7 0 1 2 ┘        (break is in the right half)
```

| Test | Meaning |
| --- | --- |
| `arr[low] <= arr[mid]` | `low..mid` has no break → **left half sorted** |
| otherwise | the break is in `low..mid` → **right half sorted** |

Once you know which half is sorted, a target is checked with its two endpoints:

```
left half sorted:   x belongs here  iff  arr[low] <= x <= arr[mid]      else it is in the right half
right half sorted:  x belongs here  iff  arr[mid] <= x <= arr[high]     else it is in the left half
```

This reduces the whole problem to: **identify the sorted half, test the bracket, discard one half**.

---

## 3. Search for a Target — Distinct Values

```cpp
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] == x) return mid;

    if (arr[mid] >= arr[low]) {                       // left half is sorted
        if (arr[low] <= x && x <= arr[mid]) high = mid - 1;   // x is bracketed by the sorted half
        else                                low  = mid + 1;
    } else {                                           // right half is sorted
        if (arr[mid] <= x && x <= arr[high]) low = mid + 1;
        else                                 high = mid - 1;
    }
}
return -1;
```

**Why `>=` and not `>`**: when `low == mid` (a window of one or two elements) the left "half" is a single element, which is trivially sorted. With `>` that case would be classified as "right half sorted", and the search would go wrong.

Trace — `arr = {4, 5, 6, 7, 0, 1, 2}`, `x = 0`:

| step | low | high | mid | `arr[mid]` | sorted half | decision |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 6 | 3 | 7 | left (`7 >= 4`) | `0` not in `[4, 7]` → `low = 4` |
| 2 | 4 | 6 | 5 | 1 | left (`1 >= 0`) | `0` in `[0, 1]` → `high = 4` |
| 3 | 4 | 4 | 4 | 0 | — | `arr[mid] == x` → return `4` |

`O(log n)` time, `O(1)` space. The only change from a plain binary search is *which comparison decides the direction*.

→ [09-search_in_rotated_sorted.cpp](../01-BS%20on%201D%20Arrays/09-search_in_rotated_sorted.cpp)

---

## 4. Search With Duplicates

Duplicates break the observation in one specific situation: if `arr[low] == arr[mid] == arr[high]`, you **cannot tell which half is sorted**.

```
{3, 1, 2, 3, 3, 3, 3}   low=0 mid=3 high=6      arr[0] = arr[3] = arr[6] = 3
                         is the break to the left of mid, or to the right?  Both are possible.
```

The fix is to **shrink both ends by one**:

```cpp
else if (arr[low] == arr[mid] && arr[mid] == arr[high]) {
    low++;
    high--;                      // both ends equal arr[mid], which has already been rejected as x
}
```

This is safe: `arr[mid] != x` was just established, and both endpoints equal `arr[mid]`, so neither can be the target. The remaining branches are unchanged.

```
x = 2, arr = {3, 1, 2, 3, 3, 3, 3}
  low=0 high=6 mid=3 : 3,3,3 all equal    -> low=1, high=5
  low=1 high=5 mid=3 : arr[3]=3 >= arr[1]=1 -> left half [1,2,3] sorted; 2 in [1,3] -> high=2
  low=1 high=2 mid=1 : 1 != 2, left sorted;  2 not in [1,1] -> low=2
  low=2 high=2 mid=2 : arr[2] == 2  -> true
```

Cost: `O(log n)` normally, but **`O(n)` in the worst case** — `{1, 1, 1, 1, 1}` with `x = 2` shrinks by only one element on each side per iteration, so there are `n / 2` iterations. No algorithm can do better here: a single different element could be hiding anywhere.

Because indices are no longer meaningful with duplicates (several equal values), the problem asks only for `true` / `false`.

→ [10-search_in_rotated_sorted_II.cpp](../01-BS%20on%201D%20Arrays/10-search_in_rotated_sorted_II.cpp)

---

## 5. Find the Minimum

The minimum is the **start of the second run** — the one element smaller than its predecessor. The predicate to binary search on:

> compare `arr[mid]` with `arr[high]`

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] > arr[high]) low = mid + 1;     // mid is in the high run; the break is right of it
    else                      high = mid;        // mid..high is sorted; mid itself may be the minimum
}
return arr[low];
```

Why compare with **`high`**, not `low`?

| Compare with | Problem |
| --- | --- |
| `arr[high]` | `arr[mid] > arr[high]` ⇒ mid is in the high run ⇒ min is strictly right. `arr[mid] <= arr[high]` ⇒ `mid..high` is sorted ⇒ min is at `mid` or left. **Never ambiguous.** |
| `arr[low]` | `arr[mid] >= arr[low]` is true both when `low..mid` is in the high run *and* when the whole array is unrotated — the two cases need opposite moves. |

This is Template B ([01 §3](01-Binary-Search-Fundamentals.md#3-the-three-loop-templates)): `high = mid` keeps the possible answer, and the loop ends with `low == high` on the minimum.

Trace — `arr = {4, 5, 6, 7, 0, 1, 2}`:

| low | high | mid | `arr[mid]` vs `arr[high]` | move |
| --- | --- | --- | --- | --- |
| 0 | 6 | 3 | `7 > 2` | `low = 4` |
| 4 | 6 | 5 | `1 > 2`? no | `high = 5` |
| 4 | 5 | 4 | `0 > 1`? no | `high = 4` |
| 4 | 4 | — | stop | `arr[4] = 0` |

### Alternative: record the minimum of each sorted half

```cpp
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[low] <= arr[high]) { ans = min(ans, arr[low]); break; }   // the whole range is sorted
    if (arr[low] <= arr[mid])  { ans = min(ans, arr[low]); low = mid + 1; }   // left sorted: its min is arr[low]
    else                       { ans = min(ans, arr[mid]); high = mid - 1; } // right sorted: its min is arr[mid]
}
```

Same `O(log n)`. It mirrors the "identify the sorted half" idea from the target search — useful for seeing the two problems as one family — but the `arr[mid]` vs `arr[high]` form is shorter.

→ [11-find_minimum_in_rotated_sorted.cpp](../01-BS%20on%201D%20Arrays/11-find_minimum_in_rotated_sorted.cpp)

*(With duplicates, `arr[mid] == arr[high]` is ambiguous in the same way as §4; the usual fix is `high--` in that case. This module's files assume distinct values for the minimum.)*

---

## 6. How Many Rotations?

The array was rotated **right** `k` times, so `k` is the **index of the minimum**. Same search, but return the *index* rather than the value:

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;
    if (arr[low] < arr[high]) return low;       // no break in this range: its first element is the minimum
    else if (arr[mid] < arr[low]) high = mid;   // mid fell below arr[low]: the break is at or before mid
    else                          low = mid + 1;// mid still in the higher run: the break is after it
}
return low;
```

The early exit `arr[low] < arr[high]` handles the already-sorted array (answer `0`) and any sub-range the search has narrowed to the sorted run. An equivalent version compares `arr[mid]` with `arr[high]` exactly as in §5.

| Array | Minimum at | Rotations `k` |
| --- | --- | --- |
| `{1, 2, 3, 4, 5}` | index 0 | 0 |
| `{5, 1, 2, 3, 4}` | index 1 | 1 |
| `{15, 18, 2, 3, 6, 12}` | index 2 | 2 |
| `{4, 5, 6, 7, 0, 1, 2}` | index 4 | 4 |

→ [13-find_kth_rotation.cpp](../01-BS%20on%201D%20Arrays/13-find_kth_rotation.cpp)

---

## 7. Which Comparison When?

```
Looking for a TARGET in a rotated array?
+-- distinct values      -> find the sorted half (arr[low] <= arr[mid]), bracket test   [§3]
+-- duplicates possible  -> same, plus shrink both ends when low = mid = high values    [§4]

Looking for the MINIMUM (value or index)?
+-- compare arr[mid] with arr[high]
|     greater  -> low = mid + 1       not greater -> high = mid                          [§5]
+-- need the number of right rotations -> it is the minimum's index                      [§6]
```

---

## 8. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| `arr[mid] > arr[low]` for "left sorted" | fails on 1–2 element windows | use `>=` / `<=` so `low == mid` counts as sorted |
| Strict bracket test (`<`) | misses `x` when it equals an endpoint | use `<=` on both sides (`arr[low] <= x && x <= arr[mid]`) |
| Comparing with `arr[low]` to find the minimum | wrong on unrotated or nearly-unrotated inputs | compare with `arr[high]` |
| `high = mid - 1` while finding the minimum | skips the answer when `mid` is the minimum | `high = mid` |
| Using the distinct-values search on arrays with duplicates | infinite loop or wrong `false` | add the equal-three shrink step |
| Expecting `O(log n)` with duplicates | `O(n)` worst case | accept it; it is inherent |
| Returning the value when the index is asked (or vice versa) | off | minimum value = `arr[low]`; rotations = `low` |

---

## 9. Related Problems in This Module

| Problem | Core idea | Complexity |
| --- | --- | --- |
| [09 Search in rotated sorted array](../01-BS%20on%201D%20Arrays/09-search_in_rotated_sorted.cpp) | identify the sorted half, bracket test | `O(log n)` |
| [10 Search in rotated sorted array II](../01-BS%20on%201D%20Arrays/10-search_in_rotated_sorted_II.cpp) | same + shrink ends on a tie | `O(log n)`, worst `O(n)` |
| [11 Find minimum in rotated sorted array](../01-BS%20on%201D%20Arrays/11-find_minimum_in_rotated_sorted.cpp) | compare with `arr[high]` | `O(log n)` |
| [13 Find the k-th rotation](../01-BS%20on%201D%20Arrays/13-find_kth_rotation.cpp) | index of the minimum | `O(log n)` |

Next: [Implicit Monotonic Conditions](04-Implicit-Monotonic-Conditions.md).
