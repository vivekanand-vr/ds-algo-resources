# Implicit Monotonic Conditions — Binary Search Without a Sorted Array

> Peak element, single element in a pair-sorted array and the k-th missing number do not look like binary-search problems: the array is not sorted by value.
> Each one hides a **monotonic condition** — a slope, an alignment, a running count. Find it and the loop is the standard Template B.

---

## Table of Contents

1. [The Question to Ask](#1-the-question-to-ask)
2. [Peak Element — the Slope](#2-peak-element--the-slope)
3. [Single Element in a Sorted Array — the Pair Alignment](#3-single-element-in-a-sorted-array--the-pair-alignment)
4. [K-th Missing Positive — the Gap Count](#4-k-th-missing-positive--the-gap-count)
5. [Side by Side](#5-side-by-side)
6. [Common Pitfalls](#6-common-pitfalls)
7. [Related Problems in This Module](#7-related-problems-in-this-module)

---

## 1. The Question to Ask

Binary search needs a yes/no test at `mid` that tells you **which side contains the answer**. If the array is not sorted, ask:

> *Is there some quantity, computed at `mid` in `O(1)`, that is already known to behave like `false false … true true`, or that points toward the answer?*

| Problem | Quantity computed at `mid` | What it tells you |
| --- | --- | --- |
| Peak element | `arr[mid]` vs `arr[mid + 1]` | going uphill → a peak lies right; downhill → at `mid` or left |
| Single element | whether `mid`'s pair is still aligned | aligned → single is right; broken → at `mid` or left |
| K-th missing | `arr[mid] - (mid + 1)` | numbers missing before `arr[mid]`; compare with `k` |

---

## 2. Peak Element — the Slope

A **peak** is strictly greater than both neighbours; the ends have an imaginary `-∞` neighbour. Adjacent elements are never equal. Return **any** peak.

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] < arr[mid + 1]) low = mid + 1;   // uphill to the right: a peak is somewhere past mid
    else                         high = mid;      // downhill to the right: mid or something left is a peak
}
return low;
```

**Why a peak must exist on the uphill side.** If `arr[mid] < arr[mid + 1]`, start at `mid + 1` and keep walking right while the values rise. The walk must stop — either at a descent (that element is a peak) or at the last index, whose right neighbour is `-∞` (a peak). So a peak is guaranteed in `(mid, high]`. The same argument works to the left when the slope is downhill: `arr[mid] > arr[mid + 1]` means `mid` already beats its right neighbour, so `mid` itself or a peak further left qualifies.

**No out-of-range read:** the loop runs only while `low < high`, so `mid < high <= n - 1` and `mid + 1` is always valid.

```
arr = {1, 2, 1, 3, 5, 6, 4}
low=0 high=6 mid=3: 3 < 5 -> low=4
low=4 high=6 mid=5: 6 < 4? no -> high=5
low=4 high=5 mid=4: 5 < 6 -> low=5
low=5=high -> index 5 (value 6)   (index 1, value 2, is also a valid answer)
```

The boundary cases fall out with no code: a strictly rising array walks `low` to `n - 1`; a strictly falling one pulls `high` to `0`.

The linear alternative returns the index of the first descent (`arr[i] > arr[i+1]`) or `n - 1`; `O(n)`, simpler, and a good cross-check.

→ [14-find_peak_element.cpp](../01-BS%20on%201D%20Arrays/14-find_peak_element.cpp)

---

## 3. Single Element in a Sorted Array — the Pair Alignment

Every value appears **twice** except one; the array is sorted so equal values are adjacent. Find the single value in `O(log n)` and `O(1)` space. (`n` is odd.)

Before the single element, each pair starts at an **even** index; after it, every pair is shifted and starts at an **odd** index:

```
idx:   0  1  2  3  4  5  6  7  8
val:   1  1  2  3  3  4  4  8  8
       └──┘  ↑  └──┘  └──┘  └──┘
      pair   single   pairs now start at ODD indices (3,4) (5,6) (7,8)
      at 0,1  at 2
```

So at an **even** `mid`:

- `arr[mid] == arr[mid + 1]` → the pair is still aligned → the single element is **to the right**
- otherwise → alignment already broken → the single element is at `mid` or **to the left**

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;
    if (mid & 1) mid--;                              // snap to an even index, where a pair should start
    if (mid < n - 1 && arr[mid] == arr[mid + 1]) low = mid + 2;   // intact pair: skip past it
    else                                         high = mid;      // broken: single is at mid or left
}
return arr[low];
```

`mid` is snapped *down* to an even index so the check is always "does the pair starting here still exist?". `low = mid + 2` skips the whole pair.

### The XOR trick

`mid ^ 1` is the **partner index** a correctly-aligned pair would use: for even `mid` it is `mid + 1`, for odd `mid` it is `mid - 1`.

```cpp
while (low < high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] == arr[mid ^ 1]) low = mid + 1;   // mid is correctly paired: single is to the right
    else                          high = mid;
}
return arr[low];
```

No snapping, no parity `if`. Both versions are `O(log n)` time, `O(1)` space.

**The full-array alternatives:** XOR of all elements gives the single value in `O(n)` — correct, but it ignores sortedness, which is the whole reason a `log` solution exists.

→ [12-single_element_in_sorted.cpp](../01-BS%20on%201D%20Arrays/12-single_element_in_sorted.cpp)

---

## 4. K-th Missing Positive — the Gap Count

> `arr` is strictly increasing positive integers; return the `k`-th positive integer **not** in `arr`.

**The monotone quantity.** If the array were complete (`1, 2, 3, …`), `arr[i]` would be `i + 1`. So

```
missing(i) = arr[i] - (i + 1)       = how many positive numbers are missing BEFORE arr[i]
```

and `missing(i)` is **non-decreasing** in `i` (it never goes down: each step the gap either stays or grows). A non-decreasing sequence is exactly what binary search needs.

```
arr     = {2, 3, 4, 7, 11}
i+1     =  1  2  3  4  5
missing =  1  1  1  3  6          <- non-decreasing
```

Find the first index where `missing(i) >= k`:

```cpp
while (low <= high) {
    int mid = low + (high - low) / 2;
    int missing = arr[mid] - (mid + 1);
    if (missing < k) low = mid + 1;     // not enough gaps yet: answer is further right
    else             high = mid - 1;    // k or more gaps already: answer is to the left
}
return low + k;
```

**Why `low + k`.** After the loop, `low` is the first index with `missing >= k` (or `n`), so `high = low - 1` is the last element with fewer than `k` gaps before it. The answer lies in the gap *after* `arr[high]`, exactly `k - missing(high)` steps beyond it:

```
answer = arr[high] + (k - missing(high))
       = arr[high] + k - (arr[high] - (high + 1))
       = k + high + 1
       = k + low
```

It also covers `high = -1` (the answer precedes every element): `low = 0` gives `k`. And `low = n` (every gap is below `k`): the answer is past the last element, `n + k`.

```
arr = {2, 3, 4, 7, 11}, k = 5
missing = 1 1 1 3 6;  first index with missing >= 5 is 4  ->  answer = 4 + 5 = 9
(the missing numbers are 1, 5, 6, 8, 9, 10, 12 ... — the 5th is 9)
```

`O(log n)` — against `O(n)` for walking the array and counting gaps. It never builds the list of missing numbers.

→ [07-kth_missing_positive_number.cpp](../03-BS%20on%20Answers/07-kth_missing_positive_number.cpp)

*(This file lives in the "BS on Answers" folder, because the answer is computed from an index rather than found at one — but the condition is monotone over the **index**, so it is covered here as well as in [05](05-Binary-Search-on-Answers.md).)*

---

## 5. Side by Side

| Problem | Search over | Monotone quantity | Update when "go right" | Update otherwise | Answer after loop |
| --- | --- | --- | --- | --- | --- |
| Peak element | indices | `arr[mid] < arr[mid+1]` | `low = mid + 1` | `high = mid` | `low` (the index) |
| Single element | indices | pair at `mid` is aligned | `low = mid + 2` / `mid + 1` | `high = mid` | `arr[low]` |
| K-th missing | indices | `arr[mid] - (mid+1) < k` | `low = mid + 1` | `high = mid - 1` | `low + k` |

The first two are Template B (`low < high`, converge to the answer). The third is Template A, where the answer is **computed from** `low` after the loop rather than read from the array.

---

## 6. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Reading `arr[mid + 1]` with `low <= high` in peak search | out-of-range at `mid == n - 1` | loop on `low < high` |
| `high = mid - 1` in peak / single-element search | can skip the answer | `high = mid` — `mid` may be it |
| Not snapping `mid` to even in the single-element search | pair check on an odd index reads the wrong partner | `if (mid & 1) mid--` or use `mid ^ 1` |
| Assuming `n` is even | the single element breaks the pairing | `n` is odd by construction |
| Using `arr[mid]` instead of `arr[mid] - (mid+1)` for k-th missing | no monotone condition to search on | the *gap count* is monotone, the value is not |
| Returning `arr[low]` for k-th missing | index out of range when `low == n` | return `low + k` |
| Expecting a unique answer for peak | returns *a* peak | the problem accepts any |

---

## 7. Related Problems in This Module

| Problem | Hidden condition |
| --- | --- |
| [14 Find peak element](../01-BS%20on%201D%20Arrays/14-find_peak_element.cpp) | slope: `arr[mid]` vs `arr[mid + 1]` |
| [12 Single element in a sorted array](../01-BS%20on%201D%20Arrays/12-single_element_in_sorted.cpp) | pair alignment: `mid` even and `arr[mid] == arr[mid + 1]` |
| [07 K-th missing positive number](../03-BS%20on%20Answers/07-kth_missing_positive_number.cpp) | gap count: `arr[mid] - (mid + 1)` |
| [04 Find peak element II](../02-BS%20on%202D%20Arrays/04-find_peak_element_II.cpp) | the same slope idea in 2D — see [06](06-BS-on-2D-and-Two-Arrays.md) |

Next: [Binary Search on Answers](05-Binary-Search-on-Answers.md).
