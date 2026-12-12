# Stack Patterns — Matching, Simulation & Auxiliary Stacks

> Reach for a stack whenever **"the most recent unresolved thing must be handled first."** Three recurring shapes appear in this module: *matching* (brackets), *simulation* (asteroids), and an *auxiliary stack* that carries extra information alongside the main one (min stack).

---

## Table of Contents

1. [Recognising a Stack Problem](#1-recognising-a-stack-problem)
2. [Pattern A — Matching Pairs (Balanced Parentheses)](#2-pattern-a--matching-pairs-balanced-parentheses)
3. [Pattern B — Collision Simulation (Asteroid Collision)](#3-pattern-b--collision-simulation-asteroid-collision)
4. [Pattern C — Auxiliary Stack (Min Stack)](#4-pattern-c--auxiliary-stack-min-stack)
5. [Using a `vector` or `string` as the Stack](#5-using-a-vector-or-string-as-the-stack)
6. [Worked Examples](#6-worked-examples)
7. [Common Pitfalls](#7-common-pitfalls)
8. [Related Problems in This Module](#8-related-problems-in-this-module)

---

## 1. Recognising a Stack Problem

| Signal in the statement | Why a stack fits |
| --- | --- |
| "closes in the **reverse order** of opening" | the latest open item closes first |
| "undo", "most recent", "nested" | LIFO is exactly the rule |
| Items collide / cancel with their **immediate neighbour** | only the top can interact with the arrival |
| Need an aggregate (min, max, count) of "what is currently inside" after pops | keep a parallel stack of running aggregates |
| "Next greater / smaller …" | monotonic stack — see [04](04-Monotonic-Stack.md) |

The core loop is always the same:

```
for each item:
    while  <item resolves the top of the stack>:   pop (and maybe record something)
    maybe push item
at the end: whatever is still on the stack is "unresolved"
```

---

## 2. Pattern A — Matching Pairs (Balanced Parentheses)

**Why LIFO:** brackets must close in the *reverse* order they opened. In `{[(`, the `(` opened last, so it must close first.

- **Open bracket** → push it (now the most recent unclosed one).
- **Close bracket** → it must close the **top**:
  - stack empty → nothing to close → invalid
  - top is a different type (`([)]`: `)` arrives while `[` is on top) → invalid
  - otherwise pop
- **End of string** → valid only if the stack is empty (`((` leaves leftovers).

```cpp
bool matches(char open, char close) {
    return (open == '(' && close == ')') || (open == '{' && close == '}') ||
           (open == '[' && close == ']');
}

bool isValid(const string& s) {
    stack<char> stk;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') stk.push(c);
        else {
            if (stk.empty()) return false;
            if (!matches(stk.top(), c)) return false;
            stk.pop();
        }
    }
    return stk.empty();
}
```

**Variant — push the expected closer.** On `(` push `)`; then a closing character is valid iff it equals `stk.top()` — no `matches` helper. An odd-length string can return `false` immediately.

Time **O(n)**, space **O(n)** (e.g. `"((((("`).

→ [07-balanced_parenthesis.cpp](../01-Learning/07-balanced_parenthesis.cpp)

---

## 3. Pattern B — Collision Simulation (Asteroid Collision)

Positive = moving right, negative = moving left, same speed. Only a **right-mover followed by a left-mover** can ever meet; every other pair moves apart or in step.

So scan left to right with a stack of survivors. A new asteroid `curr` can only hit the **top**, and only when `top > 0` and `curr < 0`:

| Comparison | Result |
| --- | --- |
| `top < -curr` (top is smaller) | top explodes (pop) — `curr` keeps going, may hit the next one |
| `top == -curr` (same size) | both explode |
| `top > -curr` (top is larger) | `curr` explodes |

(`-curr` is the size of the left-mover, since `curr` is negative.)

```cpp
for (int curr : arr) {
    bool alive = true;
    while (alive && !stk.empty() && stk.back() > 0 && curr < 0) {
        if      (stk.back() <  -curr) stk.pop_back();                 // top dies, curr continues
        else if (stk.back() == -curr) { stk.pop_back(); alive = false; }  // both die
        else                          alive = false;                  // curr dies
    }
    if (alive) stk.push_back(curr);
}
```

The `while` is what handles **chains**: `{10, 2, -5}` — `-5` destroys `2`, *then* meets `10` and dies.

Left-movers that arrive with an empty stack, or onto a left-mover, are simply pushed — they never collide with anything behind them. Time **O(n)** (each asteroid pushed once, popped at most once).

→ [07-asteroid_collision.cpp](../03-Monotonic%20Stack%20%26%20Queue/07-asteroid_collision.cpp)

---

## 4. Pattern C — Auxiliary Stack (Min Stack)

**Goal:** `push`, `pop`, `top`, `getMin` all in **O(1)**.

The hard part is `getMin` *after a pop* — the minimum may fall back to an older value, and rescanning would be O(n).

**Idea:** a second stack `s2` whose top is always the current minimum. It records a value only when that value becomes the **new minimum or ties it**:

```cpp
void push(int v) {
    s1.push(v);
    if (s2.empty() || s2.top() >= v) s2.push(v);     // <=, not <
}
void pop() {
    if (s1.empty()) return;
    if (s1.top() == s2.top()) s2.pop();              // the min is leaving: fall back
    s1.pop();
}
int getMin() { return s2.empty() ? -1 : s2.top(); }
```

**Why bigger values never need an entry:** while they are in `s1`, something smaller sits below them, so they can never be the minimum.

### Why `<=` and not `<`

Push `3, 3`. With `<`, only one `3` reaches `s2`. The first `pop` of `3` removes it, and `getMin` would report something larger while a `3` is still in `s1`. With `<=`, each copy has its own entry.

### Alternative — one stack of pairs

Store `{value, minSoFar}` on every push; `getMin` is `top().second`. Simpler, but always 2 ints per element, whereas `s2` only grows when a new minimum arrives.

| Operation | Time |
| --- | --- |
| `push`, `pop`, `top`, `getMin` | O(1) |
| Space | O(n) |

The same trick gives a **max stack**, or a stack that reports any "decomposable" aggregate.

→ [08-implement_min_stack.cpp](../01-Learning/08-implement_min_stack.cpp)

---

## 5. Using a `vector` or `string` as the Stack

`std::stack` is a thin wrapper. When the **final stack is the answer**, a `vector` / `string` is better: `back()`, `push_back()`, `pop_back()` give the same operations, and the container is already in bottom-to-top order — nothing to pop into a result and reverse.

| Problem | Container used | Why |
| --- | --- | --- |
| Asteroid collision | `vector<int>` | the surviving stack **is** the output |
| Remove K digits | `string` | kept digits are the answer; also allows `find_first_not_of` / `substr` |

With a real `std::stack`, extracting the contents means popping into a vector and reversing.

---

## 6. Worked Examples

### 6.1 Balanced parentheses — `"{[()]}"` and `"([)]"`

| i | char | action | stack after |
| --- | --- | --- | --- |
| 0 | `{` | push | `{` |
| 1 | `[` | push | `{ [` |
| 2 | `(` | push | `{ [ (` |
| 3 | `)` | top `(` matches → pop | `{ [` |
| 4 | `]` | top `[` matches → pop | `{` |
| 5 | `}` | top `{` matches → pop | *empty* |

Empty at the end → **true**.

`"([)]"`: after `(`, `[` the stack is `( [`; then `)` arrives with `[` on top → `matches('[', ')')` is false → **false** at i = 2.

### 6.2 Asteroid collision — `{10, 2, -5}`

| curr | stack before | collision? | stack after |
| --- | --- | --- | --- |
| 10 | `[]` | no | `[10]` |
| 2 | `[10]` | top 10 > 0 but curr > 0 → no | `[10, 2]` |
| −5 | `[10, 2]` | 2 < 5 → pop; 10 > 5 → −5 dies | `[10]` |

**Answer: `{10}`.**

### 6.3 Min stack — push `-2, 0, -3`, then pop

| op | s1 | s2 | getMin |
| --- | --- | --- | --- |
| push −2 | `[-2]` | `[-2]` | −2 |
| push 0 | `[-2, 0]` | `[-2]` (0 > −2, skipped) | −2 |
| push −3 | `[-2, 0, -3]` | `[-2, -3]` | −3 |
| pop | `[-2, 0]` (−3 == s2.top → s2 pops too) | `[-2]` | −2 |

`top()` → 0, `getMin()` → −2, exactly as in the problem.

---

## 7. Common Pitfalls

1. **Calling `top()` / `pop()` on an empty stack** — undefined behaviour. Check `empty()` first, and put the check *before* reading `top()` in a compound condition (`!stk.empty() && stk.top() ...`).
2. **Forgetting the end-of-input check** in matching problems — `"(("` has no mismatch, only leftovers.
3. **Ignoring bracket *type*.** Counting `(` vs `)` is wrong once there is more than one kind (`"([)]"`).
4. **Min stack with `<` instead of `<=`** — duplicates of the minimum break `getMin` after the first pop.
5. **Asteroid collision: `if` instead of `while`.** One asteroid can destroy several in a row.
6. **Asteroid collision: forgetting the sign test** — only `top > 0 && curr < 0` collide.
7. **Comparing `top` with `curr` instead of `-curr`** when `curr` is negative.
8. **Reversing at the end by mistake.** A `vector`/`string` stack is already in order; reverse only if you popped into a result.

---

## 8. Related Problems in This Module

| Problem | Pattern | File |
| --- | --- | --- |
| Balanced parentheses | Matching pairs | [01-Learning/07](../01-Learning/07-balanced_parenthesis.cpp) |
| Min stack | Auxiliary stack | [01-Learning/08](../01-Learning/08-implement_min_stack.cpp) |
| Asteroid collision | Collision simulation | [03-Monotonic/07](../03-Monotonic%20Stack%20%26%20Queue/07-asteroid_collision.cpp) |
| Remove K digits | Greedy with a stack | [03-Monotonic/09](../03-Monotonic%20Stack%20%26%20Queue/09-remove_k_digits.cpp) — see [04](04-Monotonic-Stack.md) §9 |

See also: [01-Stack-and-Queue-Fundamentals.md](01-Stack-and-Queue-Fundamentals.md), [04-Monotonic-Stack.md](04-Monotonic-Stack.md)

---

## Cheat Sheet

| Task | Tool | Complexity |
| --- | --- | --- |
| Valid brackets | Push opens, match top on close, empty at end | O(n) / O(n) |
| Cancel with neighbour (collisions) | Stack of survivors, `while` on the top | O(n) / O(n) |
| O(1) `getMin` under push/pop | Second stack, push on `<=` | O(1) per op |
| Need the stack contents as the answer | `vector` / `string` as the stack | — |
