#include <bits/stdc++.h>
using namespace std;

// Q: Implement a first-in-first-out (FIFO) queue using only two stacks. The
//    queue must support:
//   - push(x) : add x to the back of the queue
//   - pop()   : remove the front element and return it
//   - peek()  : return the front element without removing it
//   - empty() : true if the queue has no elements
//   Only standard stack operations may be used: push to top, peek/pop from
//   top, size and is-empty.
//
// Example:
// MyQueue q;
// q.push(1); q.push(2);
// q.peek()  -> 1
// q.pop()   -> 1
// q.empty() -> false

/*
    Approach: Two stacks, costly push - keep the OLDEST element on top of s1

    - A stack hands back the newest element first (LIFO); a queue must hand
      back the oldest first (FIFO). If s1 is kept so that its top is always
      the oldest element, then pop / peek / empty are just s1's own top /
      pop / empty, all O(1).
    - So all the work happens in push(x): the new element is the newest, so
      it must go to the BOTTOM of s1, under everything already there. A stack
      can't insert at the bottom directly, so:
        1. pour every element of s1 into s2 (this reverses them - the oldest
           is now at the bottom of s2, the newest on top),
        2. push x onto the now-empty s1 - it sits at the bottom,
        3. pour everything from s2 back onto s1 (reverses again - the order
           is restored, with the oldest back on top and x underneath).
    - s2 is only scratch space: it is empty before and after every push.
    - pop() / peek() on an empty queue would call top() on an empty stack,
      which is undefined behaviour. They return the sentinel -1 instead, the
      same convention as the array stack and queue in this folder.
    - Alternative (not applied here): amortised O(1) for every operation with
      an `in` stack and an `out` stack. push always goes onto `in`. pop/peek
      read from `out`; only when `out` is empty, pour all of `in` into it
      (which reverses it into queue order). Each element is moved at most
      once, so n operations cost O(n) total instead of O(n) per push.

    Algorithm Steps
    ----------------
    1. push(x):
       a. While s1 is not empty: s2.push(s1.top()), s1.pop().
       b. s1.push(x).
       c. While s2 is not empty: s1.push(s2.top()), s2.pop().
    2. pop():   if s1 is empty return -1; else save s1.top(), s1.pop(),
                return the saved value.
    3. peek():  if s1 is empty return -1; else return s1.top().
    4. empty(): return s1.empty().

    Time Complexity: push O(n) - every existing element is moved to s2 and
                      back, 2n moves. pop, peek and empty are O(1).
    Space Complexity: O(n) - the n elements live in s1 (s2 briefly holds them
                       during a push, but never at the same time as s1).
*/

class MyQueue {
  stack<int> s1;  // the queue itself: top = front (oldest), bottom = back
  stack<int> s2;  // scratch space used only inside push()

 public:
  MyQueue() {}

  void push(int x) {
    // 1. move everything out of s1 (reversed: oldest ends at the bottom of s2)
    while (!s1.empty()) {
      s2.push(s1.top());
      s1.pop();
    }

    // 2. x goes to the bottom of s1 - it is the newest, so it leaves last
    s1.push(x);

    // 3. move everything back on top of x (reversed again: oldest on top)
    while (!s2.empty()) {
      s1.push(s2.top());
      s2.pop();
    }
  }

  int pop() {
    // removes and returns the front element, -1 when the queue is empty
    if (s1.empty()) return -1;
    int front = s1.top();
    s1.pop();
    return front;
  }

  int peek() {
    // returns the front element, -1 when the queue is empty
    if (s1.empty()) return -1;
    return s1.top();
  }

  bool empty() { return s1.empty(); }
};

int main() {
  MyQueue q;

  q.push(1);
  q.push(2);
  q.push(3);
  cout << "peek after push 1, 2, 3 : " << q.peek() << endl;  // 1
  cout << "pop                     : " << q.pop() << endl;   // 1

  q.push(4);
  cout << "pop                     : " << q.pop() << endl;  // 2
  cout << "pop                     : " << q.pop() << endl;  // 3
  cout << "pop                     : " << q.pop() << endl;  // 4
  cout << "empty                   : " << (q.empty() ? "true" : "false")
       << endl;                                              // true
  cout << "pop on empty queue      : " << q.pop() << endl;  // -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: push 1, push 2, push 3, peek, pop, push 4, pop, pop, pop, empty
    ==========================================================================

    Tracked state (stacks written bottom -> top, so the LAST item is the top):
      s1 - the queue; its top is the front (oldest element)
      s2 - scratch, empty between operations

    Initial state: s1 = [], s2 = []

    --------------------------------------------------------------------------
    push(1)
      move s1 -> s2 : nothing to move
      s1.push(1)    : s1 = [1]
      move s2 -> s1 : nothing to move                     s1 = [1]

    push(2)
      move s1 -> s2 : 1                                   s2 = [1]
      s1.push(2)    : s1 = [2]
      move s2 -> s1 : 1                                   s1 = [2, 1]

    push(3)
      move s1 -> s2 : 1 then 2                            s2 = [1, 2]
      s1.push(3)    : s1 = [3]
      move s2 -> s1 : 2 then 1                            s1 = [3, 2, 1]
                      (newest 3 at the bottom, oldest 1 on top)

    peek()          : s1.top() = 1
    pop()           : returns 1                           s1 = [3, 2]

    push(4)
      move s1 -> s2 : 2 then 3                            s2 = [2, 3]
      s1.push(4)    : s1 = [4]
      move s2 -> s1 : 3 then 2                            s1 = [4, 3, 2]

    pop()           : returns 2                           s1 = [4, 3]
    pop()           : returns 3                           s1 = [4]
    pop()           : returns 4                           s1 = []
    empty()         : s1 is empty -> true
    --------------------------------------------------------------------------

    Summary table
    | op      | s1 (bottom -> top) | moves | returns | note                 |
    |---------|--------------------|-------|---------|----------------------|
    | push 1  | [1]                |   0   |    -    |                      |
    | push 2  | [2, 1]             |   2   |    -    | 1 out and back       |
    | push 3  | [3, 2, 1]          |   4   |    -    | oldest stays on top  |
    | peek    | [3, 2, 1]          |   0   |    1    |                      |
    | pop     | [3, 2]             |   0   |    1    | first in, first out  |
    | push 4  | [4, 3, 2]          |   4   |    -    |                      |
    | pop     | [4, 3]             |   0   |    2    |                      |
    | pop     | [4]                |   0   |    3    |                      |
    | pop     | []                 |   0   |    4    |                      |
    | empty   | []                 |   0   |  true   |                      |

    The elements came out as 1, 2, 3, 4 - the order they went in, even
    though only stacks were used. The double reversal in push() is what
    turns LIFO into FIFO. The "moves" column grows with the queue size
    (2 per element already in s1): that is the O(n) cost of push, paid so
    that pop and peek stay O(1).
*/
