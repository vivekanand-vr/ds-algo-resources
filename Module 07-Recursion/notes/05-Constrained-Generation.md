# Constrained Generation — Building Strings Position by Position

> Generate every string of a fixed shape in which the choices at each position are limited by a **rule over what was already placed**.
> If you only ever extend a prefix in a way that can still be completed, every call lies on the way to an answer — the work is proportional to the *output*, not to the size of the search space.

---

## Table of Contents

1. [The Pattern](#1-the-pattern)
2. [Case Study 1 — Binary Strings with No Consecutive 1s](#2-case-study-1--binary-strings-with-no-consecutive-1s)
3. [Case Study 2 — Valid Parentheses](#3-case-study-2--valid-parentheses)
4. [Case Study 3 — Phone Letter Combinations](#4-case-study-3--phone-letter-combinations)
5. [Choosing the State: What Must Be Remembered?](#5-choosing-the-state-what-must-be-remembered)
6. [Edge Cases](#6-edge-cases)
7. [Output Order for Free](#7-output-order-for-free)
8. [Counting the Answers](#8-counting-the-answers)
9. [Generate-and-Filter vs Constrained Generation](#9-generate-and-filter-vs-constrained-generation)
10. [Iterative Alternative](#10-iterative-alternative)
11. [Common Pitfalls](#11-common-pitfalls)
12. [Related Problems in This Module](#12-related-problems-in-this-module)

---

## 1. The Pattern

```cpp
void solve(/* small state */, string& curr, vector<string>& res) {
    if (curr.length() == TARGET_LENGTH) { res.push_back(curr); return; }

    for (char c : /* allowed characters here */) {
        if (!/* rule allows c after the current prefix */) continue;
        curr.push_back(c);           // choose
        solve(/* updated state */, curr, res);
        curr.pop_back();             // undo
    }
}
```

Unlike the subset problems ([03](03-Subsequence-Patterns.md)), there is **no input array to pick from**. The decision at each position is *which character*, and the position count is fixed. The "rule" is what turns the `kⁿ` possible strings into the valid ones.

The three problems here differ only in two things:

| Problem | Allowed characters at a step | Rule that filters them | State needed |
| --- | --- | --- | --- |
| Binary strings, no `11` | `'0'`, `'1'` | `'1'` only if the previous character is not `'1'` | the previous character (read from `curr`) |
| Valid parentheses | `'('`, `')'` | `'('` if `open < n`; `')'` if `close < open` | two counters: `open`, `close` |
| Phone letters | the letters on the key `digits[index]` | none — the key *is* the restriction | `index` into the digit string |

---

## 2. Case Study 1 — Binary Strings with No Consecutive 1s

```cpp
void solve(string& curr, int n, vector<string>& ans) {
    if ((int)curr.length() == n) { ans.push_back(curr); return; }

    curr.push_back('0');                  // '0' is always allowed
    solve(curr, n, ans);
    curr.pop_back();

    if (curr.empty() || curr.back() == '0') {   // '1' only after '0' (or at the start)
        curr.push_back('1');
        solve(curr, n, ans);
        curr.pop_back();
    }
}
```

The tree for `n = 3` — a `'1'` branch is simply **not drawn** after a `'1'`:

```
                       ""
              0 /               \ 1
              "0"               "1"
           0 /   \ 1             | 0           (no '1' after a '1')
          "00"   "01"           "10"
        0/ \1     | 0         0/  \1
     "000" "001" "010"      "100" "101"       <- 5 strings
```

**State:** the previous character is available from `curr.back()`, so no extra parameter is needed.

**Why it is `0` before `1`:** see [§7](#7-output-order-for-free).

→ [01-generate_binary_strings_with_1s.cpp](../02-Subsequences%20Pattern/01-generate_binary_strings_with_1s.cpp)

---

## 3. Case Study 2 — Valid Parentheses

A string of `2n` brackets is valid exactly when **both** hold as it is built left to right:

1. no prefix ever has more `)` than `(`
2. in total there are exactly `n` of each

```cpp
void solve(int open, int close, int n, string curr, vector<string>& ans) {
    if ((int)curr.length() == 2 * n) { ans.push_back(curr); return; }

    if (open < n) {                        // an opening bracket is still available
        curr.push_back('(');
        solve(open + 1, close, n, curr, ans);
        curr.pop_back();
    }
    if (close < open) {                    // there is an unmatched '(' to close
        curr.push_back(')');
        solve(open, close + 1, n, curr, ans);
        curr.pop_back();
    }
}
```

Each rule in the code corresponds to one of the two conditions:

| Code | Guarantees |
| --- | --- |
| `open < n` | at most `n` opening brackets in total |
| `close < open` | no prefix has more `)` than `(` — and therefore at most `n` `)` as well |

When the length reaches `2n` both counts must equal `n`, so the string is valid with no further check.

**`)` can never be tried first**: at the root `close == open == 0`, so `close < open` is false. That is how a leading `)` is excluded without special code.

→ [02-generate_all_valid_parenthesis.cpp](../02-Subsequences%20Pattern/02-generate_all_valid_parenthesis.cpp)

---

## 4. Case Study 3 — Phone Letter Combinations

Here the restriction is structural: **position `i` of the answer takes a letter from digit `i`'s key**.

```cpp
unordered_map<char, string> mp = {{'2',"abc"}, {'3',"def"}, {'4',"ghi"}, {'5',"jkl"},
                                  {'6',"mno"}, {'7',"pqrs"}, {'8',"tuv"}, {'9',"wxyz"}};

void solve(string& digits, int index, string& curr, vector<string>& res) {
    if (index == (int)digits.length()) { res.push_back(curr); return; }

    for (char c : mp[digits[index]]) {
        curr.push_back(c);                       // choose c for this position
        solve(digits, index + 1, curr, res);     // fill the next position
        curr.pop_back();                         // undo
    }
}
```

The tree for `"23"`:

```
                           ""
          a /             b |             \ c            (key 2: abc)
          "a"              "b"             "c"
      d/ e| \f          d/ e| \f         d/ e| \f         (key 3: def)
    ad  ae  af         bd  be  bf       cd  ce  cf        <- 9 strings
```

This is the *fixed-positions* loop variant from [02 §3](02-Backtracking.md#3-the-template): the loop is over **letters of the current key**, and the recursion always advances to `index + 1`. There is no start-index and no reuse concept — different positions simply draw from different sets.

→ [10-letter_combinations_of_phone.cpp](../02-Subsequences%20Pattern/10-letter_combinations_of_phone.cpp)

---

## 5. Choosing the State: What Must Be Remembered?

The recursion state should contain **exactly the information the validity rule needs** — no more.

| Rule | Minimal state | Why enough |
| --- | --- | --- |
| "no two adjacent `1`s" | last character | the rule only looks one step back (and `curr.back()` already has it) |
| "never more `)` than `(`" | `close < open` | the whole prefix is summarised by two counts — their *difference* is the nesting depth |
| "each position from its own key" | the position index | nothing about earlier letters matters |

If you find yourself scanning `curr` inside the recursion to decide a move, the state is too small — add a counter. Parentheses is the standard example: re-scanning the prefix would cost `O(n)` per call, two integers cost `O(1)`.

---

## 6. Edge Cases

| Case | What goes wrong | Handling |
| --- | --- | --- |
| **Empty input** (`digits == ""`) | the loop would build one empty string and return `[""]`, but the problem wants `[]` | return `{}` before recursing |
| `n = 1` for parentheses | trivial `["()"]` | the code handles it — no special case |
| `n = 1` for binary strings | both `"0"` and `"1"` are valid | handled — `curr.empty()` allows the `'1'` |
| Unmapped digit (`0`, `1`) | `mp[digit]` silently **inserts** an empty entry and yields no letters | the problem excludes them; guard with `mp.find` if the input is untrusted |
| Repeated digits (`"22"`) | none — each position is independent | works unchanged |

---

## 7. Output Order for Free

If at every position you try the characters **in increasing order**, the leaves of the tree appear in **lexicographic order**, so the result needs no sorting.

| Problem | Why the order is already sorted |
| --- | --- |
| Binary strings | `'0'` is tried before `'1'` at every position |
| Phone letters | the key strings are alphabetical, and digits are processed left to right |
| Valid parentheses | `'('` (ASCII 40) is tried before `')'` (ASCII 41) |

Sorted output is a *side effect of the order you write the branches*. If a problem asks for lexicographic order, put the smaller option first.

---

## 8. Counting the Answers

The tree shape tells you how many answers exist — useful both to estimate cost and to sanity-check your output length.

| Problem | Count | Why |
| --- | --- | --- |
| Binary strings, no `11` | `F(n + 2)` — 2, 3, 5, 8, 13, … (Fibonacci) | a valid string ends in `0` (any valid string of length `n-1` before it) or in `01` (any valid string of length `n-2` before it): `f(n) = f(n-1) + f(n-2)` |
| Valid parentheses | `Cₙ = (1/(n+1))·C(2n, n)` — 1, 2, 5, 14, 42, … (Catalan) | the Catalan recurrence: split by the bracket that closes the first `(` |
| Phone letters | `∏ len(key(dᵢ))` — at most `4ⁿ` | product rule: one independent choice per digit |

Time = (number of answers) × (cost to build and copy one answer = `O(length)`):

| Problem | Time | Space (depth) |
| --- | --- | --- |
| Binary strings | `O(n · F(n+2))` | `O(n)` |
| Valid parentheses | `O(4ⁿ / √n)` | `O(n)` |
| Phone letters | `O(n · 4ⁿ)` | `O(n)` |

(For parentheses, `Cₙ ≈ 4ⁿ / (n√(πn))` and each string has length `2n`, which gives the `4ⁿ / √n` order.)

---

## 9. Generate-and-Filter vs Constrained Generation

```
generate-and-filter:   build all kⁿ strings, test each        -> cost ∝ kⁿ  (even if few are valid)
constrained generation: never extend an invalid prefix        -> cost ∝ (number of valid strings) · n
```

For binary strings with no `11`: `2ⁿ` candidates but only `F(n+2) ≈ 1.618ⁿ` answers. For parentheses: `2^(2n)` candidates but only `Cₙ ≈ 4ⁿ/(n√n)` answers. The gap grows with `n`.

The key property of the constrained version: **every recursive call lies on a path to at least one answer**, so no time is spent on dead ends. That requires the rule to be *completable* — a prefix that passes the rule must always be extendable to a full answer. (`close < open` and `open < n` together guarantee it for parentheses; a rule that allowed a prefix with no valid completion would reintroduce dead ends.)

---

## 10. Iterative Alternative

Every one of these can be built **layer by layer** instead of recursing — useful when you want to avoid recursion depth or generate in breadth-first order.

```cpp
// phone letters, iteratively
vector<string> res = {""};
for (char d : digits) {
    vector<string> next;
    for (const string& s : res)
        for (char c : mp[d]) next.push_back(s + c);
    res = move(next);
}
```

Same result, same asymptotic cost, no call stack — but it keeps *all* partial strings alive at once (`O(4ⁿ)` memory at the last layer) whereas the recursion holds only one path (`O(n)` plus the output). The iterative form also does not extend naturally to rules like `close < open`, which is why backtracking is the standard solution for those.

---

## 11. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| Checking validity **after** building the string | exponential wasted work | test before the recursive call |
| Forgetting `pop_back()` | strings grow longer than the target | match each push with a pop |
| `curr.length() == 2 * n` compared as `size_t` vs `int` | signed/unsigned warning | cast: `(int)curr.length()` |
| `')'` allowed on `close <= open` | `"())("`-style prefixes | the rule is strictly `close < open` |
| Returning `[""]` for empty input | wrong answer on the empty case | guard it |
| Passing `curr` by value on a long string | `O(n)` copy per call | pass by reference ([02 §6](02-Backtracking.md#6-pass-by-value-or-by-reference)) |
| Reading `curr.back()` on an empty string | undefined behaviour | test `curr.empty()` first |
| Relying on the output order without trying options in sorted order | unsorted output | order the branches ([§7](#7-output-order-for-free)) |

---

## 12. Related Problems in This Module

| Problem | Allowed characters | Rule | Count |
| --- | --- | --- | --- |
| [01 Binary strings, no consecutive 1s](../02-Subsequences%20Pattern/01-generate_binary_strings_with_1s.cpp) | `0`, `1` | no `11` | Fibonacci |
| [02 Valid parentheses](../02-Subsequences%20Pattern/02-generate_all_valid_parenthesis.cpp) | `(`, `)` | `close < open`, `open < n` | Catalan |
| [10 Phone letters](../02-Subsequences%20Pattern/10-letter_combinations_of_phone.cpp) | key letters | one letter per digit | `∏ key sizes` |
| [01 Count good numbers](../01-Basic/01-count_good_numbers.cpp) | digits | even index even, odd index prime | **counted**, not generated — [01 §8](01-Recursion-Fundamentals.md#8-counting-by-product-rule--count-good-numbers) |

Back to the index: [Recursion — Concept Notes](README.md).
