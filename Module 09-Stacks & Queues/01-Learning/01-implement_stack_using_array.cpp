#include <bits/stdc++.h>
using namespace std;

// Q: Implement a stack of fixed capacity n that supports these operations:
//   - isEmpty() : true if the stack has no elements
//   - isFull()  : true if the stack already holds n elements
//   - push(x)   : insert x on top; ignored if the stack is full
//   - pop()     : remove the top element; ignored if the stack is empty
//   - peek()    : return the top element, or -1 if the stack is empty
//
// Example:
// myStack s(2);
// s.push(5); s.push(7); s.push(9)   -> 9 is ignored (full), stack = [5, 7]
// s.peek()  -> 7
// s.pop(); s.peek()  -> 5
// s.pop(); s.pop(); s.peek()  -> -1   (second pop ignored, stack is empty)

/*
    Approach: A fixed-size array plus a `top` index

    - A stack only ever touches ONE end: push and pop both work on the top.
      With an array, keep the stack in arr[0..top], bottom at index 0, and
      let `top` be the index of the topmost element. Both operations then
      work at index `top` and nothing ever shifts, so each is O(1).
    - `top == -1` means empty (no valid index yet). Pushing is arr[++top] = x:
      move `top` up one slot first, then write. Popping is just top--: the old
      value stays in memory but is outside arr[0..top], so it is no longer
      part of the stack and will be overwritten by the next push.
    - The array is allocated once with the capacity n, so the stack is full
      exactly when top == n - 1 (the last slot is in use). push() checks
      isFull() first, so a push on a full stack is silently ignored instead
      of writing past the end of the array.
    - pop() checks for empty first, otherwise top would drop to -2 and the
      next push would write at arr[-1]. peek() returns the sentinel -1 when
      empty, since there is no top to show.
    - The array comes from `new int[n]` because n is only known at run time
      (a plain int arr[n] is not valid C++ for a run-time n). A class that
      owns memory needs a destructor to delete[] it, and its copy must be
      blocked, otherwise two stacks would share one array and free it twice.
    - Alternative (not applied here): vector<int> v with push_back / pop_back
      / back() - the vector's size() plays the role of top + 1 and it frees
      itself, but the `top` index is hidden, which is what this exercise is
      meant to show.

    Algorithm Steps
    ----------------
    1. Constructor(n): capacity = n, arr = new int[n], top = -1.
    2. isEmpty(): return top == -1.
    3. isFull():  return top == capacity - 1.
    4. push(x):   if the stack is not full, top++ and arr[top] = x.
    5. pop():     if the stack is not empty, top--.
    6. peek():    if empty return -1, else return arr[top].
    7. Destructor: delete[] arr.

    Time Complexity: O(1) for every operation - each is a comparison plus one
                      index change or one array access.
    Space Complexity: O(n) - the array of capacity n is allocated up front.
*/

class myStack {
  int* arr;
  int top;       // index of the top element, -1 when the stack is empty
  int capacity;  // the fixed capacity of the stack

 public:
  myStack(int n) {
    capacity = n;
    arr = new int[n];
    top = -1;
  }

  // the stack owns its array: free it, and forbid copies that would share it
  ~myStack() { delete[] arr; }
  myStack(const myStack&) = delete;
  myStack& operator=(const myStack&) = delete;

  bool isEmpty() { return top == -1; }

  bool isFull() { return top == capacity - 1; }

  void push(int x) {
    // inserts x at the top of the stack, if there is room
    if (!isFull()) {
      arr[++top] = x;
    }
  }

  void pop() {
    // removes the top element, if there is one
    if (!isEmpty()) {
      top--;
    }
  }

  int peek() {
    // returns the top element, -1 when the stack is empty
    if (isEmpty()) return -1;
    return arr[top];
  }
};

int main() {
  myStack s(2);

  s.push(5);
  s.push(7);
  s.push(9);  // ignored: the stack is full
  cout << "peek after push 5, 7, 9 : " << s.peek() << endl;  // 7
  cout << "isFull                  : " << (s.isFull() ? "true" : "false")
       << endl;  // true

  s.pop();
  cout << "peek after pop          : " << s.peek() << endl;  // 5

  s.pop();
  s.pop();  // ignored: the stack is empty
  cout << "peek on empty stack     : " << s.peek() << endl;  // -1
  cout << "isEmpty                 : " << (s.isEmpty() ? "true" : "false")
       << endl;  // true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: capacity n = 2, operations: push 5, push 7, push 9, peek, pop,
             peek, pop, pop, peek
    ==========================================================================

    Tracked state:
      arr      - the array of 2 slots; only arr[0..top] belongs to the stack
      top      - index of the top element (-1 = empty)
      capacity - fixed at 2, so the stack is full when top == 1

    Initial state: arr = [_, _], top = -1

    --------------------------------------------------------------------------
    push(5)   isFull? -1 != 1 no         -> top = 0, arr[0] = 5   arr = [5, _]
    push(7)   isFull? 0 != 1 no          -> top = 1, arr[1] = 7   arr = [5, 7]
    push(9)   isFull? 1 == 1 YES         -> ignored               arr = [5, 7]
    peek()    top = 1, not empty         -> arr[1] = 7            arr = [5, 7]
    pop()     not empty                  -> top = 0               arr = [5, 7]
                                            (7 is still in memory, but outside
                                             arr[0..top], so it is gone)
    peek()    top = 0, not empty         -> arr[0] = 5
    pop()     not empty                  -> top = -1
    pop()     isEmpty? top == -1 YES     -> ignored (no top = -2)
    peek()    isEmpty? YES               -> returns -1
    --------------------------------------------------------------------------

    Summary table
    | op      | top after | stack (arr[0..top]) | returns | note               |
    |---------|-----------|---------------------|---------|--------------------|
    | push 5  |     0     | [5]                 |    -    |                    |
    | push 7  |     1     | [5, 7]              |    -    | now full           |
    | push 9  |     1     | [5, 7]              |    -    | ignored, full      |
    | peek    |     1     | [5, 7]              |    7    | last in, first out |
    | pop     |     0     | [5]                 |    -    | 7 removed first    |
    | peek    |     0     | [5]                 |    5    |                    |
    | pop     |    -1     | []                  |    -    |                    |
    | pop     |    -1     | []                  |    -    | ignored, empty     |
    | peek    |    -1     | []                  |   -1    | sentinel for empty |

    The elements leave in the reverse order they went in (7 before 5): the
    LIFO rule. Every operation changed or read only arr[top], so each took a
    constant number of steps - that is the O(1) claim. The guards in push()
    and pop() are what keep `top` within -1..n-1, so the array is never
    indexed out of range.
*/
