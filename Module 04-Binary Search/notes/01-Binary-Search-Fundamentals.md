# Binary Search Fundamentals — The Complete Reference

> Throw away half of the remaining candidates with every comparison.
> Binary search is not really about sorted arrays — it is about a **monotonic yes/no question** over an ordered space, where the answer flips from *no* to *yes* exactly once.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [The One Question Behind Every Binary Search](#2-the-one-question-behind-every-binary-search)
3. [The Three Loop Templates](#3-the-three-loop-templates)
4. [Why the Template-A Loop Ends With `low` on the Boundary](#4-why-the-template-a-loop-ends-with-low-on-the-boundary)
5. [Choosing `mid`: Overflow and Infinite Loops](#5-choosing-mid-overflow-and-infinite-loops)
6. [Exact Search vs Near-Miss Search](#6-exact-search-vs-near-miss-search)
7. [Choosing the Search Space](#7-choosing-the-search-space)
8. [Complexity](#8-complexity)
9. [When Binary Search Does NOT Apply](#9-when-binary-search-does-not-apply)
10. [Common Pitfalls](#10-common-pitfalls)
11. [Related Problems in This Module](#11-related-problems-in-this-module)

---

## 1. The Core Idea

Searching for `x` in a sorted array of a million elements needs at most **20 comparisons**, because each probe of the middle element settles a whole half:

```
arr = [ 2  5  8  12  16  23  38  56  72  91 ]     target = 23
        L                  M                H       arr[M] = 16 < 23  -> everything left of M is too small
                           L        M       H       arr[M] = 56 > 23  -> everything right of M is too big
                           L  M  H                  arr[M] = 23       -> found
```

The key step is a *proof by one comparison*: "`arr[mid] < target` and the array is sorted, so every element at or before `mid` is also `< target`". One comparison eliminates `n / 2` candidates without looking at them.

---

## 2. The One Question Behind Every Binary Search

Every problem in this module can be restated as:

> There is a predicate `P(i)` over an ordered range that is `false false false … true true true`. Find the **first `true`** (or, equivalently, the last `false`).

| Problem | What `P(i)` is | Where it flips |
| --- | --- | --- |
| Find `x` / lower bound | `arr[i] >= x` | first index not smaller than `x` |
| First position of `x` | `arr[i] >= x` | same predicate, then verify `arr[i] == x` |
| Insert position | `arr[i] >= x` | same |
| Minimum in rotated array | `arr[i] <= arr[last]` | the rotation point |
| Peak element | `arr[i] > arr[i+1]` | first descent |
| Kth missing positive | `arr[i] - (i+1) >= k` | first index with enough gaps before it |
| Koko / ship / painters | `feasible(capacity)` | smallest capacity that works |
| `sqrt(x)` | `mid * mid > x` | first value whose square overshoots |

If you can write the predicate and argue it is monotone, the loop is mechanical. **Most of the difficulty in this module is finding the predicate, not writing the loop.**

---

## 3. The Three Loop Templates

### Template A — `while (low <= high)`, move past `mid` on both sides

```cpp
int low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (/* mid is too small */) low = mid + 1;
    else                        high = mid - 1;
}
// low = first index where the predicate is true, high = low - 1
```

`mid` is thrown away on *both* branches, so the range shrinks every iteration. Use it for:

- **exact search** — return from inside the loop on a hit ([01-binary_search.cpp](../01-BS%20on%201D%20Arrays/01-binary_search.cpp))
- **boundary search** — return `low` (or `high`) after the loop ([07-first_last_position_in_sorted.cpp](../01-BS%20on%201D%20Arrays/07-first_last_position_in_sorted.cpp), [08-count_occurences_in_sorted_array.cpp](../01-BS%20on%201D%20Arrays/08-count_occurences_in_sorted_array.cpp))
- **candidate recording** — save `mid` when it qualifies, then keep searching ([02-find_floor.cpp](../01-BS%20on%201D%20Arrays/02-find_floor.cpp), [06-find_ceil.cpp](../01-BS%20on%201D%20Arrays/06-find_ceil.cpp))

### Template B — `while (low < high)`, keep `mid` when it might be the answer

```cpp
int low = 0, high = n - 1;
while (low < high) {
    int mid = low + (high - low) / 2;
    if (/* answer is strictly right of mid */) low = mid + 1;
    else                                        high = mid;     // mid itself may be the answer
}
return low;      // low == high: the one candidate left
```

The range closes down to a **single element**, which *is* the answer — no post-processing, no "was it found?" flag. Use it whenever the answer is guaranteed to exist inside the range:

- minimum of a rotated array ([11](../01-BS%20on%201D%20Arrays/11-find_minimum_in_rotated_sorted.cpp), [13](../01-BS%20on%201D%20Arrays/13-find_kth_rotation.cpp))
- peak, single element ([14](../01-BS%20on%201D%20Arrays/14-find_peak_element.cpp), [12](../01-BS%20on%201D%20Arrays/12-single_element_in_sorted.cpp))
- almost every "smallest feasible value" problem in [03-BS on Answers](../03-BS%20on%20Answers/) — see [05](05-Binary-Search-on-Answers.md)

### Template C — real-valued answers

```cpp
double low = 0, high = maxValue;
while (high - low > 1e-6) {
    double mid = low + (high - low) / 2;
    if (feasible(mid)) high = mid;
    else               low = mid;          // no +1 / -1: the space is continuous
}
return high;
```

A real interval never runs out of values, so the loop runs until the range is narrower than the required tolerance. Used once in this module: [12-minimize_max_distance_to_gas_station.cpp](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp).

### Choosing between A and B

| Question | Answer → template |
| --- | --- |
| Does the answer always exist inside `[low, high]`? | yes → **B** (it converges to it) |
| Might the target be absent (return `-1` / `false`)? | yes → **A** (exit on hit, or inspect after) |
| Do I need to *record* a near-miss value? | **A** with a candidate variable |
| Is the search space real-valued? | **C** |

Both are correct for boundary problems; B is shorter, A is more familiar. Pick one per problem and keep the pairing of condition and update consistent.

---

## 4. Why the Template-A Loop Ends With `low` on the Boundary

Take the lower-bound loop:

```cpp
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] < x) low = mid + 1;
    else              high = mid - 1;
}
return low;
```

**Invariant (true before every iteration):**

- every index `< low` holds a value `< x`
- every index `> high` holds a value `>= x`

Both branches preserve it (`arr[mid] < x` justifies moving `low` past `mid`; otherwise `mid` and everything right of it is `>= x`, justifying `high = mid - 1`). The loop stops when `low > high`, which — because the range shrinks by at least one each time — happens with `low = high + 1`. At that point the two invariants meet: everything before `low` is `< x`, everything from `low` on is `>= x`. So **`low` is the first index with `arr[i] >= x`**, i.e. exactly the lower bound, and `high = low - 1` is the last index with `arr[i] < x`.

This is why `return low` works even when `x` is absent: it is where `x` would be inserted. It is also why you must never `return -1` after such a loop — `low` is always a meaningful answer in `[0, n]`.

---

## 5. Choosing `mid`: Overflow and Infinite Loops

### 5.1 Overflow

```cpp
int mid = (low + high) / 2;            // low + high can exceed INT_MAX -> undefined behaviour
int mid = low + (high - low) / 2;      // high - low is always safe
```

Every file in this module uses the second form. The same care applies to the *values* you compute:

| Risk | Fix |
| --- | --- |
| `mid * mid` in `sqrt` | `(long long)mid * mid` |
| sum of weights / pages / boards | `long long` accumulator (`accumulate(..., 0LL)`) |
| `power *= mid` in `nthRoot` | stop as soon as `power > m / mid` and mark "too big" |
| `target + 1` when `target == INT_MAX` | use a separate upper-bound search, or widen to `long long` |

### 5.2 Infinite loops — the `low = mid` trap

`mid = low + (high - low) / 2` rounds **down**. With `low = 4, high = 5`, `mid = 4`. So:

```
low = mid        // low stays 4 forever  -> infinite loop in Template B
low = mid + 1    // always makes progress
high = mid       // fine: mid < high whenever low < high, so the range shrinks
```

In Template B (`low < high`), the safe pair is **`low = mid + 1` with `high = mid`**. If you ever need `low = mid`, you must round `mid` *up* (`mid = low + (high - low + 1) / 2`) and use `high = mid - 1` on the other branch.

---

## 6. Exact Search vs Near-Miss Search

An **exact** search is satisfied by one specific element — return as soon as you see it.

A **near-miss** search wants the *best element that does not hit exactly* — the floor (largest `<= x`), the ceil (smallest `>= x`), the insert position. A probe that qualifies is only "the best so far"; a better one may still be further along. So you **record it and keep going**:

```cpp
int lowb = -1;                              // -1 = nothing qualifies yet
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (arr[mid] <= x) { lowb = mid; low = mid + 1; }   // qualifies; a larger one may be to the right
    else                 high = mid - 1;
}
return lowb;
```

The recorded candidate only ever moves toward a better value, and starting it at `-1` makes the "nothing qualifies" case fall out for free. The same result can be read straight off the boundary — see [02 — Bounds, Floor and Ceil](02-Bounds-Floor-and-Ceil.md).

---

## 7. Choosing the Search Space

The loop bounds are part of the algorithm. They must **contain the answer** and should be **as tight as is easy to justify**.

| Search over | `low` | `high` | Why |
| --- | --- | --- | --- |
| array indices (exact) | `0` | `n - 1` | every index is a candidate |
| lower-bound position | `0` | `n - 1` (Template A) | answer may be `n` — comes out as `low` |
| rotated-array minimum | `0` | `n - 1` | answer is an index in the array |
| answers: minimum speed / divisor | `1` | `max(arr)` | going faster than the largest pile can never help |
| answers: capacity / pages / sum | `max(arr)` | `sum(arr)` | must fit the largest item; one part fits everything |
| answers: minimum distance | `1` | `max - min` | cannot be farther apart than the full span |
| values of a matrix | `min` of first column | `max` of last column | the median lies between them |

A search space that is too small misses the answer; one that is too large only costs a few extra iterations (`log` of the excess). **When unsure, widen it** — correctness first.

---

## 8. Complexity

| Kind | Time | Space |
| --- | --- | --- |
| search on an array | `O(log n)` | `O(1)` |
| search on an answer range with an `O(n)` check | `O(n · log(range))` | `O(1)` |
| real-valued search to tolerance `ε` | `O(check · log(range / ε))` | `O(1)` |
| per-row binary search over `n` rows | `O(n log m)` | `O(1)` |

The number of iterations is `⌈log₂(size of the space)⌉`, and **the space is the range of possible answers, not the number of elements** — which is why `log(10⁹)` is only about 30 iterations regardless of how big the array is.

---

## 9. When Binary Search Does NOT Apply

| Situation | Why it fails | Use instead |
| --- | --- | --- |
| Unsorted array, single query | no half can be discarded | linear scan — [04-find_floor_and_ceil_unsorted.cpp](../01-BS%20on%201D%20Arrays/04-find_floor_and_ceil_unsorted.cpp) |
| Unsorted array, **many** queries | sorting costs `O(n log n)` once, then each query is `O(log n)` | sort, then binary search |
| Predicate is not monotone | the "flip" happens more than once | DP, hash map, sweep |
| Rotated array with heavy duplicates | `arr[low] == arr[mid] == arr[high]` hides the sorted half | shrink both ends (`O(n)` worst case) — [10-search_in_rotated_sorted_II.cpp](../01-BS%20on%201D%20Arrays/10-search_in_rotated_sorted_II.cpp) |
| Matrix sorted by rows *and* columns separately | no single linear order | staircase walk — [03-search_in_2D_matrix_II.cpp](../02-BS%20on%202D%20Arrays/03-search_in_2D_matrix_II.cpp) |

---

## 10. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| `(low + high) / 2` | overflow on large indices | `low + (high - low) / 2` |
| `low = mid` in Template B | infinite loop | `low = mid + 1` |
| `while (low <= high)` with `high = mid` | infinite loop when `low == high` | Template A uses `mid - 1`; Template B uses `low < high` |
| Returning `-1` after a boundary loop | wrong answer for absent targets | `return low` — it is the insert position |
| Mixing `<=` and `<` between the loop and the update | off-by-one at the ends | derive the invariant ([§4](#4-why-the-template-a-loop-ends-with-low-on-the-boundary)) |
| Using `-1` as the "unset" marker when `-1` is a legal value | corrupted floor/ceil on negative arrays | a separate `bool` flag — see [02 §8](02-Bounds-Floor-and-Ceil.md#8-common-pitfalls) |
| Accumulating a sum in `int` | overflow | `long long` |
| Forgetting the empty array | `arr[0]` read / `n - 1 == -1` | guard `n == 0` first (Template A handles it naturally) |

---

## 11. Related Problems in This Module

| Problem | Template | Predicate |
| --- | --- | --- |
| [01 Binary search](../01-BS%20on%201D%20Arrays/01-binary_search.cpp) | A, exact | `arr[mid] == target` |
| [03 Search insert position](../01-BS%20on%201D%20Arrays/03-search_insert_position.cpp) | A, boundary | `arr[i] >= target` |
| [01 Sqrt](../03-BS%20on%20Answers/01-sqrt.cpp) | A, boundary | `mid * mid > x` |
| [11 Find minimum in rotated](../01-BS%20on%201D%20Arrays/11-find_minimum_in_rotated_sorted.cpp) | B | `arr[mid] > arr[high]` |
| [03 Koko eating bananas](../03-BS%20on%20Answers/03-koko_eating_bananas.cpp) | B | `hours(mid) <= h` |
| [12 Minimize max distance to gas station](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp) | C | `stationsNeeded(mid) <= k` |

Next: [Bounds, Floor and Ceil](02-Bounds-Floor-and-Ceil.md).
