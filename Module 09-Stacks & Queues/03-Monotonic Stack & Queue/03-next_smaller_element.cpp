#include <bits/stdc++.h>

#include <iostream>
using namespace std;

// Q: Given an array arr, find the Next Smaller Element for every element.
//    The next smaller element of x is the first element to the RIGHT of x
//    that is strictly smaller than x. If none exists, answer is -1.
//
// Example:
// arr = {4, 8, 5, 2, 25}
// Output: {2, 5, 2, -1, -1}
//   4  -> next smaller to its right is 2     -> 2
//   8  -> next smaller to its right is 5     -> 5
//   5  -> next smaller to its right is 2     -> 2
//   2  -> nothing smaller to its right       -> -1
//   25 -> last element                       -> -1

/*
    Approach: Monotonic Stack (right to left)

    - Same idea as Next Greater Element with the comparison flipped:
      walk from the right and keep a stack of candidates for "the first
      smaller element to the right".
    - Before using the stack for arr[i], pop everything >= arr[i]: those
      are not strictly smaller than arr[i], and arr[i] sits in front of
      them, so for any index further left they could never be the FIRST
      smaller element - arr[i] (or something even smaller) is reached
      first. (>= rather than > is what keeps the answer strictly smaller
      when duplicates exist.)
    - After popping, the top of the stack (if any) is the nearest element
      to the right that is smaller than arr[i] -> that is the answer.
      Then push arr[i] for the elements to its left.
    - The stack stays strictly INCREASING from bottom to top (a monotonic
      stack), and every element is pushed once and popped at most once,
      so the whole pass is linear.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack and res of size n
    2. For i from n-1 down to 0:
         a. Pop while stack top >= arr[i]
         b. res[i] = stack top, or -1 if the stack is empty
         c. Push arr[i]
    3. Return res

    Time Complexity: O(n) - each element is pushed once and popped at most
                     once
    Space Complexity: O(n) - the stack can hold up to n elements (when the
                      array is strictly decreasing, nothing is ever popped)
*/
vector<int> nextSmallerEle(vector<int>& arr) {
  int n = arr.size();
  vector<int> res(n);
  stack<int> stk;

  for (int i = n - 1; i >= 0; --i) {
    while (!stk.empty() && stk.top() >= arr[i]) stk.pop();   // not smaller -> useless
    res[i] = stk.empty() ? -1 : stk.top();                   // nearest smaller on the right
    stk.push(arr[i]);
  }

  return res;
}

int main() {
  vector<int> arr = {4, 8, 5, 2, 25};
  cout << "arr = {4, 8, 5, 2, 25}" << endl;
  cout << "Next smaller elements: ";
  for (int x : nextSmallerEle(arr)) cout << x << " ";
  cout << endl;

  arr = {1, 3, 0, 0, 1, 2, 4};
  cout << "\narr = {1, 3, 0, 0, 1, 2, 4}" << endl;
  cout << "Next smaller elements: ";
  for (int x : nextSmallerEle(arr)) cout << x << " ";
  cout << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: arr = {4, 8, 5, 2, 25}   (answer = {2, 5, 2, -1, -1})
    ======================================================================

    Tracked state:
      i    - index, walking from the right
      stk  - monotonic stack of candidates; written bottom -> top
      res  - next smaller element for each index

    Initial state: stk = [], res = {_, _, _, _, _}

    ----------------------------------------------------------------------
    i = 4, arr[4] = 25
      pop          stack empty
      answer       res[4] = -1
      push         stk = [25]

    i = 3, arr[3] = 2
      pop          top 25 >= 2 -> pop      stk = []
      answer       stack empty -> res[3] = -1
      push         stk = [2]
      note         25 can never be the next smaller for anything to the
                   left: 2 is closer and smaller.

    i = 2, arr[2] = 5
      pop          top 2 >= 5 ? no
      answer       res[2] = 2
      push         stk = [2, 5]

    i = 1, arr[1] = 8
      pop          top 5 >= 8 ? no
      answer       res[1] = 5
      push         stk = [2, 5, 8]

    i = 0, arr[0] = 4
      pop          top 8 >= 4 -> pop; top 5 >= 4 -> pop; top 2 >= 4 ? no
                   stk = [2]
      answer       res[0] = 2
      push         stk = [2, 4]

    ----------------------------------------------------------------------
    RETURN res = {2, 5, 2, -1, -1}

    ======================================================================
    Summary table
    ======================================================================

    | i | arr[i] | stack before | popped | res[i] | stack after |
    |---|--------|--------------|--------|--------|-------------|
    | 4 |   25   |      []      |   -    |   -1   |    [25]     |
    | 3 |    2   |     [25]     |   25   |   -1   |    [2]      |
    | 2 |    5   |     [2]      |   -    |    2   |   [2, 5]    |
    | 1 |    8   |    [2, 5]    |   -    |    5   |  [2, 5, 8]  |
    | 0 |    4   |  [2, 5, 8]   |  8, 5  |    2   |   [2, 4]    |

    The second main() case, arr = {1, 3, 0, 0, 1, 2, 4}, has duplicates:
      i = 6 (4): stack empty             -> -1,  stk = [4]
      i = 5 (2): pop 4                   -> -1,  stk = [2]
      i = 4 (1): pop 2                   -> -1,  stk = [1]
      i = 3 (0): pop 1                   -> -1,  stk = [0]
      i = 2 (0): pop 0 (0 >= 0, equal is not smaller) -> -1, stk = [0]
      i = 1 (3): top 0 < 3               -> 0,   stk = [0, 3]
      i = 0 (1): pop 3, top 0 < 1        -> 0,   stk = [0, 1]
      Output {0, 0, -1, -1, -1, -1, -1}. The equal 0 at index 3 is NOT
      the answer for index 2 - that is why the pop uses >=.

    Step count backing O(n):
      each of the n elements is pushed exactly once and popped at most
      once, so the total number of pops across the whole run is at most n
      - even though a single iteration (like i = 0 above) can pop several.
*/
