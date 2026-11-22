#include <bits/stdc++.h>
using namespace std;

// Q: Given a stack of integers, reverse it using only recursion and the stack
// operations (push, pop, top, empty). No loops and no extra container to hold
// the elements.
//
// Example (listed bottom -> top):
// stack = 1, 2, 3, 4   ->  4, 3, 2, 1   (top was 4, top is now 1)
// stack = 3, 1, 2      ->  2, 1, 3
// stack = 5            ->  5

/*
    Approach: Pop everything by recursion, then insert each element at the
              BOTTOM of the stack as the calls return

    - Two recursive functions, each trusting the smaller call to be correct:
        reverseStack(st)        : reverses the whole stack
        insertAtBottom(st, x)   : puts x underneath every element already in
                                  the stack
    - reverseStack: pop the top element and keep it in a local variable (the
      call stack remembers it). Recursively reverse the remaining stack, then
      insert the saved element at the BOTTOM. The base case is an empty stack.
    - Why this reverses: the old top is popped FIRST, so its call returns
      LAST and it is slid under everything - it becomes the new bottom. The
      old bottom is popped last, so it is inserted first and every later
      insert goes underneath it - it becomes the new top.
    - insertAtBottom: if the stack is empty, x is the bottom - push it.
      Otherwise pop the top, recursively insert x at the bottom of the smaller
      stack, and push the popped element back on top.
    - Alternative: copy the elements into a vector, reverse it and push them
      back - simpler, but it uses an auxiliary container, which the problem
      forbids. (Two plain stacks could also do it, but that is extra storage
      as well.)

    Algorithm Steps
    ----------------
    reverseStack(st):
    1. If the stack is empty, return.
    2. top = st.top(); st.pop().
    3. reverseStack(st)  (reverses the remaining elements).
    4. insertAtBottom(st, top).

    insertAtBottom(st, x):
    1. If the stack is empty, push x and return.
    2. top = st.top(); st.pop().
    3. insertAtBottom(st, x).
    4. st.push(top).

    Time Complexity: O(n^2) - reverseStack makes n insertAtBottom calls, and
                      each one pops and pushes up to n elements.
    Space Complexity: O(n) - recursion depth of both functions, up to n frames
                      each (not counting the stack itself).
*/
void insertAtBottom(stack<int>& st, int x) {
  // Base condition: empty stack - x becomes the bottom
  if (st.empty()) {
    st.push(x);
    return;
  }

  // Remove the top, put x under the rest, then restore the top
  int top = st.top();
  st.pop();
  insertAtBottom(st, x);
  st.push(top);
}

void reverseStack(stack<int>& st) {
  // Base condition: an empty stack is already reversed
  if (st.empty()) return;

  int top = st.top();  // remove the top and remember it in this call frame
  st.pop();
  reverseStack(st);          // reverse the remaining stack
  insertAtBottom(st, top);   // the old top goes underneath everything
}

// ---------------- helpers for main() ----------------

stack<int> buildStack(const vector<int>& bottomToTop) {
  stack<int> st;
  for (int v : bottomToTop) st.push(v);
  return st;
}

void printStack(stack<int> st) {  // by value: the caller's stack is untouched
  vector<int> items;
  while (!st.empty()) {
    items.push_back(st.top());
    st.pop();
  }
  reverse(items.begin(), items.end());  // print bottom -> top

  cout << "[";
  for (size_t i = 0; i < items.size(); ++i) {
    cout << items[i] << (i + 1 < items.size() ? ", " : "");
  }
  cout << "]";
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3, 4}, {3, 1, 2}, {5}};

  for (auto& values : tests) {
    stack<int> st = buildStack(values);

    cout << "Stack:    ";
    printStack(st);
    cout << "   (bottom -> top)" << endl;

    reverseStack(st);

    cout << "Reversed: ";
    printStack(st);
    cout << endl << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: stack = 1, 2, 3 (bottom -> top)   (answer = 3, 2, 1)
    ==========================================================================

    Going down: reverseStack pops and remembers each top
    --------------------------------------------------------------------------
      reverseStack([1, 2, 3])   pops 3, remembers 3, stack = [1, 2]
        reverseStack([1, 2])    pops 2, remembers 2, stack = [1]
          reverseStack([1])     pops 1, remembers 1, stack = []
            reverseStack([])    base case, returns

    Coming back up: each remembered element goes to the BOTTOM
    --------------------------------------------------------------------------
    | frame      | stack before | insertAtBottom(x) | stack after |
    |------------|--------------|-------------------|-------------|
    | remembers 1| []           | x = 1             | [1]         |
    | remembers 2| [1]          | x = 2             | [2, 1]      |
    | remembers 3| [2, 1]       | x = 3             | [3, 2, 1]   |

    insertAtBottom(x = 3) on [2, 1]  (bottom -> top)
    --------------------------------------------------------------------------
      pop 1                         stack = [2]
        pop 2                       stack = []
          insertAtBottom(3) on []   empty -> push 3, stack = [3]
        push 2 back                 stack = [3, 2]
      push 1 back                   stack = [3, 2, 1]

    RETURN  ->  3, 2, 1 (bottom -> top): the old top 3 is now the bottom

    ==========================================================================
    Edge cases
    ==========================================================================

      empty stack    : reverseStack returns immediately
      single element : popped, the empty rest is "reversed", insertAtBottom
                       pushes it back - unchanged
      duplicates     : no comparisons are made, so equal values reverse like
                       any others
*/
