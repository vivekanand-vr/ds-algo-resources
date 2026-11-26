# Binary Search — Concept Notes

Theory notes for the recurring techniques behind the problems in [Module 04-Binary Search](../). Each note gives the idea, the loop templates, worked traces, pitfalls, and links to the problem files that use it.

| # | Note | Covers |
| --- | --- | --- |
| 01 | [Binary Search Fundamentals](01-Binary-Search-Fundamentals.md) | the monotone predicate, the three loop templates, why `low` ends on the boundary, `mid` overflow and the `low = mid` trap, exact vs near-miss search, choosing the search space |
| 02 | [Bounds, Floor and Ceil](02-Bounds-Floor-and-Ceil.md) | lower / upper bound, first & last occurrence, count of occurrences, insert position, the two ceil conventions, floor + ceil in one pass |
| 03 | [Rotated Sorted Arrays](03-Rotated-Sorted-Arrays.md) | the sorted-half observation, search with and without duplicates, minimum via `arr[mid]` vs `arr[high]`, number of rotations |
| 04 | [Implicit Monotonic Conditions](04-Implicit-Monotonic-Conditions.md) | peak element (slope), single element in a sorted array (pair alignment, XOR trick), k-th missing positive (gap count) |
| 05 | [Binary Search on Answers](05-Binary-Search-on-Answers.md) | feasibility checks, minimise vs maximise templates, choosing bounds, rate / partition / maximise-the-minimum families, real-valued answers |
| 06 | [BS on 2D Arrays and Two Sorted Arrays](06-BS-on-2D-and-Two-Arrays.md) | per-row search, flattening, the staircase, 2D peak, median by value, searching the cut for median and k-th of two arrays |

---

## Which technique for which problem?

```
Array is SORTED and you want a position or a count?
|
+-- exact value, may be absent                  -> Template A, return on hit        [01 §3]
+-- first / last / how many of a value          -> lower & upper bound              [02 §1-4]
+-- where would it be inserted                  -> lower bound                      [02 §5]
+-- closest below / above a value (floor, ceil) -> record the candidate, keep going [02 §6-7]

Array was ROTATED?
+-- find a target                               -> identify the sorted half         [03 §3]
|     +-- duplicates possible                   -> also shrink both ends on a tie   [03 §4]
+-- find the minimum / number of rotations      -> compare arr[mid] with arr[high]  [03 §5-6]

Array is NOT sorted by value but has structure?
+-- peak element                                -> compare arr[mid] with arr[mid+1] [04 §2]
+-- one odd-one-out among pairs                 -> pair alignment at an even mid    [04 §3]
+-- k-th missing number                         -> arr[mid] - (mid + 1) is monotone [04 §4]

"Smallest / largest X such that it is possible"?
+-- minimise the maximum (split, ship, pages)   -> search the limit + greedy packing [05 §7]
+-- minimise a rate / divisor                   -> search it + sum of ceilings       [05 §6]
+-- maximise the minimum (cows)                 -> maximise template, return high    [05 §8]
+-- answer is a real number                     -> loop until high - low < eps       [05 §10]
+-- k-th / median of a value range              -> search the value + count <= mid   [05 §9, 06 §6]

Data is 2D?
+-- each row sorted                             -> binary search inside every row   [06 §2]
+-- rows chained into one sorted line           -> two-level or flattened search    [06 §3]
+-- rows AND columns sorted separately          -> staircase from a corner          [06 §4]
+-- peak in a grid                              -> middle column max, climb         [06 §5]

Two sorted arrays, median or k-th?
                                                -> binary search the CUT in the smaller array [06 §7-9]

Unsorted array, a single query?                 -> a linear scan; binary search does not apply [01 §9]
```

---

## The two loop skeletons

```cpp
// Template A — boundary / exact search; ends with low = first true, high = last false
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (/* mid is too small */) low = mid + 1;
    else                        high = mid - 1;
}

// Template B — the answer is guaranteed inside; converges to it
while (low < high) {
    int mid = low + (high - low) / 2;
    if (/* answer is right of mid */) low = mid + 1;
    else                               high = mid;     // mid may be the answer
}
```

Before coding any problem, write down the **monotone yes/no predicate** — see [01 §2](01-Binary-Search-Fundamentals.md#2-the-one-question-behind-every-binary-search).

---

## Technique index by problem

### 01-BS on 1D Arrays

| Problem | Technique |
| --- | --- |
| [01 Binary search](../01-BS%20on%201D%20Arrays/01-binary_search.cpp) | Exact search, Template A — [Fundamentals](01-Binary-Search-Fundamentals.md) §3 |
| [02 Find floor](../01-BS%20on%201D%20Arrays/02-find_floor.cpp) | Record the candidate, move right — [Bounds](02-Bounds-Floor-and-Ceil.md) §6 |
| [03 Search insert position](../01-BS%20on%201D%20Arrays/03-search_insert_position.cpp) | Lower bound — [Bounds](02-Bounds-Floor-and-Ceil.md) §5 |
| [04 Floor and ceil (unsorted)](../01-BS%20on%201D%20Arrays/04-find_floor_and_ceil_unsorted.cpp) | Linear scan with flags — [Bounds](02-Bounds-Floor-and-Ceil.md) §7 |
| [05 Floor and ceil (sorted)](../01-BS%20on%201D%20Arrays/05-find_floor_and_ceil.cpp) | One search, two candidates — [Bounds](02-Bounds-Floor-and-Ceil.md) §7 |
| [06 Find ceil](../01-BS%20on%201D%20Arrays/06-find_ceil.cpp) | Record the candidate, move left; strict ceil — [Bounds](02-Bounds-Floor-and-Ceil.md) §6 |
| [07 First and last position](../01-BS%20on%201D%20Arrays/07-first_last_position_in_sorted.cpp) | `lb(x)` and `lb(x + 1) − 1` — [Bounds](02-Bounds-Floor-and-Ceil.md) §3 |
| [08 Count occurrences](../01-BS%20on%201D%20Arrays/08-count_occurences_in_sorted_array.cpp) | `lb(x + 1) − lb(x)` — [Bounds](02-Bounds-Floor-and-Ceil.md) §4 |
| [09 Search in rotated sorted array](../01-BS%20on%201D%20Arrays/09-search_in_rotated_sorted.cpp) | Sorted-half test — [Rotated](03-Rotated-Sorted-Arrays.md) §3 |
| [10 Search in rotated sorted array II](../01-BS%20on%201D%20Arrays/10-search_in_rotated_sorted_II.cpp) | Sorted-half test + shrink on ties — [Rotated](03-Rotated-Sorted-Arrays.md) §4 |
| [11 Find minimum in rotated sorted array](../01-BS%20on%201D%20Arrays/11-find_minimum_in_rotated_sorted.cpp) | `arr[mid]` vs `arr[high]` — [Rotated](03-Rotated-Sorted-Arrays.md) §5 |
| [12 Single element in a sorted array](../01-BS%20on%201D%20Arrays/12-single_element_in_sorted.cpp) | Pair alignment, XOR partner — [Implicit](04-Implicit-Monotonic-Conditions.md) §3 |
| [13 Find the k-th rotation](../01-BS%20on%201D%20Arrays/13-find_kth_rotation.cpp) | Index of the minimum — [Rotated](03-Rotated-Sorted-Arrays.md) §6 |
| [14 Find peak element](../01-BS%20on%201D%20Arrays/14-find_peak_element.cpp) | Slope test — [Implicit](04-Implicit-Monotonic-Conditions.md) §2 |

### 02-BS on 2D Arrays

| Problem | Technique |
| --- | --- |
| [01 Row with max ones](../02-BS%20on%202D%20Arrays/01-row_with_max_ones.cpp) | Per-row first-1 search — [2D](06-BS-on-2D-and-Two-Arrays.md) §2 |
| [02 Search in 2D matrix](../02-BS%20on%202D%20Arrays/02-search_in_2D_matrix.cpp) | Chained rows: search rows, then a row — [2D](06-BS-on-2D-and-Two-Arrays.md) §3 |
| [03 Search in 2D matrix II](../02-BS%20on%202D%20Arrays/03-search_in_2D_matrix_II.cpp) | Staircase from the top-right — [2D](06-BS-on-2D-and-Two-Arrays.md) §4 |
| [04 Find peak element II](../02-BS%20on%202D%20Arrays/04-find_peak_element_II.cpp) | Column max + climb — [2D](06-BS-on-2D-and-Two-Arrays.md) §5 |
| [05 Median in a row-sorted matrix](../02-BS%20on%202D%20Arrays/05-median_in_row_sorted_matrix.cpp) | Search the value, count `<= mid` — [2D](06-BS-on-2D-and-Two-Arrays.md) §6 |

### 03-BS on Answers

| Problem | Technique |
| --- | --- |
| [01 Sqrt](../03-BS%20on%20Answers/01-sqrt.cpp) | Maximise `mid` with `mid² <= x` — [Answers](05-Binary-Search-on-Answers.md) §9 |
| [02 Nth root of m](../03-BS%20on%20Answers/02-nth_root_of_m.cpp) | Overflow-safe power compare — [Answers](05-Binary-Search-on-Answers.md) §9 |
| [03 Koko eating bananas](../03-BS%20on%20Answers/03-koko_eating_bananas.cpp) | Sum of ceilings — [Answers](05-Binary-Search-on-Answers.md) §6 |
| [04 Minimum days for m bouquets](../03-BS%20on%20Answers/04-min_days_for_m_bouquets.cpp) | Run-length check — [Answers](05-Binary-Search-on-Answers.md) §6 |
| [05 Smallest divisor given a threshold](../03-BS%20on%20Answers/05-smallest_divisor_given_threshold.cpp) | Sum of ceilings — [Answers](05-Binary-Search-on-Answers.md) §6 |
| [06 Ship within D days](../03-BS%20on%20Answers/06-ship_within_d_days.cpp) | Greedy packing — [Answers](05-Binary-Search-on-Answers.md) §7 |
| [07 K-th missing positive number](../03-BS%20on%20Answers/07-kth_missing_positive_number.cpp) | Gap count `arr[i] − (i+1)` — [Implicit](04-Implicit-Monotonic-Conditions.md) §4 |
| [08 Aggressive cows](../03-BS%20on%20Answers/08-aggressive_cows.cpp) | Maximise the minimum — [Answers](05-Binary-Search-on-Answers.md) §8 |
| [09 Allocate minimum pages](../03-BS%20on%20Answers/09-allocate_minimum_pages.cpp) | Greedy packing — [Answers](05-Binary-Search-on-Answers.md) §7 |
| [10 Split array largest sum](../03-BS%20on%20Answers/10-split_array_largest_sum.cpp) | Greedy packing — [Answers](05-Binary-Search-on-Answers.md) §7 |
| [11 Painters' partition](../03-BS%20on%20Answers/11-painters_partition.cpp) | Greedy packing, `% MOD` last — [Answers](05-Binary-Search-on-Answers.md) §7 |
| [12 Minimize max distance to gas station](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp) | Real-valued search — [Answers](05-Binary-Search-on-Answers.md) §10 |
| [13 Median of two sorted arrays](../03-BS%20on%20Answers/13-median_of_2_sorted_arrays.cpp) | Search the cut — [2D & arrays](06-BS-on-2D-and-Two-Arrays.md) §8 |
| [14 K-th element of two sorted arrays](../03-BS%20on%20Answers/14-kth_element_of_2_sorted_arrays.cpp) | Search the cut, bounded by `k` — [2D & arrays](06-BS-on-2D-and-Two-Arrays.md) §9 |
