# Stack & Queue Fundamentals — Building Them From Scratch

> A stack touches **one** end, a queue touches **two**. Every implementation trick in this note is about making those touches O(1) on a given storage layout.

---

## Table of Contents

1. [The Two Contracts](#1-the-two-contracts)
2. [Stack on an Array](#2-stack-on-an-array)
3. [Queue on an Array — the Circular Buffer](#3-queue-on-an-array--the-circular-buffer)
4. [Stack on a Linked List](#4-stack-on-a-linked-list)
5. [Queue on a Linked List](#5-queue-on-a-linked-list)
6. [Queue From Two Stacks](#6-queue-from-two-stacks)
7. [Stack From Queues](#7-stack-from-queues)
8. [Class Hygiene — Ownership and Sentinels](#8-class-hygiene--ownership-and-sentinels)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. The Two Contracts

| | Stack | Queue |
| --- | --- | --- |
| Order | **LIFO** — last in, first out | **FIFO** — first in, first out |
| Insert | `push` at the top | `enqueue` at the rear |
| Remove | `pop` from the top | `dequeue` from the front |
| Peek | `peek` / `top` | `getFront` (and `getRear`) |
| Ends touched | 1 | 2 |

Every operation should be **O(1)**. The question for each storage layout is: *which end is cheap?*

```
              cheap end(s)                 expensive end
array         the END (index n-1)          the START (shifting)
singly list   the FRONT (insert/remove)    the BACK (needs the node before it)
```

That table decides every design below.

---

## 2. Stack on an Array

Keep the stack in `arr[0..top]`; the bottom is index `0`, `top` is the index of the topmost element, `top == -1` means empty.

```
capacity = 5      top = 2

index :   0   1   2   3   4
value :  [5] [7] [9] [ ] [ ]
                  ^
                 top
```

```cpp
bool isEmpty() { return top == -1; }
bool isFull()  { return top == capacity - 1; }
void push(int x) { if (!isFull())  arr[++top] = x; }   // move first, then write
void pop()       { if (!isEmpty()) top--; }            // value stays, but is out of range
int  peek()      { return isEmpty() ? -1 : arr[top]; }
```

Points worth keeping:

- **`pop` does not erase.** Decrementing `top` makes the cell invisible; the next `push` overwrites it.
- **Guard both ends.** `push` on a full stack would write past the array; `pop` on an empty one would send `top` to `-2` and the next `push` would write at `arr[-1]`.
- All operations are **O(1)**; space is O(n) allocated up front.

→ [01-implement_stack_using_array.cpp](../01-Learning/01-implement_stack_using_array.cpp)

---

## 3. Queue on an Array — the Circular Buffer

The naive version keeps the front at index `0` and shifts everything left on each dequeue — **O(n)** per dequeue. The fix: let the front **move**, and wrap both indices with `% capacity` so freed slots are reused.

```
capacity = 4

after enqueue 1,2,3,4:         after dequeue, then enqueue 5:

 idx   0   1   2   3            idx   0   1   2   3
      [1] [2] [3] [4]                [5] [2] [3] [4]
       ^           ^                  ^   ^
     front       rear               rear front
```

(After the dequeue, `front = 1`; enqueue 5 then wraps: `rear = (3 + 1) % 4 = 0`, reusing the slot the `1` left behind.)

```cpp
// state: front = 0, rear = -1, size = 0
void enqueue(int x) {
    if (isFull()) return;
    rear = (rear + 1) % capacity;     // wrap to slot 0 after the last slot
    arr[rear] = x;
    size++;
}
void dequeue() {
    if (isEmpty()) return;
    front = (front + 1) % capacity;
    size--;
}
```

### Why `size` is a separate field

With wrap-around, `front` and `rear` sit in the **same relative position** both when the queue is empty *and* when it is full (front is one slot past rear). Indices alone cannot tell the two apart. Keeping a `size` counter resolves it: `isEmpty` is `size == 0`, `isFull` is `size == capacity`.

(The other standard fix is to waste one slot and call the queue full at `capacity - 1` elements. A counter avoids losing a slot.)

→ [02-implement_queue_using_array.cpp](../01-Learning/02-implement_queue_using_array.cpp)

---

## 4. Stack on a Linked List

For a stack, only one end must be cheap — and in a singly linked list the cheap end is the **front**. So **the top of the stack is the first real node**.

A **dummy head** sits permanently in front so push and pop never special-case an empty list:

```
head(dummy) -> top -> ... -> bottom -> nullptr
```

```cpp
void push(int x) {
    Node* node = new Node(x);
    node->next = head->next;     // 1. link to the old top FIRST
    head->next = node;           // 2. then the dummy points at the new node
    siz++;
}
void pop() {
    if (isEmpty()) return;
    Node* topNode = head->next;
    head->next = topNode->next;  // skip the old top
    delete topNode;
    siz--;
}
```

> **Order matters in `push`.** Overwriting `head->next` before saving it loses the entire list.

No capacity limit — the stack is never full. `size()` is O(1) because `siz` is maintained on every push/pop.

Without the dummy: keep `Node* top` (nullptr when empty); `push` is `node->next = top; top = node;`. Same cost, one fewer node, but the empty case is no longer uniform.

→ [05-implement_stack_using_linked_list.cpp](../01-Learning/05-implement_stack_using_linked_list.cpp) · pointer-rewiring patterns in [Linked List notes](../../Module%2006-Linked%20List/notes/)

---

## 5. Queue on a Linked List

A queue needs both ends. In a singly linked list:

- remove the **first** node → O(1)
- add after the **last** node → O(1) *if you keep a `tail` pointer*
- remove the **last** node → O(n) (need the node before it)

So **front of queue = front of list**, **rear = tail**.

```
head(dummy) -> front -> ... -> rear(tail) -> nullptr
```

Invariant: **`tail` points at the last real node, or at the dummy when the queue is empty.** With that rule `enqueue` has no special case:

```cpp
void enqueue(int x) {
    tail->next = new Node(x);    // works for an empty queue too: tail is the dummy
    tail = tail->next;
    siz++;
}
```

### The one trap — `dequeue` of the last element

```cpp
void dequeue() {
    if (isEmpty()) return;
    Node* frontNode = head->next;
    head->next = frontNode->next;
    if (frontNode == tail) tail = head;   // tail was pointing at the node we are freeing
    delete frontNode;
    siz--;
}
```

If the removed node was also the last one, `tail` would dangle at freed memory and the next `enqueue` would write into it. Reset it to the dummy.

→ [06-implement_queue_using_linked_list.cpp](../01-Learning/06-implement_queue_using_linked_list.cpp)

---

## 6. Queue From Two Stacks

A stack returns the **newest** first; a queue must return the **oldest** first. **Pouring one stack into another reverses it** — do that twice and the order is restored, do it once and LIFO becomes FIFO.

### 6.1 Version used in this repo — costly push

Keep `s1` so its **top is always the oldest** element. Then `pop`, `peek`, `empty` are s1's own operations, O(1). All the work is in `push(x)`: the newest element must go to the **bottom** of `s1`.

```
push(x):
   s1 -> s2        (reverses: oldest ends at the bottom of s2)
   s1.push(x)      (x sits alone at the bottom of s1)
   s2 -> s1        (reverses again: oldest back on top, x underneath)
```

| Operation | Cost |
| --- | --- |
| `push` | **O(n)** — every element moves twice |
| `pop`, `peek`, `empty` | O(1) |

`s2` is pure scratch space — empty before and after every `push`.

### 6.2 Better version — two stacks `in` and `out` (amortised O(1))

```cpp
void push(int x) { in.push(x); }                 // always onto `in`

int peek() {
    if (out.empty())                             // refill ONLY when out runs dry
        while (!in.empty()) { out.push(in.top()); in.pop(); }
    return out.top();
}
// pop() = peek() then out.pop()
```

Each element is moved from `in` to `out` **at most once**, so n operations cost O(n) in total — **amortised O(1)** each. The key rule: *never pour while `out` still has elements*, or the order breaks.

→ [04-implement_queue_using_stack.cpp](../01-Learning/04-implement_queue_using_stack.cpp) (version 6.1, with 6.2 described in its Approach block)

---

## 7. Stack From Queues

The mirror problem: make FIFO behave as LIFO. The standard trick is to make **`push`** rotate the queue so the newest element reaches the front. One queue is enough:

```cpp
void push(int x) {
    q.push(x);
    for (int i = 0; i < (int)q.size() - 1; ++i) {   // rotate every OLDER element behind x
        q.push(q.front());
        q.pop();
    }
}
```

```
push 1:  [1]
push 2:  [1, 2]    -> rotate 1x -> [2, 1]
push 3:  [2, 1, 3] -> rotate 2x -> [1, 3, 2] -> [3, 2, 1]      (front = newest)
```

Rotate exactly `size - 1` times **after** inserting — `x` itself must not be moved. After the rotation the front of the queue is the newest element, so `pop` / `top` are plain `pop` / `front`. Push is O(n), the rest O(1).

Variants: **two queues** (enqueue into an empty `q2`, move all of `q1` behind it, swap) — same O(n) push, extra space; or make **`pop`** the costly operation instead (rotate `size - 1` elements to reach the newest) — same total cost.

→ [03-implement_stack_using_queue.cpp](../01-Learning/03-implement_stack_using_queue.cpp)

---

## 8. Class Hygiene — Ownership and Sentinels

Conventions used by the data-structure files in this module:

- **Free functions for algorithms, classes only for "design a data structure".** The class *is* the answer there.
- **Members are private.** Callers use the operations only.
- **Empty access returns a sentinel (`-1`) / is ignored.** Calling `top()` on an empty `std::stack` is undefined behaviour, so `peek`, `top`, `getFront` return `-1` and `pop`, `dequeue` do nothing when empty. (LeetCode never makes those calls, so judged answers are unaffected.)
- **A class that calls `new` owns that memory.** It gets a destructor, and copying is deleted so two objects never share — and double-free — one array or list:

```cpp
~myStack() { delete[] arr; }
myStack(const myStack&) = delete;
myStack& operator=(const myStack&) = delete;
```

For the linked versions the destructor walks from `head`, deleting every node (dummy included).

---

## 9. Common Pitfalls

1. **Writing before moving `top`** (`arr[top++]`) or moving it after — `arr[++top] = x` is the correct pairing; `peek` reads `arr[top]`.
2. **No `isFull` / `isEmpty` guard.** Buffer overrun on push, `top = -2` on pop.
3. **Circular queue without a `size` (or a spare slot).** Empty and full become indistinguishable.
4. **Forgetting `% capacity`** on `front` or `rear`.
5. **`push` on a linked stack: overwriting `head->next` before linking** — the old list is lost.
6. **Queue-on-list: not resetting `tail` when the last node is removed.** Dangling pointer; the next enqueue is a use-after-free.
7. **`pop` on an empty `std::stack` / `std::queue`** — undefined behaviour, no exception. Always guard.
8. **`std::stack::pop()` returns `void`.** Read `top()` first, then `pop()`.
9. **Pouring `in` into `out` when `out` is not empty** — breaks FIFO order.
10. **Copying a class that owns raw memory** — double free. Delete the copy operations.

---

## 10. Related Problems in This Module

| Problem | Variant | File |
| --- | --- | --- |
| Stack using array | `top` index | [01](../01-Learning/01-implement_stack_using_array.cpp) |
| Queue using array | Circular buffer + `size` | [02](../01-Learning/02-implement_queue_using_array.cpp) |
| Stack using queue | One queue, rotate on push (§7) | [03](../01-Learning/03-implement_stack_using_queue.cpp) |
| Queue using stack | Two stacks, costly push | [04](../01-Learning/04-implement_queue_using_stack.cpp) |
| Stack using linked list | Dummy head, top = `head->next` | [05](../01-Learning/05-implement_stack_using_linked_list.cpp) |
| Queue using linked list | Dummy head + `tail` | [06](../01-Learning/06-implement_queue_using_linked_list.cpp) |

See also: [02-Stack-Matching-and-Auxiliary-Stacks.md](02-Stack-Matching-and-Auxiliary-Stacks.md) · [C++ `std::stack`](../../C%2B%2B%20Data%20Structures/05-CPP-Stack-Reference.md) · [C++ `std::queue` / `priority_queue`](../../C%2B%2B%20Data%20Structures/06-CPP-Queue-Reference.md)

---

## Cheat Sheet

| Structure | Storage | Cheap end(s) | Every op |
| --- | --- | --- | --- |
| Stack | array + `top` | end | O(1) |
| Queue | circular array + `front`, `rear`, `size` | both (wrapped) | O(1) |
| Stack | linked list + dummy | front (`head->next`) | O(1) |
| Queue | linked list + dummy + `tail` | front / tail | O(1) |
| Queue from stacks | `s1`/`s2` | — | push O(n), rest O(1) (or amortised O(1) with `in`/`out`) |
| Stack from queue | rotate after push | — | push O(n), rest O(1) |
