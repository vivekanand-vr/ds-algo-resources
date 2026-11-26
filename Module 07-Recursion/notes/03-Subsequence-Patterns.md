# Subsequence Patterns — Take/Skip and the Start-Index Loop

> Choosing "some of the elements, in their original order" has exactly two standard recursive shapes.
> They build the same set of answers from two different trees — knowing both, and when to prefer each, covers most of the subsets / combinations / subsequences problems.

---

## Table of Contents

1. [Vocabulary](#1-vocabulary)
2. [Shape A — Take or Skip](#2-shape-a--take-or-skip)
3. [Shape B — The Start-Index Loop](#3-shape-b--the-start-index-loop)
4. [Comparing the Two Trees](#4-comparing-the-two-trees)
5. [The `i` vs `i + 1` Rule](#5-the-i-vs-i--1-rule)
6. [Why Index Order Removes Permutation Duplicates](#6-why-index-order-removes-permutation-duplicates)
7. [Target Sum Problems — A Family](#7-target-sum-problems--a-family)
8. [Don't Enumerate When You Only Need a Count](#8-dont-enumerate-when-you-only-need-a-count)
9. [Which Shape Should I Use?](#9-which-shape-should-i-use)
10. [Common Pitfalls](#10-common-pitfalls)
11. [Related Problems in This Module](#11-related-problems-in-this-module)

---

## 1. Vocabulary

| Term | Meaning | Count for `n` distinct elements |
| --- | --- | --- |
| **Subsequence** | keep the original order, skip any elements (contiguity not required) | `2ⁿ` |
| **Subset** | same count as subsequences; order inside a subset is irrelevant | `2ⁿ` |
| **Combination** | a subset of a given size / sum | depends on the constraint |
| **Subarray** | a *contiguous* subsequence | `n(n+1)/2` |
| **Permutation** | order *does* matter | `n!` |

A subsequence is chosen by an `n`-bit yes/no decision, one bit per element — hence `2ⁿ`.

For the examples below, `arr = [1, 2, 3]`.

---

## 2. Shape A — Take or Skip

At each index there are exactly **two** choices: put `arr[ind]` in, or leave it out. The recursion walks the array left to right.

```cpp
void solve(vector<int>& arr, int ind, int sum /*, state */) {
    if (ind == arr.size()) {            // every element decided
        /* record sum or the chosen subset */
        return;
    }
    solve(arr, ind + 1, sum + arr[ind]);   // take
    solve(arr, ind + 1, sum);              // skip
}
```

The tree for `[1, 2, 3]` and the running `sum`:

```
                          ind0, sum 0
                  take 1 /            \ skip 1
              ind1, sum 1              ind1, sum 0
           take 2/    \skip 2        take 2/    \skip 2
          ind2,3      ind2,1        ind2,2       ind2,0
         t3/  \s3    t3/  \s3      t3/  \s3     t3/  \s3
          6    3      4    1        5    2       3    0     <- 8 leaves, 2^3
```

- Depth `n`, exactly `2ⁿ` leaves → **`O(2ⁿ)` time, `O(n)` space**.
- The state is a **running value** (`sum`) passed by value, so there is nothing to undo.
- Used when the question is about *each element in or out*: subset sums, "is there a subsequence with sum `k`", counting subsets.

→ [07-subset_sum.cpp](../02-Subsequences%20Pattern/07-subset_sum.cpp) (collect `sum` at every leaf — 8 sums for 3 elements, duplicates kept)
→ [04-subsequences_with_sum_k.cpp](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp) (return `true` as soon as `sum == k`)

### 2.1 Recording the subset itself

Add a `curr` vector. Now you need the full choose / explore / undo:

```cpp
curr.push_back(arr[ind]);
solve(arr, ind + 1, curr);     // take
curr.pop_back();               // undo
solve(arr, ind + 1, curr);     // skip
```

### 2.2 Unlimited reuse in take/skip

To allow the *same* element again, **taking does not advance the index**:

```cpp
solve(arr, ind,     sum + arr[ind]);   // take, and stay: may take it again
solve(arr, ind + 1, sum);              // skip, and move on
```

This is Combination Sum in take/skip form. The loop form (next section) is what the problem file uses.

---

## 3. Shape B — The Start-Index Loop

Instead of asking "take or skip *this* element?", ask **"which element comes next?"** and loop over every remaining candidate. Recursion depth is the *size of the combination*, not the size of the array.

```cpp
void solve(vector<int>& arr, int ind, vector<int>& curr /*, state */) {
    /* maybe record curr here */
    for (int i = ind; i < (int)arr.size(); ++i) {
        curr.push_back(arr[i]);          // choose arr[i] as the NEXT element
        solve(arr, i + 1, curr);         // only look at elements AFTER i
        curr.pop_back();                 // undo
    }
}
```

The tree for `[1, 2, 3]` — every node is a subset:

```
                            []
              1 /            | 2           \ 3
              [1]           [2]            [3]
            2 / \ 3          | 3
         [1,2]  [1,3]      [2,3]
          | 3
       [1,2,3]
```

Each node corresponds to a *subset*; the edge label is "the next chosen element". Elements are always chosen in increasing index order, so `[1,2]` appears but `[2,1]` never does.

- Used when the answer has a **size** or a **sum target** on the chosen elements (combinations), or you want every subset as a list.
- The loop is also the natural place to **prune** (`break` when a sorted candidate overshoots) and to **skip duplicates** — see [04](04-Duplicates-and-Pruning.md).

→ [05-combination_sum.cpp](../02-Subsequences%20Pattern/05-combination_sum.cpp), [06-combination_sum_2.cpp](../02-Subsequences%20Pattern/06-combination_sum_2.cpp), [08-subsets_2.cpp](../02-Subsequences%20Pattern/08-subsets_2.cpp), [09-combination_sum_3.cpp](../02-Subsequences%20Pattern/09-combination_sum_3.cpp)

---

## 4. Comparing the Two Trees

| | Shape A — take / skip | Shape B — start-index loop |
| --- | --- | --- |
| Branching | binary (2 per node) | up to `n - ind` per node |
| Depth | always `n` | length of the combination, up to `n` |
| Answers live at | the leaves | every node (or those meeting a condition) |
| Number of nodes | `2^(n+1) - 1` | one per distinct subset (+ pruning shrinks it) |
| Pruning | add a condition before each call | `break` / `continue` inside the loop |
| Duplicate handling | awkward | one line (`i > ind && arr[i] == arr[i-1]`) |
| Best for | in/out decisions, sums, existence | combinations with a target or size, subsets as lists |

They are equivalent: the loop in Shape B is the "skip" branch of Shape A unrolled — "skip `arr[ind]`" followed by "take `arr[ind+1]`" is the same as "next element is `arr[ind+1]`", and so on.

---

## 5. The `i` vs `i + 1` Rule

The argument you pass in the recursive call is the entire difference between "reuse allowed" and "each element once".

| Recursive call | Next level starts at | Meaning | Problem |
| --- | --- | --- | --- |
| `solve(..., i, ...)` | the **same** index | the element may be chosen again | [Combination Sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) |
| `solve(..., i + 1, ...)` | the **next** index | each element is used at most once | [Combination Sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp), [Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp), [Combination Sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp) |

Never pass the parent's `ind` (the loop's start) — that lets later levels revisit *earlier* indices, which produces permutation duplicates and, with reuse, can loop forever.

---

## 6. Why Index Order Removes Permutation Duplicates

Combinations are unordered: `[2, 2, 3]` and `[3, 2, 2]` are the same answer. The start-index loop produces each exactly once because **the next level only looks at indices `≥ i`** (or `> i`):

```
candidates = [2, 3, 6, 7],  target = 7

root ─ pick 2 (i=0) ─ pick 2 (i=0) ─ pick 3 (i=1) ─ sum 7  ✓  [2, 2, 3]
                                  └ pick 2 (i=0) ─ ...
     ─ pick 3 (i=1) ─ only indices ≥ 1 are offered, so 2 can never follow 3
```

A path is a *non-decreasing index sequence*, and each multiset of candidates corresponds to exactly one such sequence. Without this rule you would need a `set` to de-duplicate, or you would list every permutation.

---

## 7. Target Sum Problems — A Family

The same skeleton with small changes covers the target-sum problems in this module.

| Problem | Reuse? | Duplicates in input? | Extra constraint | Recursive index | Complete when |
| --- | --- | --- | --- | --- | --- |
| Subsequence with sum `k` | no | maybe | existence only | `ind + 1` (Shape A) | `sum == k` |
| Combination Sum | **yes** | no (distinct) | — | `i` | `sum == target` |
| Combination Sum II | no | **yes** | no repeated combination | `i + 1` | `sum == target` |
| Combination Sum III | no | no (`1..9`) | exactly `k` numbers | `i + 1` | `size == k && sum == n` |
| Subset Sum | no | maybe | list every sum | `ind + 1` (Shape A) | `ind == n` |
| Subsets II | no | **yes** | no repeated subset | `i + 1` | every node |

Reading across the table, the three decisions you make for each new variant are:

1. **Reuse?** → `i` or `i + 1`.
2. **Duplicates in the input?** → sort + the `i > ind` skip ([04](04-Duplicates-and-Pruning.md)).
3. **What ends a branch?** → `sum == target`, `size == k`, `ind == n`, every node.

---

## 8. Don't Enumerate When You Only Need a Count

[Subsequences with sum condition](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp) asks *how many* non-empty subsequences have `min + max ≤ target`. It is a subsequence problem, but listing the subsequences would be `O(2ⁿ)`.

The observation: only the **minimum and maximum** matter, and order inside a subsequence does not — so **sort**, and choose them as two indices.

```
sorted nums,  left = index of the min,  right = index of the max

if nums[left] + nums[right] <= target:
    every subsequence with min = nums[left] and its other elements drawn
    from nums[left+1 .. right] is valid  ->  2^(right - left) of them, counted at once
    left++
else:
    nums[right] is too large to be the max for this min or any later min
    right--
```

`O(n log n)` instead of `O(2ⁿ)`. The lesson generalises: **if a property depends on only a few elements, sort and count with arithmetic** — do not run the decision tree.

(`2^(right-left)` is computed with the fast `power` from [01 §7](01-Recursion-Fundamentals.md#7-halving-the-problem--fast-exponentiation); precomputing `pow2[i]` removes the extra `log` factor.)

---

## 9. Which Shape Should I Use?

```
Is each element simply IN or OUT, with a running value (sum, count)?
    -> Shape A (take / skip), return a value or collect at the leaves.

Do I need combinations of a given SUM or SIZE, listed explicitly?
    -> Shape B (start-index loop).
       reuse allowed?          -> recurse with i
       each element once?      -> recurse with i + 1

Does the input contain duplicates and the output must not?
    -> Shape B, sort first, add  if (i > ind && arr[i] == arr[i-1]) continue;

Do I only need a count, or the answer depends on min/max only?
    -> don't recurse over subsets; sort and count with two pointers / arithmetic.

Are the same (index, remaining sum) states reached again and again?
    -> memoise it: dp[ind][sum] turns O(2^n) into O(n * target).
```

---

## 10. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| `i + 1` where reuse is wanted (or the reverse) | `[2,2,3]` missing / `[1,1]` from a single `1` | match the call to the problem statement ([§5](#5-the-i-vs-i--1-rule)) |
| `ind + 1` instead of `i + 1` inside the loop | most combinations never generated | pass the loop variable, not the start index |
| Checking `ind == n` before `sum == k` | a hit reached before the end is rejected | order base cases deliberately (`sum == k` first) |
| Take/skip returning `include \|\| exclude` | correct but explores after a hit | `if (take) return true;` |
| Treating "subset sum" as "sorted sums" | order is "take first", not sorted | sort the result if a sorted answer is required |
| `int` sums in subset-sum | overflow for large inputs | widen to `long long` |
| Recording `sum` but expecting the subset | no way to recover it | keep a `curr` vector |
| Listing when counting suffices | `O(2ⁿ)` instead of `O(n log n)` | check [§8](#8-dont-enumerate-when-you-only-need-a-count) first |

---

## 11. Related Problems in This Module

| Problem | Shape | Technique |
| --- | --- | --- |
| [03 Subsequences with sum condition](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp) | none — counting | sort + two pointers + `2^(right-left)` |
| [04 Subsequence with sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp) | A | take/skip, existence, `\|\|` |
| [05 Combination sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) | B | loop, recurse with `i` |
| [06 Combination sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp) | B | loop, `i + 1`, duplicate skip |
| [07 Subset sum](../02-Subsequences%20Pattern/07-subset_sum.cpp) | A | take/skip, collect at leaves |
| [08 Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp) | B | loop, `i + 1`, save at every node |
| [09 Combination sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp) | B | loop over `1..9`, size + sum |

Next: [Duplicates and Pruning](04-Duplicates-and-Pruning.md).
