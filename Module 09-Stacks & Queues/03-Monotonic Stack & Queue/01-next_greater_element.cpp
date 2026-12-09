#include <bits/stdc++.h>

#include <iostream>
using namespace std;

// Q: Given two arrays arr1 and arr2, where arr1 is a subset of arr2 and all
//    elements are distinct, find the Next Greater Element in arr2 for every
//    element of arr1.
//    The Next Greater Element of x is the first element to the RIGHT of x in
//    arr2 that is strictly greater than x. If none exists, answer is -1.
//
// Example:
// arr1 = {4, 1, 2}
// arr2 = {1, 3, 4, 2}
// Output: {-1, 3, -1}
//   4 -> nothing greater to its right in arr2          -> -1
//   1 -> next element to its right is 3                -> 3
//   2 -> it is the last element of arr2                -> -1

/*
    Approach: Monotonic Stack (right to left) + HashMap

    - Compute the next greater element for EVERY value of arr2 with one
      right-to-left pass and a stack, and record it in a map:
      value -> its next greater element.
    - Walking from the right, the stack holds the candidates that could
      still be the "next greater" for elements further left. Before using
      the stack for arr2[i], pop everything <= arr2[i]: those are smaller
      and sit behind arr2[i], so they can never be the first greater
      element for any index to the left - arr2[i] blocks them.
    - After popping, the top of the stack (if any) is the nearest element
      to the right that is greater than arr2[i] -> store it in the map
      (or -1 if the stack is empty). Then push arr2[i].
    - The stack stays strictly DECREASING from bottom to top (a
      "monotonic" stack), and every element is pushed and popped at most
      once -> O(n2) for the whole pass.
    - Since all values are distinct, the map answers each arr1 query in
      O(1) - no need to re-scan arr2 to find where the value sits.

    Algorithm Steps
    ----------------
    1. Create an empty stack and an empty map nextGreater
    2. For i from n2-1 down to 0:
         a. Pop while stack top <= arr2[i]
         b. nextGreater[arr2[i]] = stack top, or -1 if the stack is empty
         c. Push arr2[i]
    3. For each x in arr1, append nextGreater[x] to the result
    4. Return the result

    Time Complexity: O(n1 + n2) - one stack pass over arr2 plus one
                     O(1) map lookup per arr1 element
    Space Complexity: O(n2) - the stack and the map each hold up to n2
                      entries

    Note: the straightforward version stores the answer per INDEX of arr2
    and then scans arr2 for every arr1 element to find its position,
    which is O(n1 * n2). The map removes that second scan entirely.
*/
vector<int> nextGreaterElement(vector<int>& arr1, vector<int>& arr2) {
  int n2 = arr2.size();
  unordered_map<int, int> nextGreater;   // value in arr2 -> its next greater
  stack<int> stk;

  // Monotonic stack, right to left
  for (int i = n2 - 1; i >= 0; --i) {
    while (!stk.empty() && stk.top() <= arr2[i]) stk.pop();   // blocked by arr2[i]
    nextGreater[arr2[i]] = stk.empty() ? -1 : stk.top();
    stk.push(arr2[i]);
  }

  // Answer each query straight from the map
  vector<int> res;
  res.reserve(arr1.size());
  for (int x : arr1) res.push_back(nextGreater[x]);

  return res;
}

int main() {
  vector<int> arr1 = {4, 1, 2};
  vector<int> arr2 = {1, 3, 4, 2};
  cout << "arr1 = {4, 1, 2}, arr2 = {1, 3, 4, 2}" << endl;
  cout << "Next greater elements: ";
  for (int x : nextGreaterElement(arr1, arr2)) cout << x << " ";
  cout << endl;

  arr1 = {2, 4};
  arr2 = {1, 2, 3, 4};
  cout << "\narr1 = {2, 4}, arr2 = {1, 2, 3, 4}" << endl;
  cout << "Next greater elements: ";
  for (int x : nextGreaterElement(arr1, arr2)) cout << x << " ";
  cout << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: arr1 = {4, 1, 2}, arr2 = {1, 3, 4, 2}   (answer = {-1, 3, -1})
    ======================================================================

    Tracked state:
      i           - index into arr2, walking from the right
      stk         - monotonic stack of candidates; written bottom -> top
      nextGreater - map from a value of arr2 to its next greater element

    Initial state: stk = [], nextGreater = {}

    ----------------------------------------------------------------------
    PHASE 1: right to left over arr2
    ----------------------------------------------------------------------

    i = 3, arr2[3] = 2
      pop          stack empty -> nothing to pop
      record       stack empty -> nextGreater[2] = -1
      push         stk = [2]

    i = 2, arr2[2] = 4
      pop          top 2 <= 4 -> pop      stk = []
      record       stack empty -> nextGreater[4] = -1
      push         stk = [4]
      note         2 was popped because 4 sits in front of it: for any
                   element to the left, 4 is reached before 2 and is
                   larger, so 2 can never be a first-greater again.

    i = 1, arr2[1] = 3
      pop          top 4 <= 3 ? no -> nothing popped
      record       nextGreater[3] = 4
      push         stk = [4, 3]

    i = 0, arr2[0] = 1
      pop          top 3 <= 1 ? no -> nothing popped
      record       nextGreater[1] = 3
      push         stk = [4, 3, 1]

    nextGreater after phase 1 = {1 -> 3, 2 -> -1, 3 -> 4, 4 -> -1}

    ----------------------------------------------------------------------
    PHASE 2: answer arr1 from the map
    ----------------------------------------------------------------------

    arr1[0] = 4 -> nextGreater[4] = -1
    arr1[1] = 1 -> nextGreater[1] =  3
    arr1[2] = 2 -> nextGreater[2] = -1

    ----------------------------------------------------------------------
    RETURN {-1, 3, -1}

    ======================================================================
    Summary table (phase 1)
    ======================================================================

    | i | arr2[i] | stack before | popped | nextGreater[arr2[i]] | stack after |
    |---|---------|--------------|--------|----------------------|-------------|
    | 3 |    2    |      []      |   -    |          -1          |    [2]      |
    | 2 |    4    |     [2]      |   2    |          -1          |    [4]      |
    | 1 |    3    |     [4]      |   -    |           4          |   [4, 3]    |
    | 0 |    1    |    [4, 3]    |   -    |           3          |  [4, 3, 1]  |

    The second main() case, arr1 = {2, 4}, arr2 = {1, 2, 3, 4}, is the
    "every element has a greater neighbour on the right" shape:
      i = 3 (4): stack empty              -> map[4] = -1, stk = [4]
      i = 2 (3): 4 > 3, no pop            -> map[3] = 4,  stk = [4, 3]
      i = 1 (2): 3 > 2, no pop            -> map[2] = 3,  stk = [4, 3, 2]
      i = 0 (1): 2 > 1, no pop            -> map[1] = 2,  stk = [4, 3, 2, 1]
      arr1 lookups: 2 -> 3, 4 -> -1. Output {3, -1}.

    Step count backing O(n1 + n2):
      every element of arr2 is pushed exactly once and popped at most
      once, so the while loop does at most n2 pops in TOTAL across all
      iterations - not n2 per iteration. Each arr1 query is one map
      lookup, so phase 2 costs n1 lookups.
*/
