# Recursion Fundamentals — The Complete Reference

> A function that solves a problem by calling itself on a smaller version of the same problem.
> Three things make it work: a **base case** that stops, a **smaller call** that makes progress, and the **trust** that the smaller call is already correct.

---

## Table of Contents

1. [The Core Idea](#1-the-core-idea)
2. [Anatomy of a Recursive Function](#2-anatomy-of-a-recursive-function)
3. [The Call Stack](#3-the-call-stack)
4. [The Leap of Faith](#4-the-leap-of-faith)
5. [Work Before the Call vs Work After the Call](#5-work-before-the-call-vs-work-after-the-call)
6. [Recursion on a Stack — Sort and Reverse](#6-recursion-on-a-stack--sort-and-reverse)
7. [Halving the Problem — Fast Exponentiation](#7-halving-the-problem--fast-exponentiation)
8. [Counting by Product Rule — Count Good Numbers](#8-counting-by-product-rule--count-good-numbers)
9. [Complexity of Recursive Code](#9-complexity-of-recursive-code)
10. [Common Pitfalls](#10-common-pitfalls)
11. [Related Problems in This Module](#11-related-problems-in-this-module)

---

## 1. The Core Idea

Some problems contain a smaller copy of themselves:

- sorting a stack of `n` elements = sorting a stack of `n - 1` elements, then placing one more
- `x^n` = `x^(n/2)` squared (and one more `x` if `n` is odd)
- all strings of length `n` = all strings of length `n - 1`, each extended by one character

When you can describe the answer for size `n` using the answer for a smaller size, recursion lets you write only that *description* and leave the repetition to the call stack.

Recursion is not a different algorithm from a loop — anything recursive can be iterative. It is the natural tool when the problem has **branching** (several smaller problems per step) or when the **intermediate state must be remembered and restored** (the call stack does that for free).

---

## 2. Anatomy of a Recursive Function

```cpp
returnType solve(smaller input) {
    if (/* simplest case */) return /* known answer */;   // 1. base case

    // 2. reduce: build the answer from a smaller call
    auto sub = solve(/* strictly smaller input */);
    return combine(sub);
}
```

| Part | Question to ask | If you get it wrong |
| --- | --- | --- |
| **Base case** | What is the smallest input whose answer I know without recursing? | infinite recursion → stack overflow |
| **Progress** | Does every call move *strictly* closer to the base case? | infinite recursion |
| **Combine** | Given the smaller answer, what do I do to get the full answer? | wrong result |

The base case of the problems in this module is almost always one of three shapes:

| Base case | Meaning | Example |
| --- | --- | --- |
| **empty / exhausted input** | nothing left to decide | `st.empty()`, `ind == n`, `index == digits.length()` |
| **target reached** | the thing being built is complete | `sum == k`, `curr.length() == 2 * n` |
| **impossible** | this path can never succeed | `sum > target`, `curr.size() > k` |

---

## 3. The Call Stack

Every call gets its own **frame** holding its parameters and local variables. A call that has not returned yet stays on the stack, waiting.

```
reverseStack([1,2,3])   top = 3, waiting
  reverseStack([1,2])   top = 2, waiting
    reverseStack([1])   top = 1, waiting
      reverseStack([])  base case -> returns
```

Two consequences:

- **Space.** The recursion depth is real memory. `O(depth)` is the space complexity of the recursion itself, even if you allocate nothing else. Typical limit: about `10^4`–`10^5` frames before a stack overflow, depending on frame size.
- **Memory of values.** A local variable in a frame survives the deeper calls. This is what lets `sortStack` do `int top = st.top(); st.pop(); sortStack(st); ...` — the popped element is not lost, it waits in its frame.

Depth is what you count, not the number of calls. A binary recursion with `2^n` calls still has depth `n`, so its space is `O(n)`.

---

## 4. The Leap of Faith

The hardest habit to build: **do not trace the whole recursion in your head**. Instead:

1. Assume `solve(smaller)` already works correctly (the *induction hypothesis*).
2. Write only the step that turns the smaller answer into the full answer.
3. Check the base case separately.

Example — `sortStack(st)`:

- Assume `sortStack` correctly sorts any stack that has fewer elements.
- Pop the top element, call `sortStack` on the rest. By the assumption, the rest is now sorted.
- The only remaining job: put the popped element into a sorted stack. That is a *different, smaller* recursive problem (`insertSorted`).

This is proof by induction written as code. The dry-run traces in each problem file exist for checking and learning, not as the way to design the solution.

---

## 5. Work Before the Call vs Work After the Call

Where you put the work relative to the recursive call decides the *order* in which things happen.

```cpp
void f(int n) {
    if (n == 0) return;
    /* work A */     // runs on the way DOWN, in order n, n-1, ..., 1
    f(n - 1);
    /* work B */     // runs on the way UP, in order 1, 2, ..., n
}
```

| Placement | Order | Used for |
| --- | --- | --- |
| before the call | first element first | choosing / pushing onto a path (`curr.push_back(c)` before `solve(...)`) |
| after the call | **last** element first | undoing a choice (`curr.pop_back()` after), putting an element back (`st.push(top)` after) |

The stack problems depend entirely on after-call work: the element popped *first* is handled *last*. That reversal is exactly what turns "pop everything, then put it back" into a reverse (Section 6.2).

---

## 6. Recursion on a Stack — Sort and Reverse

Both problems forbid loops and extra containers. The call stack *is* the extra storage. Both use the same shape:

```
f(st):
    if st is empty:  return
    top = st.pop()            // remember it in this frame
    f(st)                     // handle the rest
    put top back, somehow     // the "somehow" is the second recursive function
```

### 6.1 Sort a stack — `insertSorted`

```cpp
void insertSorted(stack<int>& st, int x) {
    if (st.empty() || x > st.top()) { st.push(x); return; }   // x belongs on top
    int top = st.top(); st.pop();
    insertSorted(st, x);          // put x into the smaller stack
    st.push(top);                 // restore the element we moved aside
}

void sortStack(stack<int>& st) {
    if (st.empty()) return;
    int top = st.top(); st.pop();
    sortStack(st);                // rest is now sorted
    insertSorted(st, top);        // drop top into its sorted place
}
```

`insertSorted` requires its input to be **already sorted** — it is only valid because `sortStack` sorted the rest first. Largest ends up on top.

→ [02-sort_stack_using_recursion.cpp](../01-Basic/02-sort_stack_using_recursion.cpp)

### 6.2 Reverse a stack — `insertAtBottom`

```cpp
void insertAtBottom(stack<int>& st, int x) {
    if (st.empty()) { st.push(x); return; }                  // x becomes the bottom
    int top = st.top(); st.pop();
    insertAtBottom(st, x);
    st.push(top);
}

void reverseStack(stack<int>& st) {
    if (st.empty()) return;
    int top = st.top(); st.pop();
    reverseStack(st);             // rest is now reversed
    insertAtBottom(st, top);      // old top slides under everything
}
```

**Why it reverses.** The old top is popped first, so its frame resumes *last* and it is inserted last — beneath everything already placed. The old bottom is popped last, inserted first, and everything after goes beneath it, so it ends on top.

→ [03-reverse_stack_using_recursion.cpp](../01-Basic/03-reverse_stack_using_recursion.cpp)

### 6.3 One template, two problems

| | `sortStack` | `reverseStack` |
| --- | --- | --- |
| helper | `insertSorted(st, x)` | `insertAtBottom(st, x)` |
| helper's stop rule | empty **or** `x > top` | empty only |
| everything else | identical | identical |

`insertAtBottom` is `insertSorted` with the "belongs on top" shortcut removed. If you ever need "insert in a specific position of a stack", this is the pattern: pop down to that position, push, push the popped elements back.

Both are `O(n²)` time (`n` inserts, each pops and pushes up to `n`) and `O(n)` stack depth. The simple alternative — copy to a `vector`, `sort`/`reverse`, push back — is faster to write but uses the container the problem forbids.

---

## 7. Halving the Problem — Fast Exponentiation

`x^n` by multiplying `n` times is `O(n)`. Using `x^n = (x^(n/2))²` (times `x` if `n` is odd) cuts the exponent in half every step: **`O(log n)`**.

### 7.1 Iterative (binary exponentiation)

```cpp
long long power(long long base, long long exp) {
    long long ans = 1;
    while (exp > 0) {
        if (exp % 2 == 1) ans = (ans * base) % MOD;   // this bit of exp is set
        base = (base * base) % MOD;                   // base^1 -> ^2 -> ^4 -> ...
        exp /= 2;
    }
    return ans;
}
```

Read it as the **binary expansion of the exponent**: `13 = 1101₂`, so `x^13 = x^8 · x^4 · x^1`. Each loop iteration squares `base` (producing `x^1, x^2, x^4, x^8, …`) and multiplies it into `ans` exactly when that bit is `1`.

### 7.2 Recursive

```cpp
long long power(long long base, long long exp) {
    if (exp == 0) return 1;
    long long half = power(base, exp / 2);
    long long res = half * half % MOD;
    return (exp % 2 == 1) ? res * base % MOD : res;
}
```

Same `O(log n)` time; depth is `log₂(exp)` — about 50 for `10^15`. The mistake to avoid is the *linear* recursion `power(base, exp - 1) * base`, which has depth `exp` and overflows the stack long before it finishes.

### 7.3 Rules for the modular version

| Rule | Why |
| --- | --- |
| `% MOD` after **every** multiplication | intermediate products would otherwise overflow |
| `long long` for `ans` and `base` | both are `< 10^9 + 7`, so their product is `< ~10^18`, which fits in 63 bits |
| no `exp--` when `exp` is odd | integer division already floors: `(exp - 1) / 2 == exp / 2` |

→ [01-count_good_numbers.cpp](../01-Basic/01-count_good_numbers.cpp), [03-subsequences_with_sum_condition.cpp](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp)

---

## 8. Counting by Product Rule — Count Good Numbers

When positions are **independent**, the number of valid strings is the *product* of the choices per position, so nothing has to be generated or recursed over.

```
even index -> digit in {0,2,4,6,8}   -> 5 choices
odd index  -> digit in {2,3,5,7}     -> 4 choices

n positions: (n + 1) / 2 even indices, n / 2 odd indices
answer = 5^((n+1)/2) * 4^(n/2)   (mod 10^9 + 7)
```

`n` goes up to `10^15`, so even *generating* is impossible — the closed form plus fast exponentiation is the only route. This is the contrast to keep in mind for the rest of the module:

| Question | Technique |
| --- | --- |
| *how many* valid strings, positions independent | product rule + fast power |
| *list* all valid strings, constraints between positions | backtracking ([02](02-Backtracking.md), [05](05-Constrained-Generation.md)) |

→ [01-count_good_numbers.cpp](../01-Basic/01-count_good_numbers.cpp)

---

## 9. Complexity of Recursive Code

Write a **recurrence**, then solve it.

| Recurrence | Meaning | Solves to | In this module |
| --- | --- | --- | --- |
| `T(n) = T(n-1) + O(1)` | one smaller call, constant work | `O(n)` | plain linear recursion |
| `T(n) = T(n-1) + O(n)` | one smaller call, linear work | `O(n²)` | `sortStack`, `reverseStack` |
| `T(n) = T(n/2) + O(1)` | halving | `O(log n)` | fast exponentiation |
| `T(n) = 2·T(n-1) + O(1)` | take or skip | `O(2ⁿ)` | [subset sum](../02-Subsequences%20Pattern/07-subset_sum.cpp), [sum k](../02-Subsequences%20Pattern/04-subsequences_with_sum_k.cpp) |
| `T(n) = T(n-1) + T(n-2)` | two overlapping calls | `O(φⁿ)` | binary strings without `11` |

Space = **depth of the recursion**, plus any container you build (output excluded by convention). For the take-or-skip trees the depth is `n`, so space is `O(n)` even though time is `O(2ⁿ)`.

For backtracking, time is usually **(number of nodes in the tree) × (work per node)**, where the work per node is dominated by *copying the answer when it is saved* — typically `O(n)`.

---

## 10. Common Pitfalls

| Pitfall | Symptom | Fix |
| --- | --- | --- |
| No base case, or base case unreachable | stack overflow | check that every call moves toward it |
| Base case in the wrong order | wrong answer — e.g. checking `ind == n` *before* `sum == k` would reject a hit | order the checks by what should win |
| Forgetting to restore state after the call | later branches start from a dirty state | undo after the call (`pop_back`, `st.push(top)`) |
| `insertSorted` on an unsorted stack | wrong result | it needs a sorted input — call it only after the recursive sort |
| Linear recursion for a halving problem | stack overflow at large `n` | divide the input by 2, not subtract 1 |
| Mixing `int` and `long long` in a modular product | silent overflow | `long long` everywhere, `% MOD` after every multiply |
| Using `%` and `/` on a negative exponent | infinite loop / wrong | guard `exp >= 0` |

---

## 11. Related Problems in This Module

| Problem | What it uses | Section |
| --- | --- | --- |
| [01 Count good numbers](../01-Basic/01-count_good_numbers.cpp) | product rule + binary exponentiation | §7, §8 |
| [02 Sort stack using recursion](../01-Basic/02-sort_stack_using_recursion.cpp) | pop, recurse, `insertSorted` | §6.1 |
| [03 Reverse stack using recursion](../01-Basic/03-reverse_stack_using_recursion.cpp) | pop, recurse, `insertAtBottom` | §6.2 |
| [03 Subsequences with sum condition](../02-Subsequences%20Pattern/03-subsequences_with_sum_condition.cpp) | `2^(right-left)` via the same `power` | §7 |

Next: [Backtracking — Choose, Explore, Undo](02-Backtracking.md).
