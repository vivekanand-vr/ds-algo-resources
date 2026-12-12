#include <bits/stdc++.h>
using namespace std;

// Q: Implement a last-in-first-out (LIFO) stack using only a queue. The
//    stack must support:
//   - push(x) : add x on top of the stack
//   - pop()   : remove the top element and return it
//   - top()   : return the top element without removing it
//   - empty() : true if the stack has no elements
//   Only standard queue operations may be used: push to back, peek/pop from
//   front, size and is-empty.
//
// Example:
// MyStack s;
// s.push(1); s.push(2); s.push(3);
// s.top()   -> 3
// s.pop()   -> 3
// s.pop()   -> 2
// s.empty() -> false

/*
    Approach: One queue, costly push - rotate so the NEWEST element is in front

    - A queue hands back the oldest element first (FIFO); a stack must hand
      back the newest first. If the queue is kept so that its FRONT is
      always the newest element, then pop / top / empty are just the queue's
      own front / dequeue / empty, all O(1).
    - So all the work happens in push(x): x goes to the back like any queue
      insert, which makes it the LAST to leave - the wrong place. Fix it by
      rotating the queue: move the front element to the back, size - 1
      times, i.e. every element that was already there. Each rotation sends
      one older element behind x, so afterwards x is in front and the older
      elements follow it in their previous order.
    - Rotate exactly (size - 1) times AFTER x is inserted: the size counts x,
      and x itself must not be moved.
    - pop() / top() on an empty stack would call front() on an empty queue,
      which is undefined behaviour. They return the sentinel -1 instead, the
      same convention as the other structures in this folder.
    - Alternative (not applied here): two queues. push enqueues x into an
      empty q2, moves all of q1 behind it, then swaps q1 and q2. Same
      O(n) push, but it needs the extra queue; one queue is enough.
    - Alternative (not applied here): make pop() costly instead - push is a
      plain enqueue and pop rotates size - 1 elements to reach the newest.
      The total cost is the same; this version keeps pop / top O(1).

    Algorithm Steps
    ----------------
    1. push(x):
       a. q.push(x).
       b. Repeat size - 1 times: q.push(q.front()), q.pop().
    2. pop():   if q is empty return -1; else save q.front(), q.pop(),
                return the saved value.
    3. top():   if q is empty return -1; else return q.front().
    4. empty(): return q.empty().

    Time Complexity: push O(n) - the size - 1 rotations each move one element
                      from the front to the back. pop, top and empty are O(1).
    Space Complexity: O(n) - the n elements live in the single queue; no
                       other storage is used.
*/

class MyStack {
  queue<int> q;  // the stack itself: front = top (newest), back = bottom (oldest)

 public:
  MyStack() {}

  void push(int x) {
    q.push(x);

    // rotate every OLDER element behind x, so x ends up at the front
    for (int i = 0; i < (int)q.size() - 1; ++i) {
      q.push(q.front());
      q.pop();
    }
  }

  int pop() {
    // removes and returns the top element, -1 when the stack is empty
    if (q.empty()) return -1;
    int topValue = q.front();
    q.pop();
    return topValue;
  }

  int top() {
    // returns the top element, -1 when the stack is empty
    if (q.empty()) return -1;
    return q.front();
  }

  bool empty() { return q.empty(); }
};

int main() {
  MyStack s;

  s.push(1);
  s.push(2);
  s.push(3);
  cout << "top after push 1, 2, 3 : " << s.top() << endl;  // 3
  cout << "pop                     : " << s.pop() << endl;  // 3

  s.push(4);
  cout << "pop                     : " << s.pop() << endl;  // 4
  cout << "pop                     : " << s.pop() << endl;  // 2
  cout << "pop                     : " << s.pop() << endl;  // 1
  cout << "empty                   : " << (s.empty() ? "true" : "false")
       << endl;                                             // true
  cout << "pop on empty stack      : " << s.pop() << endl;  // -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: push 1, push 2, push 3, top, pop, push 4, pop, pop, pop, empty
    ==========================================================================

    Tracked state (queue written front -> back, so the FIRST item is the front):
      q - the stack; its front is the top (newest element)

    Initial state: q = []

    --------------------------------------------------------------------------
    push(1)
      q.push(1)                                           q = [1]
      rotate size - 1 = 0 times                           q = [1]

    push(2)
      q.push(2)                                           q = [1, 2]
      rotate 1 time : move 1 to the back                  q = [2, 1]
                      (newest 2 is now in front)

    push(3)
      q.push(3)                                           q = [2, 1, 3]
      rotate 2 times: move 2 to the back                  q = [1, 3, 2]
                      move 1 to the back                  q = [3, 2, 1]
                      (newest 3 in front, older ones keep their order)

    top()           : q.front() = 3
    pop()           : returns 3                           q = [2, 1]

    push(4)
      q.push(4)                                           q = [2, 1, 4]
      rotate 2 times: move 2 to the back                  q = [1, 4, 2]
                      move 1 to the back                  q = [4, 2, 1]

    pop()           : returns 4                           q = [2, 1]
    pop()           : returns 2                           q = [1]
    pop()           : returns 1                           q = []
    empty()         : q is empty -> true
    --------------------------------------------------------------------------

    Summary table
    | op      | q (front -> back) | rotations | returns | note                  |
    |---------|-------------------|-----------|---------|-----------------------|
    | push 1  | [1]               |     0     |    -    |                       |
    | push 2  | [2, 1]            |     1     |    -    | 1 moved behind 2      |
    | push 3  | [3, 2, 1]         |     2     |    -    | newest always in front|
    | top     | [3, 2, 1]         |     0     |    3    |                       |
    | pop     | [2, 1]            |     0     |    3    | last in, first out    |
    | push 4  | [4, 2, 1]         |     2     |    -    |                       |
    | pop     | [2, 1]            |     0     |    4    |                       |
    | pop     | [1]               |     0     |    2    |                       |
    | pop     | []                |     0     |    1    |                       |
    | empty   | []                |     0     |  true   |                       |

    The elements came out as 3, 4, 2, 1 - newest first each time, even
    though only a queue was used. The "rotations" column equals the number
    of elements already in the queue before the push: that is the O(n) cost
    of push, paid so that pop and top stay O(1).
*/
