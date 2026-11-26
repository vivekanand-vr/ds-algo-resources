# Duplicates and Pruning — Keeping the Tree Small and the Output Unique

> Two separate problems with two separate fixes.
> **Duplicates** make the *output* wrong (the same answer listed twice) — fix with sort + `i > ind` skip.
> **Pruning** makes the *search* slow (dead branches explored) — fix with a sorted `break` or a validity check before recursing.

---

## Table of Contents

1. [Two Different Problems](#1-two-different-problems)
2. [Where Duplicate Answers Come From](#2-where-duplicate-answers-come-from)
3. [The Rule: Sort, Then Skip at the Same Level](#3-the-rule-sort-then-skip-at-the-same-level)
4. [Why `i > ind` and Not `i > 0`](#4-why-i--ind-and-not-i--0)
5. [A Full Trace — Subsets II](#5-a-full-trace--subsets-ii)
6. [Alternatives to the Skip Rule](#6-alternatives-to-the-skip-rule)
7. [Pruning with a Sorted `break`](#7-pruning-with-a-sorted-break)
8. [Pruning Earlier — Validity Before the Call](#8-pruning-earlier--validity-before-the-call)
9. [Base-Case Tightening](#9-base-case-tightening)
10. [What Pruning Does and Does Not Change](#10-what-pruning-does-and-does-not-change)
11. [Common Pitfalls](#11-common-pitfalls)
12. [Related Problems in This Module](#12-related-problems-in-this-module)

---

## 1. Two Different Problems

| | Duplicates | Pruning |
| --- | --- | --- |
| What goes wrong | the same combination / subset appears more than once | the search visits branches that cannot succeed |
| Visible as | wrong output | slow output |
| Fix | **sort**, then skip an equal value already tried *at this level* | stop the loop (`break`) or refuse the call |
| Changes the answer? | **yes** — it removes the repeats | **no** — same answers, fewer calls |
| Needs sorted input? | yes (equal values must be adjacent) | yes for `break` (later values must be larger) |

Both rely on the same preparation step, which is why most solutions start with `sort(...)`.

---

## 2. Where Duplicate Answers Come From

Take `nums = [1, 2, 2]`. The two `2`s are different *positions* but the same *value*.

```
subset "[1, 2]" can be built as:   {index 0, index 1}   or   {index 0, index 2}
```

The algorithm distinguishes indices, but the answer only contains values — so the two paths produce an identical subset, and without a fix the output would contain `[1,2]` twice. For `[1,2,2]` that makes **8 subsets instead of 6** (`[1,2]` and `[2]` each twice).

The fix cannot be "remove all equal values" — `[2, 2]` is a legitimate subset. The rule has to be subtle: *an equal value may appear again deeper in the same path, but not as an alternative at the same step.*

---

## 3. The Rule: Sort, Then Skip at the Same Level

```cpp
sort(arr.begin(), arr.end());                  // equal values become adjacent

for (int i = ind; i < n; ++i) {
    if (i > ind && arr[i] == arr[i - 1]) continue;   // same value already tried here
    /* choose arr[i], recurse with i + 1, undo */
}
```

Read it as: *"At this step I am choosing the next element. If I already tried this value as the next element, trying it again would explore an identical subtree — skip it."*

Because the array is sorted, the value just before `arr[i]` is `arr[i-1]`; if they are equal, then `arr[i-1]` was tried in the previous loop iteration of **this same call** (when `i - 1 ≥ ind`).

---

## 4. Why `i > ind` and Not `i > 0`

`i == ind` is the **first** candidate tried by this call, so it is never a repeat *of this call's earlier tries*. Only `i > ind` can be a repeat.

| Condition | Behaviour on `[1, 2, 2]` |
| --- | --- |
| `i > ind` ✓ | allows `[2, 2]` — the second `2` sits at `i == ind` one level down |
| `i > 0` ✗ | wrongly **skips** the second `2` even one level down → `[2, 2]` is lost |

The distinction is *"same level"* vs *"same value"*:

```
Same value at DIFFERENT levels (a path)     [2, 2]   -> allowed, it is a genuine repeat in the answer
Same value at the SAME level (siblings)     {i=1 or i=2 as "the next element"} -> identical subtrees, skip
```

`i > ind` is exactly "this is not the first sibling at this level". Remember it as **"skip siblings, not descendants"**.

---

## 5. A Full Trace — Subsets II

`nums = [1, 2, 2]` (already sorted). Each call saves `curr`, then loops `i = ind .. n-1`.

```
solve(ind=0, [])           save []
  i=0  take 1 -> solve(ind=1, [1])        save [1]
         i=1  take 2 -> solve(ind=2, [1,2])      save [1,2]
                i=2  (i == ind, first sibling)  take 2 -> solve(ind=3, [1,2,2])   save [1,2,2]
         i=2  i > ind(1) and arr[2]==arr[1]  ->  SKIP        (would repeat [1,2])
  i=1  take 2 -> solve(ind=2, [2])        save [2]
         i=2  (i == ind, first sibling)  take 2 -> solve(ind=3, [2,2])      save [2,2]
  i=2  i > ind(0) and arr[2]==arr[1]  ->  SKIP               (would repeat [2])
```

Saved, in order: `[]`, `[1]`, `[1,2]`, `[1,2,2]`, `[2]`, `[2,2]` — **6 subsets**, no repeats, and `[2, 2]` survives.

The same rule gives Combination Sum II its output. In `[10, 1, 2, 7, 6, 1, 5]`, target 8, sorted to `[1, 1, 2, 5, 6, 7, 10]`: `[1, 1, 6]` is allowed (the second `1` is at `i == ind` one level down) but `[1, 7]` is produced only once.

---

## 6. Alternatives to the Skip Rule

| Approach | Idea | Trade-off |
| --- | --- | --- |
| **Sort + `i > ind` skip** *(used here)* | skip equal siblings | `O(1)` extra space, needs sorting |
| `set<vector<int>>` | generate everything, let the set de-duplicate | simple, but explores the duplicate subtrees and pays `O(n)` per insert |
| `used[]` array (permutation style) | `if (i>0 && arr[i]==arr[i-1] && !used[i-1]) continue;` | needed when you re-scan from index 0 (permutations); unnecessary with a start index |
| Frequency map | for each *distinct* value choose how many copies `0..count` to take | clean, no skip logic, different bookkeeping |

The start-index loop plus the `i > ind` skip is the lightest of these, which is why both Combination Sum II and Subsets II use it.

---

## 7. Pruning with a Sorted `break`

When all candidates are **positive** and the array is **sorted ascending**, if `sum + arr[i]` already exceeds the target, so does `sum + arr[j]` for every `j > i`. The whole rest of the loop is dead:

```cpp
for (int i = ind; i < n; ++i) {
    if (sum + arr[i] > target) break;        // every later candidate is at least as big
    curr.push_back(arr[i]);
    solve(i, curr, sum + arr[i]);
    curr.pop_back();
}
```

Compare with the unpruned version, which checks at the *top* of the call:

```cpp
void solve(...) {
    if (sum > target) return;                // the call was made, only to return at once
    if (sum == target) { save; return; }
    ...
}
```

| | Top-of-call check | Sorted `break` |
| --- | --- | --- |
| Calls made for an overshooting candidate | one per candidate | **none** — the loop ends |
| Loop iterations after the first overshoot | all remaining, each a wasted call | **zero** |
| Needs sorting? | no | yes |
| Needs positive values? | yes (to be a valid cut-off) | yes |

Once the `break` is in place, the top-of-call `sum > target` check is unnecessary — a call that would overshoot is never made — so it can be deleted. Both [Combination Sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) and [Combination Sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp) do this.

**Combination Sum II has both rules in one loop.** The duplicate `continue` and the overshoot `break` are independent, so either order is correct; the file puts the `continue` first so the two rules read as separate lines.

**Side effect to document:** sorting reorders the caller's array. Copy it first if the original order is needed (the `main()` of each file does this).

---

## 8. Pruning Earlier — Validity Before the Call

Instead of making a bad call and returning, **refuse to make it**.

```cpp
// valid parentheses
if (open < n)     { /* add '(' */ solve(open + 1, close, ...); }
if (close < open) { /* add ')' */ solve(open, close + 1, ...); }
```

```cpp
// binary strings with no "11"
solve(... + '0' ...);                          // always allowed
if (curr.empty() || curr.back() == '0')        // '1' only after a '0' or at the start
    solve(... + '1' ...);
```

An invalid prefix is never created, so its subtree never exists, and **every call made lies on a path to at least one answer**. That is what makes the cost *output-sensitive* — see [05](05-Constrained-Generation.md). Compare with "generate all `2^n`, filter afterwards", which pays for all the dead ends.

| Style | When to use |
| --- | --- |
| validity check **before** the recursive call (`if (cond) solve(...)`) | the rule depends on small state you already hold (`open`, `close`, last char) |
| `break` in a sorted loop | a monotone cut-off exists (`sum + arr[i] > target`) |
| check at the **top** of the call (`if (sum > k) return;`) | the cut-off is easier to state about the state you were *given* |

---

## 9. Base-Case Tightening

A base case that fires one level late wastes work. In [Combination Sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp):

```cpp
if (curr.size() == k && sum == n) { save; return; }
if (curr.size() > k) return;                      // as written
```

A combination of exactly `k` numbers whose sum is **not** `n` is not caught by `size > k` — it recurses, tries to add one more number, and only then returns, one level deeper. The cleaner form:

```cpp
if (curr.size() == k) {
    if (sum == n) save;
    return;                       // size k reached: nothing more can be added either way
}
```

Plus an optional `break` on `sum + arr[i] > n`. With only 9 numbers (`≤ 512` subsets) none of this changes the running time noticeably — but the habit matters on larger inputs.

Similarly, in [Subsequence with sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp), checking `sum == k` **first** (before `ind == n`) makes a hit accepted as soon as it appears, and `k = 0` returns `true` immediately because the empty subsequence already matches.

---

## 10. What Pruning Does and Does Not Change

| Property | After pruning |
| --- | --- |
| The set of answers | **identical** |
| Their order in the output | may change (does not matter when "any order" is allowed) |
| Worst-case big-O | **unchanged** — an adversarial input can still force the full tree |
| Typical running time | much lower — whole subtrees removed |

Say it precisely in complexity notes: *"Pruning does not change the worst-case bound; it removes dead branches."*

---

## 11. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Skip rule without sorting | equal values not adjacent → skip never fires | `sort` first |
| `i > 0` instead of `i > ind` | legitimate repeats like `[2,2]` / `[1,1,6]` lost | use `i > ind` |
| `i > ind` but recursing with `ind + 1` | wrong subtrees | recurse with `i + 1` |
| Sorted `break` with **negative** values | correct combinations cut off | only valid for non-negative values (otherwise use `continue` or no pruning) |
| Pruning with `continue` instead of `break` | right answer, no speed-up | `break` once the array is sorted |
| Forgetting that `sort` mutates the argument | caller's data reordered | copy first |
| Keeping both `if (sum > k) return;` and the `break` | harmless but redundant | drop the top-of-call check |
| Dedup by `set` when a skip rule is available | extra memory and time | prefer the sort + skip |

---

## 12. Related Problems in This Module

| Problem | Duplicates | Pruning |
| --- | --- | --- |
| [05 Combination sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) | none (distinct input) | sorted `break` on `sum + arr[i] > target` |
| [06 Combination sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp) | sort + `i > ind` skip | sorted `break` |
| [08 Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp) | sort + `i > ind` skip | none — no target to stop on |
| [09 Combination sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp) | none (`1..9`) | tighter base case, optional `break` |
| [01 Binary strings](../02-Subsequences%20Pattern/01-generate_binary_strings_with_1s.cpp) | n/a | validity before the call |
| [02 Valid parentheses](../02-Subsequences%20Pattern/02-generate_all_valid_parenthesis.cpp) | n/a | validity before the call |

Next: [Constrained Generation](05-Constrained-Generation.md).
