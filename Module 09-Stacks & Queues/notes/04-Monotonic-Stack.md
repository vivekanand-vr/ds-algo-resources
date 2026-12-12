# Monotonic Stack — The Complete Reference

> Keep a stack whose values are always sorted (increasing or decreasing). Every element is pushed once and popped at most once, so a problem that looks like it needs a nested loop — *"for each element, find the nearest bigger/smaller one"* — runs in **O(n)**.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [Why It Is Linear](#2-why-it-is-linear)
3. [The Four Templates](#3-the-four-templates)
4. [Strict vs Non-Strict — Choosing the Pop Condition](#4-strict-vs-non-strict--choosing-the-pop-condition)
5. [Values vs Indices on the Stack](#5-values-vs-indices-on-the-stack)
6. [Variant — Circular Arrays](#6-variant--circular-arrays)
7. [Variant — Online / Streaming (Stock Span)](#7-variant--online--streaming-stock-span)
8. [The Contribution Technique — Sum of Subarray Minimums / Ranges](#8-the-contribution-technique--sum-of-subarray-minimums--ranges)
9. [Greedy Digit Removal — Remove K Digits](#9-greedy-digit-removal--remove-k-digits)
10. [Histogram Family — Largest Rectangle & Maximal Rectangle](#10-histogram-family--largest-rectangle--maximal-rectangle)
11. [Problems That Look Monotonic But Are Not (Here)](#11-problems-that-look-monotonic-but-are-not-here)
12. [Worked Examples](#12-worked-examples)
13. [Common Pitfalls](#13-common-pitfalls)
14. [Related Problems in This Module](#14-related-problems-in-this-module)

---

## 1. The Core Idea

For every element, find the **nearest element to one side that is greater (or smaller)**.

Brute force: for each `i`, scan outward — O(n²). The waste is rescanning elements that can never be an answer.

**Key observation (next greater, scanning right to left):** when `arr[i]` arrives, any element on the stack that is `<= arr[i]` can **never** be the *first greater* element for anything further left — `arr[i]` is closer and at least as large, so it blocks them. Pop them. What remains is a stack of **candidates**, and its top is the nearest greater element.

```
arr = {4, 8, 5, 2, 25}   next smaller, scanning right to left

i=4 (25)  stack []         -> -1      push 25     [25]
i=3 (2)   pop 25 (>= 2)    -> -1      push 2      [2]
i=2 (5)   top 2 < 5        ->  2      push 5      [2, 5]
i=1 (8)   top 5 < 8        ->  5      push 8      [2, 5, 8]
i=0 (4)   pop 8, pop 5     ->  2      push 4      [2, 4]
```

Because everything inconsistent has been popped, the stack is always **monotonic** — sorted bottom to top:

| Looking for | Pop while | Stack, bottom → top |
| --- | --- | --- |
| Next/previous **greater** | `top <= current` | strictly **decreasing** |
| Next/previous **smaller** | `top >= current` | strictly **increasing** |

---

## 2. Why It Is Linear

A `while` loop inside a `for` loop looks like O(n²), but each element is **pushed exactly once** and **popped at most once**. The total number of pops over the whole run is therefore ≤ n, no matter how many a single iteration performs.

```
total work = n pushes + (≤ n pops) + n answers = O(n)
```

Space is O(n) — the stack can hold everything (e.g. a strictly decreasing array for next-greater never pops).

---

## 3. The Four Templates

The same skeleton gives all four neighbour queries. Choose by **direction** (which side you want) and **comparison** (greater or smaller).

| Want | Scan | Pop while |
| --- | --- | --- |
| Next greater | right → left | `stk.top() <= x` |
| Next smaller | right → left | `stk.top() >= x` |
| Previous greater | left → right | `stk.top() <= x` |
| Previous smaller | left → right | `stk.top() >= x` |

```cpp
// Next greater element, scanning right to left
vector<int> nextGreater(vector<int>& a) {
    int n = a.size();
    vector<int> res(n);
    stack<int> stk;
    for (int i = n - 1; i >= 0; --i) {
        while (!stk.empty() && stk.top() <= a[i]) stk.pop();   // blocked by a[i]
        res[i] = stk.empty() ? -1 : stk.top();                 // nearest greater on the right
        stk.push(a[i]);
    }
    return res;
}
```

Flip `<=` to `>=` and you have **next smaller**. Run the loop left to right and you have **previous** greater/smaller. Everything in this note is a variation on these four.

### 3.1 Next Greater Element (subset query)

`arr1` is a subset of `arr2`. Compute the answer for **every value of `arr2`** in one pass, store it in an `unordered_map<value, nextGreater>`, then answer each `arr1` query with an O(1) lookup. Distinct values make the map safe.

The naive version stores answers per *index* and then scans `arr2` to find each query's position — O(n₁·n₂). The map removes that second scan: total **O(n₁ + n₂)**.

→ [01-next_greater_element.cpp](../03-Monotonic%20Stack%20%26%20Queue/01-next_greater_element.cpp)

### 3.2 Next Smaller Element

Exactly the template with `>=`. Pop on `>=` (not `>`) so that with duplicates the answer is *strictly* smaller.

→ [03-next_smaller_element.cpp](../03-Monotonic%20Stack%20%26%20Queue/03-next_smaller_element.cpp)

---

## 4. Strict vs Non-Strict — Choosing the Pop Condition

This is the single most important decision, and the source of most bugs.

**Rule 1 — match the question.** "Strictly greater" → pop on `<=` (an equal element is *not* an answer, so it must not stay). "Greater or equal" → pop on `<`.

**Rule 2 — when two sides must agree on ownership (contribution problems, §8), use *different* comparisons on the two sides.**

Why: if equal elements exist, several of them could each claim the same subarray. Break the tie asymmetrically so exactly one claims it:

```
leftmost equal element owns the subarray:
     left bound  : stop at an EQUAL element   (<=)
     right bound : do NOT stop at an equal    (<)
```

Using the same strict comparison on both sides counts a subarray once **per** equal minimum; using the same non-strict on both sides counts it **zero** times.

---

## 5. Values vs Indices on the Stack

| Store | When | Reason |
| --- | --- | --- |
| **Values** | only the neighbour's value is needed (NGE, next smaller) | simplest; duplicates behave naturally |
| **Indices** | you need *distance* or *position* (spans, histogram widths, subarray counts) | `arr[idx]` recovers the value, and `i - idx` gives the distance |
| **`(value, extra)` pairs** | the index is not enough / data is online (stock span) | no array to index into |

Indices are the safer default whenever a width or count is involved.

---

## 6. Variant — Circular Arrays

*Next Greater Element II.* The array wraps around, so an element may need to look at elements **before** it.

**Trick:** conceptually lay the array out **twice** (`nums + nums`); every circular successor of an element lies within the next `n` slots of the doubled array. Do **not** build it — read index `i` as `nums[i % n]`.

```cpp
for (int i = 2 * n - 1; i >= 0; --i) {
    while (!stk.empty() && stk.top() <= nums[i % n]) stk.pop();
    if (i < n) res[i] = stk.empty() ? -1 : stk.top();    // only real positions record an answer
    stk.push(nums[i % n]);
}
```

- Only `i < n` records an answer.
- The pass over `i ∈ [n, 2n)` is **warm-up**: it fills the stack with the wrap-around candidates before real positions are processed.
- `<=` matters for duplicates: an equal value is not a "greater" element.

Time **O(n)** (2n iterations, each element pushed/popped at most once).

→ [02-next_greater_elements_II.cpp](../03-Monotonic%20Stack%20%26%20Queue/02-next_greater_elements_II.cpp)

---

## 7. Variant — Online / Streaming (Stock Span)

Prices arrive one at a time; `next(price)` must return the **span**: how many consecutive days, ending today, had price `<=` today's.

That equals `today - (day of the previous strictly greater price)`, or `today` if there is none — the **previous greater element**, but computed online. A stack of past prices is exactly what an "online" setting allows (no looking ahead).

```cpp
int next(int price) {
    ++day;
    while (!stk.empty() && stk.top().first <= price) stk.pop();   // inside today's span; never needed again
    int span = stk.empty() ? day : day - stk.top().second;
    stk.push({price, day});
    return span;
}
```

Details that matter:

- **Store the day with each price.** The span is computed from day numbers, *not* from the stack size — popped days are gone from the stack but still belong to the span.
- **Pop on `<=`** so equal prices count toward the span (`5, 5, 5` → `1, 2, 3`).
- The stack is strictly **decreasing** bottom → top.

**Amortised O(1) per call**; O(n) space.

→ [04-Hard/02-online_stock_span.cpp](../04-Hard/02-online_stock_span.cpp)

---

## 8. The Contribution Technique — Sum of Subarray Minimums / Ranges

**Flip the question.** Instead of "what is the minimum of each subarray?" (O(n²) subarrays), ask: **"for each element, in how many subarrays is it the minimum?"** Its contribution is `arr[i] × count`.

`arr[i]` is the minimum of a subarray exactly when the subarray stays inside the stretch of elements that are not smaller than it:

```
        prev                  i                   next
   -1 ... [smaller]  | . . . [arr[i]] . . . |  [smaller] ... n
                       <- leftSpan ->  <- rightSpan ->

   leftSpan  = i - prev     (choices for the subarray's START)
   rightSpan = next - i     (choices for the subarray's END)
   count     = leftSpan * rightSpan          (start and end are independent)
```

`prev` / `next` are the indices of the nearest smaller elements on each side — **two monotonic-stack passes**, each O(n).

### 8.1 Sum of Subarray Minimums (mod 10⁹+7)

```
prev = previous smaller-or-equal   (pop while arr[top] >  arr[i])   -1 if none
next = next STRICTLY smaller       (pop while arr[top] >= arr[i])    n if none
answer = Σ arr[i] * (i - prev[i]) * (next[i] - i)   (mod 1e9+7)
```

Tie rule is exactly §4: **left stops at equal (≤), right does not (<)**, so only the *leftmost* equal minimum owns a subarray.

**Overflow:** the count reaches ~n²/4 and is multiplied by `arr[i]`. Do the arithmetic in `long long`; cast one factor *before* multiplying two `int`s (`leftSpan * rightSpan` as ints overflows), and reduce mod at each step.

→ [06-sum_of_subarray_minimums.cpp](../03-Monotonic%20Stack%20%26%20Queue/06-sum_of_subarray_minimums.cpp)

### 8.2 Sum of Subarray Ranges

`range = max − min`, so

```
Σ over subarrays of (max - min)  =  (Σ of subarray maximums)  −  (Σ of subarray minimums)
```

Two independent contribution sums, each with its own pair of stack passes:

| Sum | prev bound | next bound |
| --- | --- | --- |
| minimums | prev smaller-or-equal (`>` pops) | next strictly smaller (`>=` pops) |
| maximums | prev greater-or-equal (`<` pops) | next strictly greater (`<=` pops) |

**No modulo here.** The problem wants the *exact* sum. Reducing each sum mod M and then subtracting is wrong — `(a % M) − (b % M) ≠ (a − b) % M` once the reduced values stop being comparable. Plain `long long` suffices (≤ n²/2 subarrays × range ≤ 2·10⁹ is below ~10¹⁵ for n ≤ 1000).

→ [08-sum_of_subarray_ranges.cpp](../03-Monotonic%20Stack%20%26%20Queue/08-sum_of_subarray_ranges.cpp)

---

## 9. Greedy Digit Removal — Remove K Digits

Remove exactly `k` digits from a number string to make it as **small as possible**.

All results have the same length `n − k`, so the smallest number has the smallest digit as far **left** as possible — a smaller digit in a higher place beats anything to its right.

**Greedy rule:** scanning left to right, if the previous kept digit is **greater** than the current one, deleting it lets the smaller digit move one place left — always an improvement. So while removals remain and `kept.back() > digit`, pop.

```cpp
string kept;                                         // the stack; digits stay non-decreasing
for (char digit : num) {
    while (k > 0 && !kept.empty() && kept.back() > digit) { kept.pop_back(); k--; }
    kept.push_back(digit);
}
while (k > 0 && !kept.empty()) { kept.pop_back(); k--; }   // leftovers: largest digits are at the END
size_t firstNonZero = kept.find_first_not_of('0');
if (firstNonZero == string::npos) return "0";              // nothing, or all zeros
return kept.substr(firstNonZero);                          // strip leading zeros
```

- The kept digits form a **non-decreasing** monotonic stack. If removals are left after the scan, the biggest digits sit at the back — drop them from the back.
- **Leading zeros** appear when a non-zero digit in front of a `0` is removed (`"10200"` → `"0200"`). Strip them; an empty/all-zero result becomes `"0"`.
- `k == n` and `k == 0` need no special case (everything removed → `"0"`; nothing popped).
- A `string` is the stack (`back`, `push_back`, `pop_back`) and is already in order — no reversal.

Time **O(n)**, space **O(n)**.

→ [09-remove_k_digits.cpp](../03-Monotonic%20Stack%20%26%20Queue/09-remove_k_digits.cpp)

---

## 10. Histogram Family — Largest Rectangle & Maximal Rectangle

### 10.1 Largest Rectangle in a Histogram

The best rectangle has some bar as its **limiting (shortest) bar**. For a bar of height `h`, the widest rectangle of that height stretches left and right until it meets a **shorter** bar:

```
area(i) = h * (rightBound - leftBound - 1)
          leftBound / rightBound = indices of the nearest shorter bars
```

Two passes (previous smaller + next smaller) work, but **one pass** suffices. Keep a stack of **indices** with heights increasing bottom → top. When bar `i` arrives and is **not taller than the top**:

- `i` is the popped bar's **right bound** (first bar to its right that is shorter or equal).
- the element **below it on the stack** is its **left bound** (everything between was popped for being taller).

```cpp
for (int i = 0; i <= n; ++i) {
    int currHeight = (i == n) ? 0 : heights[i];            // sentinel 0 at i = n flushes the stack
    while (!stk.empty() && heights[stk.top()] >= currHeight) {
        int barHeight = heights[stk.top()]; stk.pop();
        int leftBound = stk.empty() ? -1 : stk.top();
        int width = i - leftBound - 1;
        bestArea = max(bestArea, barHeight * width);
    }
    stk.push(i);
}
```

- **Empty stack ⇒ `leftBound = -1`** (nothing shorter on the left, so the rectangle reaches index 0; width = `i`).
- **Equal heights** are fine on `>=`: the earlier equal bar gets a narrower rectangle, but the later one sees the same left bound and spans the whole run.
- The sentinel height `0` at index `n` is shorter than everything and pops the rest.

**O(n)** time, **O(n)** space.

→ [10-largest_rectangle_in_histogram.cpp](../03-Monotonic%20Stack%20%26%20Queue/10-largest_rectangle_in_histogram.cpp)

### 10.2 Maximal Rectangle (binary matrix)

Treat **every row as the ground of a histogram**: `height[j]` = number of consecutive `'1'`s going *up* from this row, ending at this row. Any all-ones rectangle has a bottom row, and at that row it is exactly a rectangle inside the histogram — so the answer is the best 10.1 over all rows.

```cpp
heights[col] = (matrix[row][col] == '1') ? heights[col] + 1 : 0;   // O(cols) per row, built from the row above
bestArea = max(bestArea, largestRectangleArea(heights));
```

Time **O(rows × cols)**, space **O(cols)**.

→ [11-maximal_rectangle.cpp](../03-Monotonic%20Stack%20%26%20Queue/11-maximal_rectangle.cpp)

---

## 11. Problems That Look Monotonic But Are Not (Here)

Two files sit in the monotonic-stack folder but are solved with other techniques in this repo. Worth knowing so the technique index stays honest:

| Problem | Technique actually used | Monotonic alternative |
| --- | --- | --- |
| [04 Count greater on right (queries)](../03-Monotonic%20Stack%20%26%20Queue/04-count_greater_on_right_queries.cpp) | **Brute force** O(n²) count per index, then O(1) query lookups | Not a plain monotonic-stack problem; the efficient route is a Fenwick tree / merge sort over compressed values → O(n log n) |
| [05 Trapping rain water](../03-Monotonic%20Stack%20%26%20Queue/05-trapping_rain_water.cpp) | **Prefix max + suffix max** (`water[i] = min(leftMax[i], rightMax[i]) - height[i]`), O(n) time / O(n) space — see [Arrays: Prefix Sum §7](../../Module%2003-Arrays/notes/02-Prefix-Sum.md) | Two pointers → O(1) space (advance the side with the smaller max); or a monotonic stack that fills water **layer by layer** between bars |

---

## 12. Worked Examples

### 12.1 Next smaller — `{1, 3, 0, 0, 1, 2, 4}` (duplicates)

Scanning right to left, pop on `>=`:

| i | arr[i] | stack before | popped | res[i] | stack after |
| --- | --- | --- | --- | --- | --- |
| 6 | 4 | `[]` | — | −1 | `[4]` |
| 5 | 2 | `[4]` | 4 | −1 | `[2]` |
| 4 | 1 | `[2]` | 2 | −1 | `[1]` |
| 3 | 0 | `[1]` | 1 | −1 | `[0]` |
| 2 | 0 | `[0]` | 0 | −1 | `[0]` |
| 1 | 3 | `[0]` | — | 0 | `[0, 3]` |
| 0 | 1 | `[0, 3]` | 3 | 0 | `[0, 1]` |

**Answer: `{0, 0, -1, -1, -1, -1, -1}`.** At i = 2 the equal `0` (index 3) is popped — an equal element is **not** strictly smaller, which is why the condition is `>=`.

### 12.2 Sum of subarray minimums — `{3, 1, 2, 4}`

| i | arr[i] | prev (≤) | next (<) | leftSpan | rightSpan | count | contribution |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 3 | −1 | 1 | 1 | 1 | 1 | 3 |
| 1 | 1 | −1 | 4 | 2 | 3 | 6 | 6 |
| 2 | 2 | 1 | 4 | 1 | 2 | 2 | 4 |
| 3 | 4 | 2 | 4 | 1 | 1 | 1 | 4 |

**Answer: 3 + 6 + 4 + 4 = 17.** (`arr[1] = 1` is the minimum of all 6 subarrays that contain it — 2 starts × 3 ends.)

### 12.3 Remove K digits — `"1432219"`, `k = 3`

| digit | action | kept | k left |
| --- | --- | --- | --- |
| 1 | push | `1` | 3 |
| 4 | `1 > 4`? no; push | `14` | 3 |
| 3 | pop 4; push | `13` | 2 |
| 2 | pop 3; push | `12` | 1 |
| 2 | `2 > 2`? no; push | `122` | 1 |
| 1 | pop 2; push | `121` | 0 |
| 9 | k = 0; push | `1219` | 0 |

**Answer: `"1219"`.**

### 12.4 Largest rectangle — `{2, 1, 5, 6, 2, 3}` → 10

Key events: at `i = 4` (height 2) the bars `6` then `5` pop. Popping `6`: left bound = index 2 (`5`), width = 4 − 2 − 1 = 1, area 6. Popping `5`: left bound = index 1 (`1`), width = 4 − 1 − 1 = 2, area **10**. Final flush pops the rest; none exceeds 10.

---

## 13. Common Pitfalls

1. **Wrong pop comparison.** `<=` vs `<` decides whether duplicates are answers. Re-read the problem: *strictly* greater? greater-or-equal?
2. **Same comparison on both sides in a contribution problem** → subarrays with equal extremes counted multiple times or not at all. Use `<=` on one side and `<` on the other.
3. **Storing values when you need distances.** Spans, widths and counts need **indices**.
4. **Empty-stack default.** Next greater/smaller → `-1` (or `n` when it is an *index* bound); previous → `-1`. Mixing these shifts every span by one.
5. **`int` overflow in products.** `leftSpan * rightSpan * arr[i]` — use `long long`, cast before the first multiplication.
6. **Taking `% MOD` where the problem wants the exact value** (sum of ranges): the subtraction breaks.
7. **Forgetting the flush.** Histogram needs a sentinel height `0` at index `n`, or bars left on the stack are never evaluated.
8. **Circular arrays: recording answers for `i ≥ n`** (or building the doubled array unnecessarily). Use `i % n` and record only `i < n`.
9. **Stock span: computing the span from `stk.size()`.** Popped days are still part of the span — store and subtract day numbers.
10. **Remove K digits: forgetting leftover `k`, or leading zeros, or the all-removed case** (`"10"`, `k = 2` → `"0"`).
11. **Assuming a `while` loop inside a `for` is O(n²).** It is O(n) amortised — each element is popped at most once.

---

## 14. Related Problems in This Module

| Problem | Variant | File |
| --- | --- | --- |
| Next greater element | Subset query via map | [01](../03-Monotonic%20Stack%20%26%20Queue/01-next_greater_element.cpp) |
| Next greater elements II | Circular, `i % n` over 2n | [02](../03-Monotonic%20Stack%20%26%20Queue/02-next_greater_elements_II.cpp) |
| Next smaller element | Flipped comparison | [03](../03-Monotonic%20Stack%20%26%20Queue/03-next_smaller_element.cpp) |
| Count greater on right | Brute force baseline (see §11) | [04](../03-Monotonic%20Stack%20%26%20Queue/04-count_greater_on_right_queries.cpp) |
| Trapping rain water | Prefix/suffix max (see §11) | [05](../03-Monotonic%20Stack%20%26%20Queue/05-trapping_rain_water.cpp) |
| Sum of subarray minimums | Contribution technique, mod | [06](../03-Monotonic%20Stack%20%26%20Queue/06-sum_of_subarray_minimums.cpp) |
| Asteroid collision | Stack simulation — see [02](02-Stack-Matching-and-Auxiliary-Stacks.md) | [07](../03-Monotonic%20Stack%20%26%20Queue/07-asteroid_collision.cpp) |
| Sum of subarray ranges | Max-sum − min-sum | [08](../03-Monotonic%20Stack%20%26%20Queue/08-sum_of_subarray_ranges.cpp) |
| Remove K digits | Greedy increasing stack | [09](../03-Monotonic%20Stack%20%26%20Queue/09-remove_k_digits.cpp) |
| Largest rectangle in histogram | Bounds from one stack pass | [10](../03-Monotonic%20Stack%20%26%20Queue/10-largest_rectangle_in_histogram.cpp) |
| Maximal rectangle | Row-by-row histogram | [11](../03-Monotonic%20Stack%20%26%20Queue/11-maximal_rectangle.cpp) |
| Online stock span | Streaming previous-greater | [04-Hard/02](../04-Hard/02-online_stock_span.cpp) |

See also: [05-Monotonic-Deque.md](05-Monotonic-Deque.md) (the two-ended sibling), [Arrays: Subarrays](../../Module%2003-Arrays/notes/01-Subarrays.md) (counting formulas), [Strings](../../Module%2005-Strings/notes/)

---

## Cheat Sheet

| Task | Tool | Complexity |
| --- | --- | --- |
| Next / previous greater | Decreasing stack, pop on `<=` | O(n) / O(n) |
| Next / previous smaller | Increasing stack, pop on `>=` | O(n) / O(n) |
| Circular array | Scan `2n`, index `i % n`, record `i < n` | O(n) / O(n) |
| Online (stream) | Stack of `(value, day)` | O(1) amortised per call |
| Σ of subarray min/max | Contribution: `arr[i] * leftSpan * rightSpan`, `<=` on one side, `<` on the other | O(n) / O(n) |
| Σ of subarray ranges | Σ max − Σ min, **no** modulo | O(n) / O(n) |
| Smallest number after removing k digits | Increasing stack of digits, strip leading zeros | O(n) / O(n) |
| Largest rectangle | Pop on `>=`, `width = i - newTop - 1`, sentinel `0` at `n` | O(n) / O(n) |
| Maximal rectangle | Per-row heights + histogram | O(rows·cols) / O(cols) |
