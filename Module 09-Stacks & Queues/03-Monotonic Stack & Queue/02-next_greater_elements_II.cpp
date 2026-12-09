#include <bits/stdc++.h>

#include <iostream>
using namespace std;

// Q: Given a CIRCULAR array nums, find the Next Greater Element for every
//    element. The next greater element of x is the first element greater
//    than x found by moving right and wrapping around to the start of the
//    array if needed. If none exists, answer is -1. Elements may repeat.
//
// Example:
// nums = {1, 2, 1}
// Output: {2, -1, 2}
//   1 (index 0) -> next element to the right is 2                  -> 2
//   2 (index 1) -> nothing greater anywhere, even after wrapping   -> -1
//   1 (index 2) -> wraps around to index 0 (1), then index 1 (2)   -> 2

/*
    Approach: Monotonic Stack over a virtual doubled array

    - Circular search means an element may need to look at elements that
      sit BEFORE it. Conceptually, lay the array out twice
      (nums + nums) and run the normal "next greater" scan on that - any
      element's circular successors all appear within the next n slots of
      the doubled array.
    - We do not build the doubled array: index i in [0, 2n) is read as
      nums[i % n].
    - Walk i from 2n-1 down to 0 with a monotonic stack. Before using the
      stack for nums[i % n], pop everything <= it: those are not strictly
      greater, and the current element blocks them for anything further
      left. (<= is what makes duplicates work - an equal value is not a
      "greater" element.)
    - Only indices i < n are real positions, so only they record an
      answer. The pass over i in [n, 2n) is just warm-up: it fills the
      stack with the right candidates (the wrap-around elements) before
      the real positions are processed.
    - Every push is popped at most once, so 2n pushes mean O(n) total work.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack and res = size n
    2. For i from 2n-1 down to 0:
         a. Pop while stack top <= nums[i % n]
         b. If i < n, res[i] = stack top (or -1 if the stack is empty)
         c. Push nums[i % n]
    3. Return res

    Time Complexity: O(n) - 2n iterations, each element pushed and popped
                     at most once
    Space Complexity: O(n) - the stack holds at most n distinct candidates
                      (plus the O(n) output)
*/
vector<int> nextGreaterElements(vector<int>& nums) {
  int n = nums.size();
  vector<int> res(n);
  stack<int> stk;

  for (int i = 2 * n - 1; i >= 0; --i) {
    while (!stk.empty() && stk.top() <= nums[i % n]) stk.pop();   // blocked by nums[i % n]
    if (i < n) {
      res[i] = stk.empty() ? -1 : stk.top();   // only real positions record an answer
    }
    stk.push(nums[i % n]);
  }

  return res;
}

int main() {
  vector<int> nums = {1, 2, 1};
  cout << "nums = {1, 2, 1}" << endl;
  cout << "Next greater elements: ";
  for (int x : nextGreaterElements(nums)) cout << x << " ";
  cout << endl;

  nums = {1, 2, 3, 4, 3};
  cout << "\nnums = {1, 2, 3, 4, 3}" << endl;
  cout << "Next greater elements: ";
  for (int x : nextGreaterElements(nums)) cout << x << " ";
  cout << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: nums = {1, 2, 1}   (answer = {2, -1, 2})
    ======================================================================

    Doubled view (index i -> nums[i % 3]):
      i:      0  1  2 | 3  4  5
      value:  1  2  1 | 1  2  1
                real  | warm-up copy

    Tracked state:
      i    - index in the virtual doubled array, from 5 down to 0
      stk  - monotonic stack of candidates; written bottom -> top
      res  - answer per real position (only written when i < 3)

    Initial state: stk = [], res = {_, _, _}

    ----------------------------------------------------------------------
    i = 5, value = nums[2] = 1   (warm-up, i >= n)
      pop          stack empty
      record       skipped (i >= n)
      push         stk = [1]

    i = 4, value = nums[1] = 2   (warm-up)
      pop          top 1 <= 2 -> pop      stk = []
      record       skipped
      push         stk = [2]

    i = 3, value = nums[0] = 1   (warm-up)
      pop          top 2 <= 1 ? no
      record       skipped
      push         stk = [2, 1]
      note         the stack now holds exactly the wrap-around candidates
                   a real index will need to see.

    i = 2, value = nums[2] = 1   (real)
      pop          top 1 <= 1 -> pop (equal is not greater)   stk = [2]
      record       res[2] = 2
      push         stk = [2, 1]

    i = 1, value = nums[1] = 2   (real)
      pop          top 1 <= 2 -> pop; top 2 <= 2 -> pop       stk = []
      record       stack empty -> res[1] = -1
      push         stk = [2]

    i = 0, value = nums[0] = 1   (real)
      pop          top 2 <= 1 ? no
      record       res[0] = 2
      push         stk = [2, 1]

    ----------------------------------------------------------------------
    RETURN res = {2, -1, 2}

    ======================================================================
    Summary table
    ======================================================================

    | i | value | real? | stack before | popped  | res[i] | stack after |
    |---|-------|-------|--------------|---------|--------|-------------|
    | 5 |   1   |  no   |      []      |    -    |   -    |    [1]      |
    | 4 |   2   |  no   |     [1]      |    1    |   -    |    [2]      |
    | 3 |   1   |  no   |     [2]      |    -    |   -    |   [2, 1]    |
    | 2 |   1   |  yes  |    [2, 1]    |    1    |   2    |   [2, 1]    |
    | 1 |   2   |  yes  |    [2, 1]    |  1, 2   |  -1    |    [2]      |
    | 0 |   1   |  yes  |     [2]      |    -    |   2    |   [2, 1]    |

    The second main() case, nums = {1, 2, 3, 4, 3}, shows the wrap-around
    doing real work for the last element:
      i = 9..5 (warm-up) leaves stk = [4, 3, 2, 1]
      i = 4 (3): pops 1, 2, 3 (3 <= 3), top 4  -> res[4] = 4  (wrapped!)
      i = 3 (4): pops 3, 4, stack empty        -> res[3] = -1
      i = 2 (3): top 4                         -> res[2] = 4
      i = 1 (2): top 3                         -> res[1] = 3
      i = 0 (1): top 2                         -> res[0] = 2
      Output {2, 3, 4, -1, 4}. Index 4's answer 4 sits at index 3, which
      is to its LEFT - only reachable by wrapping around.

    Step count backing O(n):
      the loop runs 2n times, each iteration pushes once, and each element
      is popped at most once, so total pops <= 2n. The doubling is a
      constant factor, not a change of complexity.
*/
