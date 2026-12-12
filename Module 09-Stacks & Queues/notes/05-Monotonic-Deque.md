# Monotonic Deque — Sliding Window Maximum

> A monotonic stack answers "nearest bigger/smaller **anywhere** to one side." Add an expiry date — "…but only inside the **current window**" — and you need to remove from **both** ends. That is a monotonic **deque**.

---

## Table of Contents

1. [Stack vs Deque — What Changes](#1-stack-vs-deque--what-changes)
2. [The Problem](#2-the-problem)
3. [Why the Brute Force Wastes Work](#3-why-the-brute-force-wastes-work)
4. [The Discard Rule](#4-the-discard-rule)
5. [The Algorithm](#5-the-algorithm)
6. [Why Indices, Not Values](#6-why-indices-not-values)
7. [Minimum Instead of Maximum, and Equal Values](#7-minimum-instead-of-maximum-and-equal-values)
8. [Worked Example](#8-worked-example)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. Stack vs Deque — What Changes

| | Monotonic stack | Monotonic deque |
| --- | --- | --- |
| Pops from the **back** | yes — smaller/equal elements made useless by a newcomer | yes — same reason |
| Pops from the **front** | never | yes — the element has **slid out of the window** |
| Answer is read from | the top (after popping) | the **front** (the window's extremum) |
| Scope of the query | everything to one side | only the last `k` elements |

Both ends need O(1) removal, which is exactly what `std::deque` provides (`pop_front`, `pop_back`, `front`, `back`, `push_back`).

---

## 2. The Problem

Given `nums` and a window size `k` that moves one position at a time from the left end to the right end, return the **maximum of each window** — there are `n − k + 1` windows.

```
nums = [1, 3, -1, -3, 5, 3, 6, 7],  k = 3

[1  3  -1] -3  5  3  6  7        max 3
 1 [3  -1  -3] 5  3  6  7        max 3
 1  3 [-1  -3  5] 3  6  7        max 5
 1  3  -1 [-3  5  3] 6  7        max 5
 1  3  -1  -3 [5  3  6] 7        max 6
 1  3  -1  -3  5 [3  6  7]       max 7

answer = [3, 3, 5, 5, 6, 7]
```

---

## 3. Why the Brute Force Wastes Work

Scanning each window for its max costs **O(n·k)**. The waste: the same elements are rescanned in overlapping windows, including ones that can **never** be a maximum again.

---

## 4. The Discard Rule

> If `nums[j] <= nums[i]` and `j < i`, then `j` can **never** be the maximum of any window from now on.

Why: every future window containing `j` also contains `i` (because `i` is to the right of `j`, it leaves the window *later*), and `i` is at least as large. So `j` can be thrown away **the moment `i` arrives**.

After discarding every such `j`, the survivors — read front to back — have **decreasing values**. So:

```
deque (indices):   front ........................ back
values:            largest  >  ...  >  ...  >  smallest
                      ^
              the current window's maximum
```

The front is the maximum of the current window.

---

## 5. The Algorithm

Two ends, two jobs:

- **Front:** drop the maximum once it has **left the window**.
- **Back:** drop smaller elements that the newcomer makes useless.

```cpp
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    int n = nums.size();
    deque<int> window;                        // indices; nums[window] decrease front -> back
    vector<int> res;

    for (int i = 0; i < n; ++i) {
        // 1. the front has slid out of the window
        if (!window.empty() && window.front() == i - k) window.pop_front();

        // 2. smaller elements can never be a window maximum once nums[i] is here
        while (!window.empty() && nums[window.back()] < nums[i]) window.pop_back();

        // 3. add the newcomer
        window.push_back(i);

        // 4. the first full window ends at index k - 1
        if (i >= k - 1) res.push_back(nums[window.front()]);
    }
    return res;
}
```

| Step | Why |
| --- | --- |
| Expiry check uses `front() == i - k` | the window is `[i-k+1, i]`, so index `i - k` just fell out; at most one index expires per step |
| Back-pops use `<` | keeps equal values (popping on `<=` is also correct) |
| Output starts at `i >= k - 1` | the first complete window ends at index `k - 1` |

### Complexity

- **Time O(n)** — each index is pushed once and popped at most once, so all `while` loops together do at most `n` pops.
- **Space O(k)** — the deque never holds more than `k` indices (plus `O(n − k + 1)` for the output).

→ [04-Hard/01-sliding_window_maximum.cpp](../04-Hard/01-sliding_window_maximum.cpp)

---

## 6. Why Indices, Not Values

An index tells you **when the element expires** (`index <= i - k`); the value is just `nums[index]`. A value alone cannot tell you whether it is still inside the window — and with duplicates, `front() == i - k` on a *value* could expire the wrong copy.

Rule: **store indices whenever the stored item has a lifetime.**

---

## 7. Minimum Instead of Maximum, and Equal Values

- **Sliding window minimum:** flip the back-pop comparison to `nums[back] > nums[i]`. The deque is then *increasing* front → back and the front is the minimum.
- **Equal values:** with `<` an equal older element stays (harmlessly — it will leave first). With `<=` it is discarded. Both give correct answers; `<=` keeps the deque strictly decreasing and slightly shorter.

---

## 8. Worked Example

`nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`. The deque holds **indices**; the values in brackets are for reading.

| i | nums[i] | expire front? | back-pops | deque after (idx → val) | output |
| --- | --- | --- | --- | --- | --- |
| 0 | 1 | — | — | `[0]` → (1) | — |
| 1 | 3 | — | pop 0 (1 < 3) | `[1]` → (3) | — |
| 2 | −1 | — | — | `[1, 2]` → (3, −1) | **3** |
| 3 | −3 | front 1 ≠ 0 | — | `[1, 2, 3]` → (3, −1, −3) | **3** |
| 4 | 5 | front 1 == 4−3 → pop | pop 3, 2 | `[4]` → (5) | **5** |
| 5 | 3 | — | — | `[4, 5]` → (5, 3) | **5** |
| 6 | 6 | front 4 ≠ 3 | pop 5, 4 | `[6]` → (6) | **6** |
| 7 | 7 | — | pop 6 | `[7]` → (7) | **7** |

Output **`[3, 3, 5, 5, 6, 7]`**. Note at `i = 4` the front `1` is the index that just slid out (`4 − 3 = 1`) *and* `5` then pops everything smaller — the deque collapses to a single element.

---

## 9. Common Pitfalls

1. **Storing values instead of indices** — you cannot tell when the front has expired.
2. **Off-by-one on expiry.** The window is `[i-k+1, i]`; the index leaving is `i - k`.
3. **Expiring after the back-pops/push instead of before** — harmless here, but do the front check first so the deque never exceeds `k` entries.
4. **Recording output before the first full window** (`i < k - 1`).
5. **Popping the back before checking emptiness** — always `!window.empty() &&` first.
6. **Using a `priority_queue`** — works but is O(n log n) and needs lazy deletion; the deque is O(n).
7. **Rescanning the window** (the O(n·k) brute force) — the whole point is to avoid it.

---

## 10. Related Problems in This Module

| Problem | Variant | File |
| --- | --- | --- |
| Sliding window maximum | Monotonic deque of indices | [04-Hard/01](../04-Hard/01-sliding_window_maximum.cpp) |

See also: [04-Monotonic-Stack.md](04-Monotonic-Stack.md), [Sliding Window & Two Pointers notes](../../Module%2010-Sliding%20Window%20%26%20Two%20Pointers/notes/), [C++ `std::deque`](../../C%2B%2B%20Data%20Structures/07-CPP-Deque-Reference.md)

---

## Cheat Sheet

| Task | Tool | Complexity |
| --- | --- | --- |
| Max of every window of size `k` | Deque of indices, values decreasing; pop front on expiry, pop back on `<` | O(n) / O(k) |
| Min of every window | Same, back-pop on `>` | O(n) / O(k) |
| Any "extremum inside a moving window" | Monotonic deque | O(n) / O(k) |
