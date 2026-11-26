# Binary Search on Answers — Search the Value, Not the Array

> When the question is *"what is the smallest (or largest) value of X such that something is possible?"*, do not search the input. **Binary search the range of possible answers**, and use a yes/no *feasibility check* to decide each probe.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [Why It Works: Monotone Feasibility](#2-why-it-works-monotone-feasibility)
3. [The Two Templates](#3-the-two-templates)
4. [Recognising the Problem](#4-recognising-the-problem)
5. [Choosing the Bounds](#5-choosing-the-bounds)
6. [Family 1 — Rate or Divisor: Sum of Ceilings](#6-family-1--rate-or-divisor-sum-of-ceilings)
7. [Family 2 — Contiguous Partition: Greedy Packing](#7-family-2--contiguous-partition-greedy-packing)
8. [Family 3 — Maximise the Minimum](#8-family-3--maximise-the-minimum)
9. [Family 4 — Counting Subproblems](#9-family-4--counting-subproblems)
10. [Real-Valued Answers](#10-real-valued-answers)
11. [Complexity](#11-complexity)
12. [Common Pitfalls](#12-common-pitfalls)
13. [Related Problems in This Module](#13-related-problems-in-this-module)

---

## 1. The Core Idea

Koko eats bananas at speed `k` per hour; what is the **minimum** `k` that finishes in `h` hours? Trying every `k` from `1` up is `O(max · n)`. But the question *"can Koko finish at speed `k`?"* is easy to answer in `O(n)`, and its answer has a clean shape:

```
speed:      1   2   3   4   5   6   7  ...  11
can finish? NO  NO  NO  YES YES YES YES ... YES
                        ▲
                        the smallest feasible speed — find it by binary search
```

If a speed works, **every faster speed also works**. So the feasibility answers form `NO … NO YES … YES`, and the first `YES` is found in `O(log range)` probes, each costing one `O(n)` check.

```
answer = smallest k with feasible(k)
```

---

## 2. Why It Works: Monotone Feasibility

The method is valid only if feasibility is **monotone** in the answer:

| If the question is… | Monotone because… |
| --- | --- |
| minimum speed / capacity / limit | a larger limit can only make things easier — if `mid` works, `mid + 1` works |
| maximum minimum-distance | a smaller required distance can only be easier to satisfy |

Always state the monotonicity in one sentence before coding. If you cannot, the technique does not apply.

---

## 3. The Two Templates

### Minimise — "smallest value that is feasible"

```cpp
int low = /* smallest possible answer */, high = /* a value that is certainly feasible */;
while (low < high) {
    int mid = low + (high - low) / 2;
    if (feasible(mid)) high = mid;       // mid works: it might be the answer, try smaller
    else               low = mid + 1;    // mid fails: the answer is strictly larger
}
return low;
```

Template B from [01](01-Binary-Search-Fundamentals.md#3-the-three-loop-templates). Used by: Koko, bouquets, smallest divisor, ship, allocate pages, split array, painters.

### Maximise — "largest value that is feasible"

```cpp
int low = /* smallest feasible answer */, high = /* largest possible answer */;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (feasible(mid)) low = mid + 1;    // mid works: try something larger
    else               high = mid - 1;   // mid fails: too ambitious
}
return high;                             // the last value that worked
```

Template A, ending with `high` on the last feasible value. Used by: aggressive cows, sqrt (largest `mid` with `mid² <= x`).

| | Minimise | Maximise |
| --- | --- | --- |
| feasible → | `high = mid` (keep it) | `low = mid + 1` (try bigger) |
| infeasible → | `low = mid + 1` | `high = mid - 1` |
| returns | `low` | `high` |

---

## 4. Recognising the Problem

Phrases that signal "binary search on the answer":

- "**minimise the maximum**" — split array, allocate pages, painters, ship capacity, gas station
- "**maximise the minimum**" — aggressive cows
- "**minimum speed / days / divisor / capacity** such that …"
- "**k-th** something" over a value range — median of a matrix, k-th smallest
- an integer root or a floor: `sqrt`, `nth root`

Cues from the constraints: the answer range is large (`10⁹`) but a verification pass is `O(n)`; brute-forcing every candidate is too slow; the array itself may be **unsorted** (aggressive cows sorts it only for the check).

---

## 5. Choosing the Bounds

| Problem | `low` | `high` | Reason |
| --- | --- | --- | --- |
| [Koko](../03-BS%20on%20Answers/03-koko_eating_bananas.cpp) | `1` | `max(arr)` | one pile per hour: speeds above `max` do not help |
| [Smallest divisor](../03-BS%20on%20Answers/05-smallest_divisor_given_threshold.cpp) | `1` | `max(nums)` | dividing by `max` gives every quotient `1` — the smallest possible sum |
| [Bouquets](../03-BS%20on%20Answers/04-min_days_for_m_bouquets.cpp) | `1` | `max(arr)` | by the last bloom day every flower is open |
| [Ship within D days](../03-BS%20on%20Answers/06-ship_within_d_days.cpp) | `max(weights)` | `sum(weights)` | the ship must carry the heaviest package; the whole load fits in one day |
| [Allocate pages](../03-BS%20on%20Answers/09-allocate_minimum_pages.cpp) | `max(books)` | `sum(books)` | someone must read the thickest book; one student reads all |
| [Split array](../03-BS%20on%20Answers/10-split_array_largest_sum.cpp) | `max(arr)` | `sum(arr)` | same as above |
| [Painters](../03-BS%20on%20Answers/11-painters_partition.cpp) | `max board time` | `total time` | same, in time units |
| [Aggressive cows](../03-BS%20on%20Answers/08-aggressive_cows.cpp) | `1` | `max - min` (after sorting) | cannot be farther apart than the full span |
| [Sqrt](../03-BS%20on%20Answers/01-sqrt.cpp) | `1` | `x` | `x ≥ 1` has root `≤ x` |
| [Nth root](../03-BS%20on%20Answers/02-nth_root_of_m.cpp) | `1` | `m` | the root of `m` never exceeds `m` |
| [Gas station](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp) | `0` | largest gap | placing no stations leaves the largest gap |

A one-line rule for the partition problems: **`low` = the largest single item** (every item must fit in some part), **`high` = the total** (one part holds everything).

---

## 6. Family 1 — Rate or Divisor: Sum of Ceilings

**Koko** and **smallest divisor** share one check: for a candidate `d`, add up `⌈item / d⌉` over all items and compare with a budget.

```cpp
// Koko: hours needed at speed mid                 // Divisor: sum of rounded-up quotients
long long hours = 0;                                long long sum = 0;
for (int pile : arr) hours += ceil((double)pile / mid);   for (int v : nums) sum += ceil((double)v / mid);
feasible = (hours <= h);                            feasible = (sum <= threshold);
```

Same code, different names: *a larger `d` makes each ceiling smaller or equal, so the total can only shrink* — monotone.

Trace — Koko, `arr = {3, 6, 7, 11}`, `h = 8`:

| low | high | mid | hours at `mid` | feasible (`<= 8`)? | move |
| --- | --- | --- | --- | --- | --- |
| 1 | 11 | 6 | 1+1+2+2 = 6 | yes | `high = 6` |
| 1 | 6 | 3 | 1+2+3+4 = 10 | no | `low = 4` |
| 4 | 6 | 5 | 1+2+2+3 = 8 | yes | `high = 5` |
| 4 | 5 | 4 | 1+2+2+3 = 8 | yes | `high = 4` |
| 4 | 4 | — | stop | | answer **4** |

**Integer ceiling.** `ceil((double)a / b)` works for these ranges. The all-integer form `(a + b - 1) / b` is exact and avoids floating-point division.

→ [03-koko_eating_bananas.cpp](../03-BS%20on%20Answers/03-koko_eating_bananas.cpp), [05-smallest_divisor_given_threshold.cpp](../03-BS%20on%20Answers/05-smallest_divisor_given_threshold.cpp)

### Bouquets — a run-length check

```cpp
int c = 0, b = 0;                            // current run of bloomed flowers, bouquets made
for (int day : arr) {
    if (day <= mid) { if (++c == k) { b++; c = 0; } }   // k adjacent bloomed -> one bouquet
    else c = 0;                                          // an unbloomed flower breaks adjacency
}
feasible = (b >= m);
```

Pre-check `m * k > n` → return `-1` (not enough flowers even if all bloom); use `long long` for the product. The search runs on **days**, not on indices.

→ [04-min_days_for_m_bouquets.cpp](../03-BS%20on%20Answers/04-min_days_for_m_bouquets.cpp)

---

## 7. Family 2 — Contiguous Partition: Greedy Packing

Four problems are the **same problem**:

| Problem | Items | "Parts" | Minimise |
| --- | --- | --- | --- |
| [Ship within D days](../03-BS%20on%20Answers/06-ship_within_d_days.cpp) | packages in order | days | capacity |
| [Allocate minimum pages](../03-BS%20on%20Answers/09-allocate_minimum_pages.cpp) | books in order | students | max pages per student |
| [Split array largest sum](../03-BS%20on%20Answers/10-split_array_largest_sum.cpp) | numbers in order | subarrays | largest subarray sum |
| [Painters' partition](../03-BS%20on%20Answers/11-painters_partition.cpp) | boards in order | painters | longest time |

> Split an ordered list into `k` **contiguous** parts, minimising the **largest part sum**.

The feasibility check for a limit `mid` is **greedy packing**:

```cpp
int parts = 1;
long long remaining = mid;                // room left in the current part
for (int item : items) {
    if (item <= remaining) remaining -= item;      // fits: keep filling this part
    else { parts++; remaining = mid - item; }      // close this part, start a new one
}
feasible = (parts <= k);
```

**Why greedy is correct.** For a fixed limit, filling each part as full as possible *never* uses more parts than any other split — closing a part early only pushes items onto later parts. So the greedy count is the *minimum* parts needed, and `mid` is feasible iff that minimum is `<= k`.

**Monotone:** a larger limit lets parts hold more, so the part count never increases.

Trace — `arr = {7, 2, 5, 10, 8}`, `k = 2` (answer `18`): `low = 10`, `high = 32`.

| low | high | mid | greedy parts | feasible? | move |
| --- | --- | --- | --- | --- | --- |
| 10 | 32 | 21 | `[7 2 5]`=14, +10=24>21 → new; `[10 8]`=18 → 2 | yes | `high = 21` |
| 10 | 21 | 15 | `[7 2 5]`, `[10]` (10+8=18>15), `[8]` → 3 | no | `low = 16` |
| 16 | 21 | 18 | `[7 2 5]`=14, +10>18 → new; `[10 8]`=18 → 2 | yes | `high = 18` |
| 16 | 18 | 17 | `[7 2 5]`, `[10]` (18>17), `[8]` → 3 | no | `low = 18` |
| 18 | 18 | — | stop | | answer **18** |

**Details that differ per problem:**

| Problem | Detail |
| --- | --- |
| Allocate pages | `k > n` → return `-1` (every student needs a book); `long long` for sums |
| Painters | scale each board by `unitTime`; **apply `% 10000003` only at the end** — the search needs the real times |
| Ship | the answer is the **capacity**; the parts are *days* |
| Split array | `0 ≤ arr[i]`, so `low = max(arr)` is still valid |

**Why search at all?** Greedy packing answers "does limit `mid` work?" but cannot by itself choose the best limit — the best cut points depend on it. Binary search over the limit plus the greedy count gives `O(n log(sum))`. (A DP over `(items, parts)` also solves it, in `O(n² · k)`, which is much slower for large `n`.)

---

## 8. Family 3 — Maximise the Minimum

**Aggressive cows:** place `k` cows in stalls so the **smallest gap** between any two cows is as **large** as possible.

Feasibility of a gap `dist` (stalls **sorted**):

```cpp
int cows = 1;  int last = stalls[0];            // first cow in the first stall
for (int i = 1; i < n; i++) {
    if (stalls[i] - last >= dist) { cows++; last = stalls[i]; if (cows == k) return true; }
}
return false;
```

**Greedy is correct:** putting each cow in the *earliest* stall that is far enough leaves the most room for the rest.

**Monotone:** if all `k` cows fit with gap `dist`, they fit with any smaller gap. So feasibility is `YES … YES NO … NO` — the *opposite* orientation from the minimise problems, which is why the loop moves `low = mid + 1` on success and the answer is `high`.

Trace — sorted `{1, 2, 4, 8, 9}`, `k = 3`: `low = 1`, `high = 8`.

| low | high | mid | cows placed | feasible? | move |
| --- | --- | --- | --- | --- | --- |
| 1 | 8 | 4 | at 1, 8 → 2 cows | no | `high = 3` |
| 1 | 3 | 2 | at 1, 4, 8 → 3 | yes | `low = 3` |
| 3 | 3 | 3 | at 1, 4, 8 → 3 | yes | `low = 4` |
| 4 | 3 | — | stop (`low > high`) | | return `high = 3` |

The array must be sorted first (`O(n log n)`); the check relies on it.

→ [08-aggressive_cows.cpp](../03-BS%20on%20Answers/08-aggressive_cows.cpp)

---

## 9. Family 4 — Counting Subproblems

### Integer square root

```cpp
if (x <= 1) return x;
int low = 1, high = x;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if ((long long)mid * mid <= x) low = mid + 1;
    else                            high = mid - 1;
}
return high;                       // the last value whose square is still <= x
```

Maximise-template: the largest `mid` with `mid² <= x`. `(long long)mid * mid` avoids overflow (`mid` up to `~46340` for `x = 2147483647`, but the *probe* may be far larger). The file also returns early on a perfect square.

→ [01-sqrt.cpp](../03-BS%20on%20Answers/01-sqrt.cpp)

### Nth root

`r` with `rⁿ == m`, else `-1`. Compare `midⁿ` with `m` — **without overflowing**:

```cpp
long long power = 1;
for (int i = 1; i <= n; ++i) {
    if (power > m / mid) { power = (long long)m + 1; break; }   // power * mid would pass m
    power *= mid;
}
```

The guard `power > m / mid` detects "next multiplication exceeds `m`" *before* it overflows. Then: `power == m` → found; `power > m` → `high = mid - 1`; otherwise `low = mid + 1`. A binary search that can answer **"not found"**, so Template A with `return -1`.

→ [02-nth_root_of_m.cpp](../03-BS%20on%20Answers/02-nth_root_of_m.cpp)

### Median of a row-sorted matrix

The median is the smallest value `v` with at least `⌊n·m/2⌋ + 1` elements `<= v`. Binary search on the **value** between the smallest first element and the largest last element; count `<= v` with a per-row upper bound. Covered with the other 2D problems in [06](06-BS-on-2D-and-Two-Arrays.md#6-median-of-a-row-sorted-matrix).

---

## 10. Real-Valued Answers

**Minimise the maximum distance to a gas station** — add `k` stations anywhere (not only integer positions) so the biggest gap between neighbours is as small as possible. Answers within `10⁻⁶` are accepted.

```cpp
// stations needed so that every gap is <= dist
long long needed = 0;
for (int i = 1; i < n; i++)
    needed += (long long)ceil((stations[i] - stations[i - 1]) / dist) - 1;   // pieces - 1
feasible = (needed <= k);

double low = 0, high = largestGap;
while (high - low > 1e-6) {
    double mid = low + (high - low) / 2;
    if (feasible(mid)) high = mid;
    else               low = mid;                  // no +1 / -1: the space is continuous
}
return high;
```

A gap of length `g` must be cut into `⌈g / dist⌉` pieces, which takes `⌈g / dist⌉ − 1` new stations. Fewer stations are needed as `dist` grows — monotone. The loop ends on **width**, not on `low == high`, because a real interval never runs out of values.

`O(n · log(range / ε))`. For `ε = 10⁻⁶` and range `10⁸` that is about 47 iterations.

→ [12-minimize_max_distance_to_gas_station.cpp](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp)

---

## 11. Complexity

```
time  = O(cost of feasible()) × O(log(high - low))
space = O(1)
```

| Problem | `feasible()` | Iterations | Total |
| --- | --- | --- | --- |
| Koko, divisor | `O(n)` | `log(max)` | `O(n log max)` |
| Bouquets | `O(n)` | `log(max)` | `O(n log max)` |
| Ship / pages / split / painters | `O(n)` | `log(sum)` | `O(n log sum)` |
| Aggressive cows | `O(n)` (+ `O(n log n)` sort) | `log(span)` | `O(n log n + n log span)` |
| Sqrt | `O(1)` | `log x` | `O(log x)` |
| Nth root | `O(n)` (one power) | `log m` | `O(n log m)` |
| Gas station | `O(n)` | `log(range/ε)` | `O(n log(range/ε))` |

Compare with trying every candidate: `O(range · n)` — the whole point of the technique is that **the answer range is large and its log is small**.

---

## 12. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Wrong bounds (`low = 1` for the partition problems) | answer below the largest item, or "infeasible" everywhere | `low = max(items)` |
| Using the minimise template for a maximise problem | returns `low`, off by one | maximise → return `high` after `low = mid + 1` |
| `int` overflow in sums / products | wrong feasibility for large inputs | `long long` for sums, `1LL * a * b` for products |
| Applying `% MOD` inside the search | search compares reduced values — wrong | reduce **only the final answer** |
| Greedy check that closes a part too early | undercounts feasibility | pack each part as full as possible |
| Forgetting to sort first (aggressive cows) | the greedy check is wrong on unsorted stalls | sort, then check |
| Not testing the impossible case (`k > n`, `m·k > n`) | search returns a meaningless value | explicit pre-check |
| `while (low <= high)` with real numbers | never terminates / precision loss | loop on `high - low > eps` |
| Equal-to-limit handled with `<` instead of `<=` | needs one part too many | `item <= remaining` fits |
| Floating `ceil` of large integers | tiny rounding errors on huge values | `(a + b - 1) / b` in integers |

---

## 13. Related Problems in This Module

| Problem | Family | Feasibility check |
| --- | --- | --- |
| [01 Sqrt](../03-BS%20on%20Answers/01-sqrt.cpp) | counting | `mid² <= x` |
| [02 Nth root of m](../03-BS%20on%20Answers/02-nth_root_of_m.cpp) | counting | `midⁿ` vs `m`, overflow-safe |
| [03 Koko eating bananas](../03-BS%20on%20Answers/03-koko_eating_bananas.cpp) | rate / divisor | `Σ ⌈pile / mid⌉ <= h` |
| [04 Minimum days for m bouquets](../03-BS%20on%20Answers/04-min_days_for_m_bouquets.cpp) | run-length | bouquets formed by day `mid` `>= m` |
| [05 Smallest divisor](../03-BS%20on%20Answers/05-smallest_divisor_given_threshold.cpp) | rate / divisor | `Σ ⌈num / mid⌉ <= threshold` |
| [06 Ship within D days](../03-BS%20on%20Answers/06-ship_within_d_days.cpp) | partition | days needed `<= days` |
| [08 Aggressive cows](../03-BS%20on%20Answers/08-aggressive_cows.cpp) | maximise-min | `k` cows fit with gap `mid` |
| [09 Allocate minimum pages](../03-BS%20on%20Answers/09-allocate_minimum_pages.cpp) | partition | students needed `<= k` |
| [10 Split array largest sum](../03-BS%20on%20Answers/10-split_array_largest_sum.cpp) | partition | subarrays needed `<= k` |
| [11 Painters' partition](../03-BS%20on%20Answers/11-painters_partition.cpp) | partition | painters needed `<= painters` |
| [12 Minimize max distance to gas station](../03-BS%20on%20Answers/12-minimize_max_distance_to_gas_station.cpp) | real-valued | stations needed `<= k` |
| [05 Median in a row-sorted matrix](../02-BS%20on%202D%20Arrays/05-median_in_row_sorted_matrix.cpp) | counting | elements `<= mid` `>=` required |

Next: [Binary Search on 2D Arrays and Two Sorted Arrays](06-BS-on-2D-and-Two-Arrays.md).
