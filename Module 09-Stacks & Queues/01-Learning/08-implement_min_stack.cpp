#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 155) Design a stack that supports push, pop, top, and
//    retrieving the minimum element, all in O(1) time:
//   - push(val) : push val onto the stack
//   - pop()     : remove the top element
//   - top()     : return the top element
//   - getMin()  : return the minimum element currently in the stack
//
// Example:
// MinStack st;
// st.push(-2); st.push(0); st.push(-3);
// st.getMin() -> -3
// st.pop();
// st.top()    -> 0
// st.getMin() -> -2

/*
    Approach: Two stacks - s1 holds every value, s2 holds the running minimums

    - The top is easy: s1 is an ordinary stack. The hard part is the minimum:
      after a pop, the min may need to go BACK to an older value, and scanning
      s1 for it would be O(n).
    - So keep a second stack s2 whose top is always the current minimum.
      s2 only records a value when it becomes the new minimum (or ties it):
        push(v): if s2 is empty or v <= s2.top(), push v onto s2 too.
      Values bigger than the min never go into s2 - while they are in s1,
      something smaller sits below them, so they can never be the min.
    - pop(): if the value leaving s1 equals s2.top(), it was the current
      minimum, so pop it from s2 as well; s2's new top is the min of what
      remains - the "older value" the min falls back to, in O(1).
    - Why `<=` (s2.top() >= v) and not `<`: duplicates of the minimum. Push
      3, 3: with `<` only one 3 goes into s2, the first pop of 3 removes it,
      and getMin would report something bigger while a 3 is still in s1.
      With `<=` each copy has its own entry in s2. (The dry run shows this.)
    - pop / top / getMin on an empty stack would call top() on an empty
      std::stack (undefined behaviour). pop is ignored and top / getMin
      return -1 when empty, like the other stacks in this folder. LeetCode
      never makes those calls, so its answers are unaffected.
    - Alternative (not applied here): one stack of pairs {value, minSoFar} -
      every push stores the min at that moment, so getMin is top().second.
      Simpler, but it always stores 2 ints per element, while s2 here only
      grows when a new minimum arrives.

    Algorithm Steps
    ----------------
    1. push(v): s1.push(v); if s2 is empty or s2.top() >= v, s2.push(v).
    2. pop():   if s1 is empty, return. If s1.top() == s2.top(), s2.pop().
                Then s1.pop().
    3. top():    return s1.top() (-1 if empty).
    4. getMin(): return s2.top() (-1 if empty).

    Time Complexity: O(1) for every operation - at most one push / pop / top
                      on each of the two stacks.
    Space Complexity: O(n) - s1 holds all n values; s2 holds at most n
                       (when values arrive in non-increasing order).
*/

class MinStack {
  stack<int> s1;  // every value, in push order
  stack<int> s2;  // running minimums: s2.top() is the current min

 public:
  MinStack() {}

  void push(int value) {
    s1.push(value);
    // a new minimum, or a tie with it: record it so getMin can fall back
    if (s2.empty() || s2.top() >= value) {
      s2.push(value);
    }
  }

  void pop() {
    if (s1.empty()) return;
    // the value leaving is the current min: the min falls back to the next one
    if (s1.top() == s2.top()) s2.pop();
    s1.pop();
  }

  int top() {
    if (s1.empty()) return -1;
    return s1.top();
  }

  int getMin() {
    if (s2.empty()) return -1;
    return s2.top();
  }
};

int main() {
  // LeetCode example
  MinStack st;
  st.push(-2);
  st.push(0);
  st.push(-3);
  cout << "getMin : " << st.getMin() << endl;  // -3
  st.pop();
  cout << "top    : " << st.top() << endl;     // 0
  cout << "getMin : " << st.getMin() << endl;  // -2

  // duplicates of the minimum (the dry run below)
  MinStack d;
  d.push(5);
  d.push(3);
  d.push(3);
  d.push(7);
  cout << "getMin after 5, 3, 3, 7 : " << d.getMin() << endl;  // 3
  d.pop();                                                      // removes 7
  cout << "getMin after pop        : " << d.getMin() << endl;  // 3
  d.pop();                                                      // removes a 3
  cout << "getMin after pop        : " << d.getMin() << endl;  // 3
  d.pop();                                                      // removes a 3
  cout << "getMin after pop        : " << d.getMin() << endl;  // 5
  cout << "top                     : " << d.top() << endl;     // 5
  return 0;
}

/*
    ==========================================================================
    DRY RUN: push 5, push 3, push 3, push 7, then pop / getMin until one left
    ==========================================================================

    Tracked state (stacks written bottom -> top, so the LAST item is the top):
      s1 - all values
      s2 - running minimums; its top is getMin()

    Initial state: s1 = [], s2 = []

    --------------------------------------------------------------------------
    push(5)   s1 = [5]           s2 empty          -> s2 = [5]
    push(3)   s1 = [5, 3]        5 >= 3 yes        -> s2 = [5, 3]
    push(3)   s1 = [5, 3, 3]     3 >= 3 yes (tie)  -> s2 = [5, 3, 3]
    push(7)   s1 = [5, 3, 3, 7]  3 >= 7 no         -> s2 = [5, 3, 3]
    getMin()  s2.top() = 3

    pop()     s1.top() 7 == s2.top() 3? no   -> only s1 pops
              s1 = [5, 3, 3]                       s2 = [5, 3, 3]
    getMin()  3

    pop()     s1.top() 3 == s2.top() 3? YES  -> both pop
              s1 = [5, 3]                          s2 = [5, 3]
    getMin()  3        <- correct only because the tie was recorded twice

    pop()     s1.top() 3 == s2.top() 3? YES  -> both pop
              s1 = [5]                             s2 = [5]
    getMin()  5        <- the min falls back to the older value, in O(1)
    top()     5
    --------------------------------------------------------------------------

    Summary table
    | op       | s1 (bottom -> top) | s2 (bottom -> top) | returns | note      |
    |----------|--------------------|--------------------|---------|-----------|
    | push 5   | [5]                | [5]                |    -    | first     |
    | push 3   | [5, 3]             | [5, 3]             |    -    | new min   |
    | push 3   | [5, 3, 3]          | [5, 3, 3]          |    -    | tie kept  |
    | push 7   | [5, 3, 3, 7]       | [5, 3, 3]          |    -    | not a min |
    | getMin   | [5, 3, 3, 7]       | [5, 3, 3]          |    3    |           |
    | pop      | [5, 3, 3]          | [5, 3, 3]          |    -    | 7 != 3    |
    | getMin   | [5, 3, 3]          | [5, 3, 3]          |    3    |           |
    | pop      | [5, 3]             | [5, 3]             |    -    | 3 == 3    |
    | getMin   | [5, 3]             | [5, 3]             |    3    |           |
    | pop      | [5]                | [5]                |    -    | 3 == 3    |
    | getMin   | [5]                | [5]                |    5    | fell back |
    | top      | [5]                | [5]                |    5    |           |

    With `>` instead of `>=` in push, the second 3 would not enter s2
    (s2 = [5, 3]); the first pop of a 3 would then empty it down to [5], and
    getMin would answer 5 while a 3 is still in s1 - wrong. The tie rule is
    what makes duplicates of the minimum safe.
*/
