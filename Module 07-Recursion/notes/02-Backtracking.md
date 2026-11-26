# Backtracking — Choose, Explore, Undo

> Build an answer one decision at a time. At every step try each option, recurse on it, then **take it back** so the next option starts from the same state.
> Backtracking is a depth-first walk over a **decision tree**; the code is just that tree written as a function.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [The Decision Tree](#2-the-decision-tree)
3. [The Template](#3-the-template)
4. [The Three Design Questions](#4-the-three-design-questions)
5. [Choose, Explore, Undo — and Why Undo Exists](#5-choose-explore-undo--and-why-undo-exists)
6. [Pass by Value or by Reference](#6-pass-by-value-or-by-reference)
7. [Where to Save the Answer](#7-where-to-save-the-answer)
8. [Saving a Copy](#8-saving-a-copy)
9. [Existence, Enumeration, Counting](#9-existence-enumeration-counting)
10. [Backtracking vs Plain Recursion vs DP](#10-backtracking-vs-plain-recursion-vs-dp)
11. [Complexity](#11-complexity)
12. [Common Pitfalls](#12-common-pitfalls)
13. [Every Backtracking Problem in This Module](#13-every-backtracking-problem-in-this-module)

---

## 1. The Core Idea

Some answers are *sequences of decisions*: which letter goes in position 1, then position 2, …; which elements to include in the subset. You cannot see the right sequence in advance, so you **try** a decision, see where it leads, and if it is a dead end (or you have collected the answer), step back and try the next one.

The "step back" is the whole trick: the state (the partial answer) must be restored exactly, so the next branch starts clean.

---

## 2. The Decision Tree

Every backtracking problem is a tree:

- **node** = a partial answer (the choices made so far)
- **edge** = one choice
- **leaf / chosen nodes** = complete answers

For `n = 2` valid parentheses:

```
                         ""
                         | (
                        "("
                  (  /       \  )
              "(("             "()"
               | )               | (
             "(()"             "()("
               | )               | )
            "(())"            "()()"        <- the two answers
```

Notice what is *absent*: `")"`, `"))"`, `"(()("`. A move is only drawn if it can still lead to an answer. **Pruning** = refusing to create a bad edge, so its entire subtree never exists.

---

## 3. The Template

```cpp
void solve(/* position, current state, output */) {
    if (/* complete */) {            // base case: record the answer
        res.push_back(curr);
        return;
    }
    for (/* each option at this step */) {
        if (/* option is invalid */) continue;   // or break, if all later ones are invalid too
        curr.push_back(option);      // 1. choose
        solve(/* next position */);  // 2. explore
        curr.pop_back();             // 3. undo
    }
}
```

Two variants of the loop:

| Variant | Loop looks like | Used when |
| --- | --- | --- |
| **fixed positions** | `for each letter c of digits[index]` → recurse `index + 1` | the answer has a fixed shape (one letter per digit, `2n` brackets) |
| **start-index loop** | `for (i = ind; i < n; ++i)` → recurse `i` or `i + 1` | choosing a *subset* of the input, in index order |

The two loop variants are compared in detail in [03 — Subsequence Patterns](03-Subsequence-Patterns.md).

---

## 4. The Three Design Questions

Before writing any backtracking solution, answer these. The code falls out of them.

| Question | Answer for *Combination Sum* | Answer for *Phone Letters* |
| --- | --- | --- |
| **1. What is the state?** (what must the function remember) | `curr`, running `sum`, start index `ind` | `curr`, `index` into `digits` |
| **2. What are the choices at one step?** | any candidate from `ind` onward | any letter on key `digits[index]` |
| **3. When is the answer complete?** | `sum == target` | `index == digits.length()` |

A fourth, optional question — **"which choices are provably useless?"** — is the pruning rule (`sum + arr[i] > target` → stop; `close < open` required before `)`).

---

## 5. Choose, Explore, Undo — and Why Undo Exists

```cpp
curr.push_back(x);        // choose
solve(...);               // explore: curr now contains x
curr.pop_back();          // undo: curr is exactly as it was before the push
```

Without the undo, `curr` would still contain `x` when the loop moves on to the next option, so the second branch would build on top of the first branch's leftovers.

```
curr = []
  push 2   curr = [2]          explore ...
  (no undo)                    curr is STILL [2]
  push 3   curr = [2, 3]       <- wrong: this branch should start from []
```

**The invariant:** *when `solve` returns, the state is exactly what it was when it was called.* Every push is matched by one pop, in the same function.

---

## 6. Pass by Value or by Reference

Both appear in this module. Both are correct; they differ in cost and in how much the undo matters.

| | By reference (`string& curr`, `vector<int>& curr`) | By value (`string curr`, `vector<int> curr`) |
| --- | --- | --- |
| Cost per call | `O(1)` | copies the whole container, `O(length)` |
| Undo needed? | **mandatory, everywhere** — one shared object | still needed between a frame's own branches; only the **last** pop in a frame is redundant |
| Saving the answer | copy when saved | the copy already exists |

**By value does not remove the undo.** The callee receives a copy, so whatever the callee pushes can never leak back into the caller. But the *caller* keeps using its own local `curr` for its next branch, so it must still restore it:

```cpp
// valid parentheses, curr passed BY VALUE
if (open < n)   { curr.push_back('('); solve(open + 1, ..., curr, ...); curr.pop_back(); }
if (close < open) { curr.push_back(')'); solve(..., open, close + 1, curr, ...); curr.pop_back(); }
//                  without the first pop_back, this push builds "()" on top of "(" -> wrong
```

Likewise in a `for` loop that pushes `arr[i]` each iteration, dropping the pop makes `curr` accumulate across iterations. In both cases only the pop after a frame's *final* branch is redundant — which is not worth special-casing.

The safe rule: **always write the undo**. It costs nothing and it makes the pattern visible. Pass by reference when the string/vector is large and the recursion is deep, since that avoids the per-call copy.

The scalar part of the state (`sum`, `open`, `close`, `ind`) is always passed **by value**: each call has its own, so it is "undone" automatically when the call returns. That is why `solve(..., sum + arr[i], ...)` needs no matching `sum -= arr[i]`.

---

## 7. Where to Save the Answer

Two shapes. The base case differs.

### 7.1 Save at the leaves only

The answer is only complete when *all* decisions are made.

```cpp
if (ind == n) { res.push_back(sum); return; }      // subset sum: after deciding every element
if (curr.length() == 2 * n) { ... return; }        // parentheses: all 2n characters placed
if (index == digits.length()) { ... return; }      // phone letters: every digit has a letter
```

### 7.2 Save at every node

Every partial answer is already a valid answer — so record it on **entry**, before the loop.

```cpp
void solve(arr, res, curr, ind) {
    res.push_back(curr);                       // every path from the root is a valid subset
    for (int i = ind; i < n; ++i) { ... }
}
```

This is [Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp): the empty subset, `[1]`, `[1,2]`, … are all answers.

### 7.3 Save when a *condition* is met

```cpp
if (sum == target) { res.push_back(curr); return; }                 // Combination Sum I, II
if (curr.size() == k && sum == n) { res.push_back(curr); return; }  // Combination Sum III
```

A condition-based base case returns immediately once it saves — nothing deeper can improve on a match when all values are positive.

| Shape | Number of saved answers | Seen in |
| --- | --- | --- |
| leaves only | the number of leaves | subset sum, parentheses, binary strings, phone letters |
| every node | the number of nodes | Subsets II |
| on a condition | only those matching | combination sums, subsequence sum `k` |

---

## 8. Saving a Copy

`res.push_back(curr)` **copies** `curr` into the result. That is deliberate: `curr` keeps changing as the recursion continues, so storing a *reference* to it would leave you with the final (empty) state repeated everywhere.

That copy costs `O(length of curr)`. It is why the time complexity of most generators carries an extra factor:

```
Subsets II:      O(n · 2ⁿ)     up to 2ⁿ answers, each copied in O(n)
Phone letters:   O(n · 4ⁿ)     up to 4ⁿ answers, each copied in O(n)
Parentheses:     O(4ⁿ / √n)    Catalan(n) answers of length 2n
```

---

## 9. Existence, Enumeration, Counting

The same tree answers three different questions. Choose the cheapest.

| Question | Return type | Combine the two branches with |
| --- | --- | --- |
| *Does one exist?* | `bool` | `include \|\| exclude` — stop at the first `true` |
| *How many?* | `int` / `long long` | `include + exclude` |
| *List them all* | `vector<...>` (output parameter) | push to the result at the base case |

Existence — [Subsequence with sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp):

```cpp
bool include = solve(arr, sum + arr[ind], ind + 1, k);
bool exclude = solve(arr, sum, ind + 1, k);
return include || exclude;
```

Note that both calls run **before** the `||` is evaluated, so the search keeps going after a hit. Returning early is a free improvement:

```cpp
if (solve(arr, sum + arr[ind], ind + 1, k)) return true;
return solve(arr, sum, ind + 1, k);
```

It does not change the worst case, only how soon the search can stop.

**If you only need a count, do not enumerate.** [Subsequences with sum condition](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp) counts subsequences with `2^(right-left)` arithmetic and two pointers in `O(n log n)`, where listing them would be `O(2ⁿ)`.

---

## 10. Backtracking vs Plain Recursion vs DP

| | Plain recursion | Backtracking | Dynamic programming |
| --- | --- | --- | --- |
| Shape | one smaller call | many branches, with undo | many branches, with **memoised** results |
| State restored? | not needed | yes — that is the point | n/a, state is the table index |
| Repeated sub-problems | none | exist but are ignored | exist and are **cached** |
| Output | one value | *all* solutions | one value (count / min / max / exists) |

Backtracking is the right tool when you must **list every solution** — a table cannot hold them. If the question is *"is it possible?"*, *"how many?"* or *"what is the best?"* and the same `(position, remainder)` states recur, DP turns the `O(2ⁿ)` search into `O(n · target)`.

---

## 11. Complexity

```
time  ≈  (number of nodes in the decision tree)  ×  (work per node)
space ≈  depth of the recursion  (+ the output)
```

| Tree | Nodes | Depth | Example |
| --- | --- | --- | --- |
| binary: take / skip | `2^(n+1) - 1` | `n` | subset sum, sum `k` |
| `n`-ary start-index loop | up to `2ⁿ` (each subset once) | `n` | Subsets II, Combination Sum II/III |
| `k`-ary per position | up to `kⁿ` | `n` | phone letters (`k ≤ 4`) |
| unbounded reuse | up to `n^(t/m)` | `t / m` | Combination Sum (`t` = target, `m` = smallest) |

Pruning does **not** change the worst-case bound, it removes dead branches: for the sorted `break` the answers are identical and so is the big-O, but far fewer calls are made.

---

## 12. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| No undo after the recursive call | later branches contain earlier choices | `curr.pop_back()` right after `solve(...)` |
| Undo placed inside an `if` that the push is outside of | `curr` grows without bound or shrinks past empty | the pop must be in the same scope as, and mirror, the push |
| Saving a reference instead of a copy | every answer is identical/empty | `res.push_back(curr)` copies — keep it a value copy |
| Recursing with `i` when it should be `i + 1` (or the reverse) | an element reused when it should not be, or never reused | `i` = reuse allowed, `i + 1` = once only |
| Recursing with `ind + 1` inside a start-index loop | combinations get skipped | pass `i`/`i + 1`, **not** the parent's `ind` |
| Not sorting before the duplicate skip | duplicates survive | sort so equal values are adjacent ([04](04-Duplicates-and-Pruning.md)) |
| Mutating the caller's array (`sort`) without saying so | caller's input reordered | copy it first, or document it |
| `size_t` compared to `int` | signed/unsigned warning, or a wrong comparison for `-1` | cast: `i < (int)arr.size()` |
| Forgetting the empty-input case | returns `[""]` instead of `[]` | guard explicitly ([05](05-Constrained-Generation.md) §6) |

---

## 13. Every Backtracking Problem in This Module

| Problem | State | Choices | Complete when | Saved at |
| --- | --- | --- | --- | --- |
| [01 Binary strings, no consecutive 1s](../02-Subsequences%20Pattern/01-generate_binary_strings_with_1s.cpp) | `curr` | `'0'`; `'1'` if last is not `'1'` | length `n` | leaves |
| [02 Valid parentheses](../02-Subsequences%20Pattern/02-generate_all_valid_parenthesis.cpp) | `open`, `close`, `curr` | `'('` if `open < n`; `')'` if `close < open` | length `2n` | leaves |
| [04 Subsequence with sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp) | `ind`, `sum` | take / skip `arr[ind]` | `sum == k` | condition |
| [05 Combination sum](../02-Subsequences%20Pattern/05-combination_sum.cpp) | `ind`, `curr`, `sum` | `arr[i]`, `i ≥ ind`, reuse | `sum == target` | condition |
| [06 Combination sum II](../02-Subsequences%20Pattern/06-combination_sum_2.cpp) | `ind`, `curr`, `sum` | `arr[i]`, `i ≥ ind`, once, skip repeats | `sum == target` | condition |
| [07 Subset sum](../02-Subsequences%20Pattern/07-subset_sum.cpp) | `ind`, `sum` | take / skip `arr[ind]` | `ind == n` | leaves |
| [08 Subsets II](../02-Subsequences%20Pattern/08-subsets_2.cpp) | `ind`, `curr` | `arr[i]`, `i ≥ ind`, once, skip repeats | every node | every node |
| [09 Combination sum III](../02-Subsequences%20Pattern/09-combination_sum_3.cpp) | `ind`, `curr`, `sum` | numbers `1..9`, once | `size == k && sum == n` | condition |
| [10 Phone letters](../02-Subsequences%20Pattern/10-letter_combinations_of_phone.cpp) | `index`, `curr` | each letter of `digits[index]` | `index == digits.length()` | leaves |

Next: [Subsequence Patterns](03-Subsequence-Patterns.md).
