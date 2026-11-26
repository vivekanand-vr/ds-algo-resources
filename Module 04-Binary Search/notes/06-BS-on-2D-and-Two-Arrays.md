# Binary Search on 2D Arrays and Two Sorted Arrays

> A matrix or a pair of arrays is still just *ordered data with a monotone question*. The trick in each problem is choosing **what to search over**: a row, a column, a value range, or a **cut position**.

---

## Table of Contents

1. [Four Ways to Search a Matrix](#1-four-ways-to-search-a-matrix)
2. [Row With the Most 1s](#2-row-with-the-most-1s)
3. [Search in a Fully Sorted Matrix](#3-search-in-a-fully-sorted-matrix)
4. [Search in a Row- and Column-Sorted Matrix — the Staircase](#4-search-in-a-row--and-column-sorted-matrix--the-staircase)
5. [Peak Element in a 2D Grid](#5-peak-element-in-a-2d-grid)
6. [Median of a Row-Sorted Matrix](#6-median-of-a-row-sorted-matrix)
7. [Two Sorted Arrays — Search the Cut](#7-two-sorted-arrays--search-the-cut)
8. [Median of Two Sorted Arrays](#8-median-of-two-sorted-arrays)
9. [K-th Element of Two Sorted Arrays](#9-k-th-element-of-two-sorted-arrays)
10. [Common Pitfalls](#10-common-pitfalls)
11. [Related Problems in This Module](#11-related-problems-in-this-module)

---

## 1. Four Ways to Search a Matrix

| What is sorted | Strategy | Cost | Problem |
| --- | --- | --- | --- |
| each row only | binary search **inside every row** | `O(n log m)` | [Row with max 1s](../02-BS%20on%202D%20Arrays/01-row_with_max_ones.cpp) |
| rows chained: row `i+1` starts above where row `i` ends | treat it as **one sorted array** of `n·m` | `O(log n + log m)` | [Search in 2D matrix](../02-BS%20on%202D%20Arrays/02-search_in_2D_matrix.cpp) |
| rows **and** columns, separately | **staircase** from a corner (not binary search) | `O(n + m)` | [Search in 2D matrix II](../02-BS%20on%202D%20Arrays/03-search_in_2D_matrix_II.cpp) |
| nothing across rows, but a *value* can be counted | binary search on the **value range** | `O(n log m · log range)` | [Median in row-sorted matrix](../02-BS%20on%202D%20Arrays/05-median_in_row_sorted_matrix.cpp) |
| neighbours decide the move | binary search on **columns** with a per-column max | `O(n log m)` | [Peak element II](../02-BS%20on%202D%20Arrays/04-find_peak_element_II.cpp) |

Decide first *what structure is sorted*; the algorithm follows.

---

## 2. Row With the Most 1s

Each row is sorted: all `0`s, then all `1`s. The number of `1`s = `m − (index of the first 1)`. Find that index with a binary search **per row**:

```cpp
int countOnes(vector<int>& row) {
    int low = 0, high = m - 1;
    while (low < high) {                          // Template B: lower bound of the first 1
        int mid = low + (high - low) / 2;
        if (row[mid] == 1) high = mid;            // mid might be the first 1
        else               low  = mid + 1;        // the first 1 is strictly to the right
    }
    return row[low] == 1 ? m - low : 0;           // the last candidate may still be a 0
}
```

The final check matters: `low` is the first `1` *only if the row has one*; an all-zero row ends with `row[low] == 0`.

```cpp
for (int i = 0; i < n; ++i) {
    int ones = countOnes(mat[i]);
    if (ones > maxOnes) { maxOnes = ones; ansRow = i; }    // strict > keeps the FIRST row on ties
}
```

Rows are **not sorted against each other**, so every row is visited: `O(n log m)`. A linear alternative uses the staircase from the top-right corner (move left on `1`, down on `0`) in `O(n + m)`.

→ [01-row_with_max_ones.cpp](../02-BS%20on%202D%20Arrays/01-row_with_max_ones.cpp)

---

## 3. Search in a Fully Sorted Matrix

If the first element of each row is greater than the last of the previous row, reading the matrix row by row gives **one sorted array** of `n·m` values.

```
matrix = [ 1  3  5  7 ]     as 1D:  1 3 5 7 10 11 16 20 23 30 34 60
         [10 11 16 20 ]             index i  ->  row = i / m,  col = i % m
         [23 30 34 60 ]
```

Two equivalent plans:

| Plan | How | Cost |
| --- | --- | --- |
| flattened search | binary search `0 … n·m − 1`, mapping `mid` to `matrix[mid / m][mid % m]` | `O(log(n·m))` |
| two-level search *(the file)* | binary search over **rows** using each row's `[first, last]` range, then binary search inside that row | `O(log n + log m)` |

`log(n·m) = log n + log m`, so they cost the same. The two-level version never needs the index arithmetic:

```cpp
// rows: which row could contain x?
if (x >= matrix[mid][0] && x <= matrix[mid][m - 1]) return searchRow(matrix[mid], x);
else if (x > matrix[mid][m - 1]) low = mid + 1;        // x belongs in a lower row
else                             high = mid - 1;       // x belongs in a higher row
```

→ [02-search_in_2D_matrix.cpp](../02-BS%20on%202D%20Arrays/02-search_in_2D_matrix.cpp)

---

## 4. Search in a Row- and Column-Sorted Matrix — the Staircase

Rows sorted left→right, columns sorted top→bottom, **but a row may start below where the previous row ends** — so the matrix is *not* one sorted array and the flattening trick fails. There is no halving comparison, but there is something almost as good: a **corner** where every comparison discards a whole row or column.

```
Start at the TOP-RIGHT:  largest in its row, smallest in its column.

   cur == x : found
   cur >  x : everything BELOW cur in this column is even bigger -> discard the column   (col--)
   cur <  x : everything LEFT of cur in this row is even smaller  -> discard the row     (row++)
```

```cpp
int row = 0, col = m - 1;
while (row < n && col >= 0) {
    int curr = matrix[row][col];
    if (curr == x)      return true;
    else if (curr > x)  col--;
    else                row++;
}
return false;
```

Each step removes one row or one column, so at most `n + m` steps: **`O(n + m)`**, `O(1)` space.

**Why the top-right (or bottom-left) corner.** At the top-left, `cur < x` could mean "go right" *or* "go down" — both directions increase, so you cannot discard anything. At top-right one direction *increases* and the other *decreases*, so every comparison has exactly one safe move.

This is the one problem in the folder that is **not** binary search; it belongs here as the right tool when the sorted structure is "rows and columns" rather than "a line".

→ [03-search_in_2D_matrix_II.cpp](../02-BS%20on%202D%20Arrays/03-search_in_2D_matrix_II.cpp)

---

## 5. Peak Element in a 2D Grid

A peak is a cell strictly greater than its four neighbours; no two adjacent cells are equal; the border is `-∞`. Return any peak in `O(n log m)`.

Reduce the problem to the 1D peak search ([04 §2](04-Implicit-Monotonic-Conditions.md#2-peak-element--the-slope)) by searching over **columns**:

```cpp
int low = 0, high = m - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    int maxRow = rowOfMaxInColumn(mat, mid);            // O(n): beats its up/down neighbours already
    int curr  = mat[maxRow][mid];
    int left  = (mid == 0)     ? INT_MIN : mat[maxRow][mid - 1];
    int right = (mid == m - 1) ? INT_MIN : mat[maxRow][mid + 1];

    if (curr > left && curr > right) return {maxRow, mid};   // a peak
    else if (left > curr)  high = mid - 1;                   // climb left
    else                   low  = mid + 1;                   // climb right
}
```

**Why the column maximum.** Taking the largest cell of the middle column guarantees it beats its **up and down** neighbours, so only left and right remain to be checked.

**Why moving toward the bigger neighbour is safe.** If `left > curr`, then `left` is greater than *every* cell in column `mid` (since `curr` is the column maximum). A climb that starts at `left` and always steps to a larger neighbour therefore **can never re-enter column `mid`**, so it stays in the left part. The climb must end (values strictly increase on a finite grid, bounded by `-∞` at the border), and it ends at a cell with no larger neighbour — a peak. So a peak is guaranteed in the half you keep.

Cost: `O(n)` per probe to find the column maximum × `O(log m)` probes = **`O(n log m)`**. (Search rows instead if `n > m`, giving `O(m log n)`.)

→ [04-find_peak_element_II.cpp](../02-BS%20on%202D%20Arrays/04-find_peak_element_II.cpp)

---

## 6. Median of a Row-Sorted Matrix

Rows are sorted; **columns are not**, so the matrix cannot be flattened. But we do not need positions — we need a **count**.

> The median is the **smallest value `v` such that at least `⌊n·m / 2⌋ + 1` elements are `<= v`.** (`n·m` is odd.)

"Count of elements `<= v`" is monotone in `v` — it never decreases as `v` grows — so **binary search on the value**:

```cpp
int required = (n * m) / 2 + 1;
int low  = min over rows of mat[i][0];          // smallest possible value
int high = max over rows of mat[i][m - 1];      // largest possible value
while (low < high) {
    int mid = low + (high - low) / 2;
    int count = 0;
    for (int i = 0; i < n; ++i) count += upperBound(mat[i], mid);   // elements <= mid in row i
    if (count < required) low = mid + 1;        // too few elements <= mid: median is bigger
    else                  high = mid;           // mid is the median or above it
}
return low;
```

**Why the answer is a real matrix element.** The count only jumps at values that exist in the matrix, so the *smallest* `v` with `count >= required` must be one of them.

The per-row count is a binary search for the **upper bound** (first index with `row[idx] > mid`) — the same primitive as in [02](02-Bounds-Floor-and-Ceil.md) — written here with `high = row.size()` so it can return `m`.

Cost: `log(range)` iterations × `n` rows × `log m` per row = **`O(n log m · log(range))`**. No sorting of all `n·m` values (`O(nm log nm)`) is needed.

Trace — `{{1,3,5},{2,6,9},{3,6,9}}`: `required = 5`, range `[1, 9]`.

| low | high | mid | count `<= mid` (per row) | total | move |
| --- | --- | --- | --- | --- | --- |
| 1 | 9 | 5 | 3, 1, 1 | 5 | `5 >= 5` → `high = 5` |
| 1 | 5 | 3 | 2, 1, 1 | 4 | `4 < 5` → `low = 4` |
| 4 | 5 | 4 | 2, 1, 1 | 4 | `4 < 5` → `low = 5` |
| 5 | 5 | — | stop | | median **5** |

→ [05-median_in_row_sorted_matrix.cpp](../02-BS%20on%202D%20Arrays/05-median_in_row_sorted_matrix.cpp)

---

## 7. Two Sorted Arrays — Search the Cut

The next two problems share one idea: **do not merge — decide how many elements of each array land in the left part of the merged result.**

If the merged order's left part holds `cutA` elements from `a` and `cutB` from `b`, the split is **valid** exactly when nothing on the left exceeds anything on the right:

```
a:  a[0] … a[cutA-1] | a[cutA] … a[n-1]
b:  b[0] … b[cutB-1] | b[cutB] … b[m-1]
         left part   |   right part

valid  ⇔   aLeft <= bRight   and   bLeft <= aRight
           (a[cutA-1] <= b[cutB])   (b[cutB-1] <= a[cutA])
```

(Elements within one array are already sorted, so the within-array comparisons are free.) Edges use sentinels:

```cpp
int aLeft  = (cutA == 0) ? INT_MIN : a[cutA - 1];
int aRight = (cutA == n) ? INT_MAX : a[cutA];
int bLeft  = (cutB == 0) ? INT_MIN : b[cutB - 1];
int bRight = (cutB == m) ? INT_MAX : b[cutB];
```

`cutB` is **determined by** `cutA` (the left part has a fixed size), so you only binary search `cutA`:

| Check | Meaning | Move |
| --- | --- | --- |
| `aLeft <= bRight && bLeft <= aRight` | valid split | done |
| `aLeft > bRight` | took **too many** from `a` | `high = cutA - 1` |
| otherwise (`bLeft > aRight`) | took **too few** from `a` | `low = cutA + 1` |

Always search the **smaller** array (`if (a.size() > b.size()) swap`): it keeps `cutB` inside `[0, m]` and gives `O(log min(n, m))`.

---

## 8. Median of Two Sorted Arrays

The left part contains the first `leftSize = (n + m + 1) / 2` elements of the merged array — the extra one when the total is odd.

```cpp
int leftSize = (n + m + 1) / 2;
int low = 0, high = n;                        // cutA from 0 to n
while (low <= high) {
    int cutA = low + (high - low) / 2;
    int cutB = leftSize - cutA;
    /* aLeft, aRight, bLeft, bRight with sentinels */
    if (aLeft <= bRight && bLeft <= aRight) {
        if ((n + m) % 2 == 1) return max(aLeft, bLeft);                          // the single middle
        return ((double)max(aLeft, bLeft) + min(aRight, bRight)) / 2.0;          // average of the two middles
    }
    else if (aLeft > bRight) high = cutA - 1;
    else                     low  = cutA + 1;
}
```

| Total length | Median | Why |
| --- | --- | --- |
| odd | `max(aLeft, bLeft)` | the left part holds the extra element; its largest is the middle |
| even | `(max(aLeft, bLeft) + min(aRight, bRight)) / 2` | the two middle elements straddle the cut |

Cast to `double` **before** adding: `max + min` can overflow `int`.

Trace — `a = {1, 3}`, `b = {2}`: swap so `a = {2}`, `b = {1, 3}`; `n = 1, m = 2`, `leftSize = 2`.

| low | high | cutA | cutB | aLeft | aRight | bLeft | bRight | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1 | 0 | 2 | −∞ | 2 | 3 | +∞ | `bLeft = 3 > aRight = 2` → too few from `a` → `low = 1` |
| 1 | 1 | 1 | 1 | 2 | +∞ | 1 | 3 | valid → odd total → `max(2, 1)` = **2.0** |

`O(log min(n, m))` time, `O(1)` space — against `O(n + m)` for merging.

→ [13-median_of_2_sorted_arrays.cpp](../03-BS%20on%20Answers/13-median_of_2_sorted_arrays.cpp)

---

## 9. K-th Element of Two Sorted Arrays

The same cut, but the left part now has exactly **`k`** elements: `cutA + cutB = k`. The answer is the largest element of the left part: **`max(aLeft, bLeft)`**.

```cpp
int low  = max(0, k - m);        // b can give at most m, so a must give the rest
int high = min(k, n);            // a can give at most n, and never more than k
while (low <= high) {
    int cutA = low + (high - low) / 2;
    int cutB = k - cutA;
    /* sentinels */
    if (aLeft <= bRight && bLeft <= aRight) return max(aLeft, bLeft);
    else if (aLeft > bRight) high = cutA - 1;
    else                     low  = cutA + 1;
}
```

**Why the bounds are tighter than the median's `[0, n]`.** In the median problem the left-part size is `(n + m + 1) / 2`, and with `a` the smaller array that keeps `cutB = leftSize − cutA` inside `[0, m]` for every `cutA` in `[0, n]`. Here `k` can be anything from `1` to `n + m`, so `k − cutA` could go below `0` or above `m`; clamping `cutA` to `[max(0, k − m), min(k, n)]` prevents that.

| | Median | K-th element |
| --- | --- | --- |
| left-part size | `(n + m + 1) / 2` (fixed) | `k` (given) |
| `cutA` range | `[0, n]` | `[max(0, k − m), min(k, n)]` |
| answer | `max(aLeft, bLeft)` (odd) or the average with `min(aRight, bRight)` (even) | `max(aLeft, bLeft)` |

The median is the k-th element with `k = (n + m + 1) / 2` (and its neighbour, when the total is even).

→ [14-kth_element_of_2_sorted_arrays.cpp](../03-BS%20on%20Answers/14-kth_element_of_2_sorted_arrays.cpp)

---

## 10. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Not checking `row[low] == 1` after the loop | all-zero row reports `m` ones | verify the candidate |
| `>=` instead of `>` when picking the best row | later row wins ties | strict `>` keeps the first |
| Applying the flattening trick to matrix II | wrong answers | rows chained only in matrix I; use the staircase for II |
| Starting the staircase at top-left | no safe move | start at top-right or bottom-left |
| Skipping the column-max step in peak II | a cell may not beat up/down | take the maximum of the middle column first |
| `INT_MIN` as a border sentinel when values can equal it | border treated as a neighbour | the problem states values are above it, or use `long long` |
| `required = n·m / 2` instead of `/ 2 + 1` | median off by one | `⌊n·m / 2⌋ + 1` |
| Searching the larger array for the cut | `cutB` leaves `[0, m]`, out-of-range reads | swap so `a` is the smaller array |
| Adding two `int`s for the even median | overflow | cast to `double` first |
| Cut bounds `[0, n]` for k-th element | `cutB < 0` or `cutB > m` | `[max(0, k − m), min(k, n)]` |

---

## 11. Related Problems in This Module

| Problem | Searches over | Key idea |
| --- | --- | --- |
| [01 Row with max ones](../02-BS%20on%202D%20Arrays/01-row_with_max_ones.cpp) | columns of each row | first-1 lower bound per row |
| [02 Search in 2D matrix](../02-BS%20on%202D%20Arrays/02-search_in_2D_matrix.cpp) | rows, then a row | chained rows ⇒ one sorted line |
| [03 Search in 2D matrix II](../02-BS%20on%202D%20Arrays/03-search_in_2D_matrix_II.cpp) | — (staircase) | top-right corner discards a row or column |
| [04 Find peak element II](../02-BS%20on%202D%20Arrays/04-find_peak_element_II.cpp) | columns | column max + climb toward the larger neighbour |
| [05 Median in a row-sorted matrix](../02-BS%20on%202D%20Arrays/05-median_in_row_sorted_matrix.cpp) | the value range | count `<= mid` per row via upper bound |
| [13 Median of two sorted arrays](../03-BS%20on%20Answers/13-median_of_2_sorted_arrays.cpp) | the cut in the smaller array | `aLeft <= bRight && bLeft <= aRight` |
| [14 K-th element of two sorted arrays](../03-BS%20on%20Answers/14-kth_element_of_2_sorted_arrays.cpp) | the cut, bounded by `k` | same check, left part has `k` elements |

Back to the index: [Binary Search — Concept Notes](README.md).
