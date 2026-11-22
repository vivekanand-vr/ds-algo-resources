#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given a stack of integers, sort it so that the LARGEST
// element is on top, using only recursion and the stack operations (push, pop,
// top, empty). No loops and no extra container to hold the elements.
//
// Example (listed bottom -> top):
// stack = 11, 2, 32, 3, 41   ->  2, 3, 11, 32, 41   (top = 41)
// stack = 3, 1, 2            ->  1, 2, 3            (top = 3)
// stack = 5                  ->  5

/*
    Approach: Pop everything by recursion, then insert each element back in its
              sorted place

    - Two recursive functions, each trusting the smaller call to be correct:
        sortStack(st)        : sorts the whole stack
        insertSorted(st, x)  : inserts x into an ALREADY SORTED stack so it
                               stays sorted
    - sortStack: pop the top element and keep it in a local variable (the call
      stack remembers it). Recursively sort the remaining stack, then insert the
      saved element with insertSorted. The base case is an empty stack.
    - insertSorted: the stack is sorted with the largest on top, so
        - if the stack is empty, or x is bigger than the top, x belongs on top:
          just push it
        - otherwise x belongs deeper: pop the top, recursively insert x into the
          smaller stack, then push the popped element back on top
      (equal values fall into the second case and end up just below the equal
      top, which is still sorted.)
    - The original order of the elements is kept in the recursion stack frames
      while the real stack is being rebuilt, so no other storage is needed.
    - Alternative: copy the elements into a vector, sort it and push them back -
      simpler, but it uses an auxiliary container, which the problem forbids.

    Algorithm Steps
    ----------------
    sortStack(st):
    1. If the stack is empty, return.
    2. top = st.top(); st.pop().
    3. sortStack(st)  (sorts the remaining elements).
    4. insertSorted(st, top).

    insertSorted(st, x):
    1. If the stack is empty or x > st.top(), push x and return.
    2. top = st.top(); st.pop().
    3. insertSorted(st, x).
    4. st.push(top).

    Time Complexity: O(n^2) - sortStack makes n insertSorted calls, and each
                      one can pop and push up to n elements.
    Space Complexity: O(n) - recursion depth of both functions, up to n frames
                      each (not counting the stack itself).
*/
void insertSorted(stack<int>& st, int x) {
  // Base condition: empty stack - x is the only element
  if (st.empty()) {
    st.push(x);
    return;
  }

  // If x is already in the correct position (bigger than the top)
  if (x > st.top()) {
    st.push(x);
    return;
  }

  // Otherwise: remove the top, insert x into the rest, put the top back
  int top = st.top();
  st.pop();
  insertSorted(st, x);
  st.push(top);
}

void sortStack(stack<int>& st) {
  // Base condition: an empty stack is already sorted
  if (st.empty()) return;

  int top = st.top();  // remove the top and remember it in this call frame
  st.pop();
  sortStack(st);          // sort the remaining stack
  insertSorted(st, top);  // put the removed element in its sorted place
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
  vector<vector<int>> tests = {{11, 2, 32, 3, 41}, {3, 1, 2}, {5}};

  for (auto& values : tests) {
    stack<int> st = buildStack(values);

    cout << "Stack:  ";
    printStack(st);
    cout << "   (bottom -> top)" << endl;

    sortStack(st);

    cout << "Sorted: ";
    printStack(st);
    cout << endl << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: stack = 3, 1, 2 (bottom -> top)   (answer = 1, 2, 3)
    ==========================================================================

    Going down: sortStack pops and remembers each top
    --------------------------------------------------------------------------
      sortStack([3, 1, 2])   pops 2, remembers 2, stack = [3, 1]
        sortStack([3, 1])    pops 1, remembers 1, stack = [3]
          sortStack([3])     pops 3, remembers 3, stack = []
            sortStack([])    base case, returns

    Coming back up: each remembered element is inserted into the sorted stack
    --------------------------------------------------------------------------
    | frame      | stack before | insertSorted(x) | stack after |
    |------------|--------------|-----------------|-------------|
    | remembers 3| []           | x = 3, empty -> push        | [3]       |
    | remembers 1| [3]          | x = 1                       | [1, 3]    |
    | remembers 2| [1, 3]       | x = 2                       | [1, 2, 3] |

    insertSorted(x = 1) on [3]  - 1 > 3? no
    --------------------------------------------------------------------------
      pop 3                         stack = []
      insertSorted(1) on []         empty -> push 1, stack = [1]
      push 3 back                   stack = [1, 3]

    insertSorted(x = 2) on [1, 3]  - 2 > 3? no
    --------------------------------------------------------------------------
      pop 3                         stack = [1]
      insertSorted(2) on [1]        2 > 1 -> push 2, stack = [1, 2]
      push 3 back                   stack = [1, 2, 3]

    RETURN  ->  1, 2, 3 (bottom -> top), top = 3 is the largest

    ==========================================================================
    Edge cases
    ==========================================================================

      empty stack     : sortStack returns immediately
      single element  : popped, the empty rest is "sorted", insertSorted pushes
                        it back - unchanged
      already sorted  : every insertSorted sees x > top and pushes directly,
                        so only the pops of sortStack cost work
      duplicates      : x == top is not x > top, so x is inserted below the
                        equal element - still a valid sorted stack
*/
