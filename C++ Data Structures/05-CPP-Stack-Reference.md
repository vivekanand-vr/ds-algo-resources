# C++ `std::stack` — Quick Reference

> Everything you need for `stack`: the (small) interface, which underlying container to pick, when to use a plain `vector`/`string` as a stack instead, and the idioms it shows up in constantly (bracket matching, monotonic stack, min-stack, expression evaluation, iterative DFS).
> Header: `<stack>` (already pulled in by `<bits/stdc++.h>`).

---

## Table of Contents

1. [What a Stack Is](#1-what-a-stack-is)
2. [Declaring and Initialising](#2-declaring-and-initialising)
3. [The Whole Interface](#3-the-whole-interface)
4. [Underlying Container Choice](#4-underlying-container-choice)
5. [`vector` / `string` as a Stack](#5-vector--string-as-a-stack)
6. [Common Idioms](#6-common-idioms)
7. [Complexity Summary](#7-complexity-summary)
8. [Pitfalls](#8-pitfalls)

---

## 1. What a Stack Is

**LIFO** — Last In, First Out. You can only touch the top: push onto it, read it, pop it.

```text
push 1, push 2, push 3        top
                               |
                         [1, 2, 3]
pop  -> removes 3        [1, 2]
top  -> 2
```

`std::stack` is a **container adaptor**, not a container: it wraps another container (`deque` by default) and exposes only the LIFO operations. No iterators, no indexing, no `clear()` — on purpose.

Reach for it whenever the *most recent* unresolved thing is the one you need next: matching brackets, "previous/next greater element", undo history, simulating recursion.

---

## 2. Declaring and Initialising

```cpp
stack<int> st;                        // empty, backed by deque<int>
stack<int, vector<int>> sv;           // backed by vector<int>
stack<pair<int,int>> sp;              // pairs are common (value, index) / (value, min)

// From an existing container - the LAST element becomes the top
deque<int> d = {1, 2, 3};
stack<int> s1(d);                     // top() == 3

vector<int> v = {1, 2, 3};
stack<int, vector<int>> s2(v);        // container type must match the adaptor's

// There is NO initializer-list constructor:
// stack<int> bad = {1, 2, 3};        // compile error
```

---

## 3. The Whole Interface

```cpp
st.push(x);        // add on top
st.emplace(a, b);  // construct in place on top (e.g. stack<pair<int,int>>: st.emplace(1, 2))
st.top();          // reference to top element - UB if empty
st.pop();          // remove top - returns void, UB if empty
st.empty();        // true if no elements
st.size();         // number of elements
st.swap(other);    // O(1) swap with another stack of the same type
```

That's it. Notably absent:

| Missing | Workaround |
| --- | --- |
| `clear()` | `st = stack<int>();` or `while (!st.empty()) st.pop();` |
| iteration / printing | pop into a temp (destroys it) or use a `vector` as the stack (§5) |
| `pop()` returning the value | `int x = st.top(); st.pop();` — always two steps |
| `operator[]`, peek below top | use a `vector` (§5) |

```cpp
// Read-and-remove pattern - you'll write this hundreds of times
int x = st.top();
st.pop();
```

```cpp
// Printing top-to-bottom (works on a copy, so the original survives)
void printStack(stack<int> s) {     // by value on purpose
  while (!s.empty()) {
    cout << s.top() << " ";
    s.pop();
  }
  cout << "\n";
}
```

Comparison operators (`==`, `<`, ...) exist and compare the underlying containers lexicographically, but you'll rarely need them.

---

## 4. Underlying Container Choice

Any container with `back()`, `push_back()`, `pop_back()` works.

| Declaration | Backing | Notes |
| --- | --- | --- |
| `stack<int>` | `deque<int>` | Default. Never reallocates/copies elements on growth. |
| `stack<int, vector<int>>` | `vector<int>` | Contiguous, cache-friendly; usually the fastest in practice. |
| `stack<int, list<int>>` | `list<int>` | Rarely useful — per-node allocation, slower. |

For DSA problems the choice almost never matters for correctness — all operations are O(1) (amortised for `vector`).

---

## 5. `vector` / `string` as a Stack

Very common in solutions: use the sequence container directly. You get the same O(1) operations **plus** iteration, indexing, and easy conversion to the answer.

| Stack op | `vector<T>` / `string` |
| --- | --- |
| `push(x)` | `push_back(x)` |
| `top()` | `back()` |
| `pop()` | `pop_back()` |
| `empty()` / `size()` | `empty()` / `size()` |

```cpp
// Remove all adjacent duplicates ("abbaca" -> "ca") - the string IS the stack and the answer
string removeDuplicates(string s) {
  string st;
  for (char c : s) {
    if (!st.empty() && st.back() == c) st.pop_back();
    else st.push_back(c);
  }
  return st;
}

// Asteroid collision / "keep a running result" problems: vector<int> as stack, return it directly
vector<int> st;
// ... push_back / pop_back ...
return st;            // already in bottom-to-top order - no reversing needed
```

Rule of thumb: use `stack<T>` when you want the code to *say* "this is a stack"; use `vector`/`string` when you need to look inside it or return it.

---

## 6. Common Idioms

### 6.1 Balanced brackets

```cpp
bool isValid(const string& s) {
  stack<char> st;
  for (char c : s) {
    if (c == '(' || c == '[' || c == '{') {
      st.push(c);
    } else {
      if (st.empty()) return false;              // closing with nothing open
      char open = st.top();
      st.pop();
      if ((c == ')' && open != '(') ||
          (c == ']' && open != '[') ||
          (c == '}' && open != '{')) return false;
    }
  }
  return st.empty();                             // leftover openers -> invalid
}
```

### 6.2 Monotonic stack — next greater element

Keep indices whose values are **decreasing** from bottom to top. When a bigger value arrives, it is the "next greater" for everything it pops.

```cpp
vector<int> nextGreater(vector<int>& a) {
  int n = a.size();
  vector<int> res(n, -1);
  stack<int> st;                                 // indices, a[st] decreasing
  for (int i = 0; i < n; i++) {
    while (!st.empty() && a[st.top()] < a[i]) {
      res[st.top()] = a[i];
      st.pop();
    }
    st.push(i);
  }
  return res;                                    // each index pushed/popped once -> O(n)
}
```

| Want | Stack keeps | Pop while |
| --- | --- | --- |
| Next greater | decreasing | `a[top] < a[i]` |
| Next smaller | increasing | `a[top] > a[i]` |
| Previous greater | decreasing | `a[top] <= a[i]` — then `top` (if any) is the answer for `i` |
| Previous smaller | increasing | `a[top] >= a[i]` — then `top` (if any) is the answer for `i` |

Circular array variant: loop `i` from `0` to `2n - 1` and use `i % n`.
Store **indices**, not values — you almost always need the distance (`i - st.top()`) or the position to write into.

### 6.3 Min-stack (O(1) `getMin`)

```cpp
stack<pair<int,int>> st;                         // {value, min of everything at or below}

void push(int x) {
  int m = st.empty() ? x : min(x, st.top().second);
  st.push({x, m});
}
void pop()    { st.pop(); }
int  top()    { return st.top().first; }
int  getMin() { return st.top().second; }
```

### 6.4 Evaluate postfix (Reverse Polish Notation)

```cpp
int evalRPN(vector<string>& tokens) {
  stack<long long> st;
  for (auto& t : tokens) {
    if (t == "+" || t == "-" || t == "*" || t == "/") {
      long long b = st.top(); st.pop();          // careful: b is popped FIRST
      long long a = st.top(); st.pop();
      if (t == "+") st.push(a + b);
      else if (t == "-") st.push(a - b);
      else if (t == "*") st.push(a * b);
      else st.push(a / b);
    } else {
      st.push(stoll(t));
    }
  }
  return st.top();
}
```

### 6.5 Iterative DFS (replacing recursion)

```cpp
vector<bool> vis(n, false);
stack<int> st;
st.push(src);
while (!st.empty()) {
  int u = st.top(); st.pop();
  if (vis[u]) continue;                          // a node can be pushed more than once
  vis[u] = true;
  for (int v : adj[u]) if (!vis[v]) st.push(v);
}
```

Neighbours come out in reverse order compared to recursive DFS; iterate `adj[u]` backwards if the order matters.

### 6.6 Reverse with a stack

```cpp
string s = "hello";
stack<char> st;
for (char c : s) st.push(c);
for (char& c : s) { c = st.top(); st.pop(); }   // "olleh"
```

(In real code, `reverse(s.begin(), s.end())` — but the pattern generalises to "reverse a queue", "reverse first k elements of a queue", etc.)

---

## 7. Complexity Summary

| Operation | Time |
| --- | --- |
| `push` / `emplace` | O(1) (amortised O(1) if backed by `vector`) |
| `pop` | O(1) |
| `top` / `empty` / `size` | O(1) |
| `swap` | O(1) |
| Copy (incl. pass-by-value) | O(n) |

Monotonic stack algorithms are O(n) overall: each element is pushed once and popped at most once, even though there's a `while` inside the `for`.

---

## 8. Pitfalls

1. **`top()` / `pop()` on an empty stack is undefined behaviour** — no exception, just garbage or a crash. Always check `!st.empty()` first, and put that check *first* in compound conditions: `while (!st.empty() && st.top() < x)`.
2. **`pop()` returns `void`.** `int x = st.pop();` doesn't compile. Read `top()` first.
3. **Operand order in expression evaluation.** The first value popped is the *right* operand. `a - b` and `a / b` silently give wrong answers if you swap them.
4. **Passing by value copies the whole stack.** Pass `stack<int>&` unless you deliberately want a copy (like `printStack` above).
5. **No iteration.** If you find yourself wanting to look inside, switch to `vector<T>` (§5) instead of popping into a temporary stack and pushing back.
6. **Storing values instead of indices in monotonic stacks.** You lose the position needed for "distance to next greater" / "width of rectangle" problems.

---

## Related Notes

- [06-CPP-Queue-Reference.md](06-CPP-Queue-Reference.md) — `queue` and `priority_queue`, the other adaptors
- [07-CPP-Deque-Reference.md](07-CPP-Deque-Reference.md) — `deque`, the default container under both `stack` and `queue`
- [01-CPP-Vector-Reference.md](01-CPP-Vector-Reference.md) — `vector` used directly as a stack
- [04-CPP-Pair-Reference.md](04-CPP-Pair-Reference.md) — `stack<pair<int,int>>` for min-stack / (value, index) patterns
- [Module 09 — Stacks & Queues](../Module%2009-Stacks%20%26%20Queues/) — implementing a stack from scratch with an array
