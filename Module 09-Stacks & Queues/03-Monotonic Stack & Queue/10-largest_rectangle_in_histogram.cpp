#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 84) Given an array heights where heights[i] is the height of
// the i-th bar of a histogram (each bar has width 1), return the area of the
// largest rectangle that fits inside the histogram.
//
// Example:
// heights = {2, 1, 5, 6, 2, 3}  ->  10   (bars 5 and 6, width 2 x height 5)
// heights = {2, 4}              ->  4
// heights = {3, 3}              ->  6    (equal bars, width 2 x height 3)

/*
    Approach: Monotonic increasing stack, single pass

    - The best rectangle has some bar as its limiting (shortest) bar. For bar
      i of height h, the widest rectangle of height h stretches left and
      right until it meets a SHORTER bar. So the area for bar i is
      h * (rightBound - leftBound - 1), where leftBound / rightBound are the
      indices of the nearest shorter bars on each side. Take the max over all
      bars.
    - Finding both bounds with two separate passes (previous smaller, next
      smaller) works, but one stack pass is enough. Keep a stack of indices
      with heights increasing from bottom to top:
        - when a bar arrives that is not taller than the top, that arrival
          is the top's RIGHT bound (the first bar to its right that is
          shorter or equal)
        - the element just below the top on the stack is its LEFT bound
          (the nearest bar to its left that is shorter), because everything
          between them was popped for being taller
    - So when index i pops a bar, its width is i - (new top) - 1, or just i
      when the stack is empty (nothing shorter on the left).
    - Equal heights: popping on >= is fine. The earlier equal bar gets a
      slightly narrower rectangle, but the later equal bar sees the same
      left bound and stretches over the whole run, so the maximum is still
      found.
    - To flush the bars left on the stack at the end, treat index n as a
      bar of height 0 - it is shorter than everything and pops the rest.

    Algorithm Steps
    ----------------
    1. For i from 0 to n (height at i = 0 when i == n):
       a. While the stack is not empty and the top's height >= the current
          height:
          - pop the top as barIndex
          - leftBound = new top, or -1 if the stack is empty
          - width = i - leftBound - 1
          - update the best area with heights[barIndex] * width
       b. Push i.
    2. Return the best area.

    Time Complexity: O(n) - each index is pushed once and popped at most once
    Space Complexity: O(n) - the stack
*/
int largestRectangleArea(vector<int>& heights) {
  int n = heights.size();
  int bestArea = 0;
  stack<int> stk;  // indices; heights[stk] increase from bottom to top

  for (int i = 0; i <= n; ++i) {
    int currHeight = (i == n) ? 0 : heights[i];  // height 0 at i = n flushes the stack

    // i is the right bound of every taller-or-equal bar on the stack
    while (!stk.empty() && heights[stk.top()] >= currHeight) {
      int barHeight = heights[stk.top()];
      stk.pop();

      int leftBound = stk.empty() ? -1 : stk.top();
      int width = i - leftBound - 1;

      bestArea = max(bestArea, barHeight * width);
    }
    stk.push(i);
  }
  return bestArea;
}

int main() {
  vector<int> heights = {2, 1, 5, 6, 2, 3};
  cout << "heights = {2, 1, 5, 6, 2, 3}" << endl;
  cout << "Largest rectangle: " << largestRectangleArea(heights) << endl;

  heights = {2, 4};
  cout << "\nheights = {2, 4}" << endl;
  cout << "Largest rectangle: " << largestRectangleArea(heights) << endl;

  heights = {3, 3};
  cout << "\nheights = {3, 3}" << endl;
  cout << "Largest rectangle: " << largestRectangleArea(heights) << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: heights = {2, 1, 5, 6, 2, 3}   (n = 6, answer = 10)
    ==========================================================================

      index:   0  1  2  3  4  5
      height:  2  1  5  6  2  3

    Tracked state:
      stk - indices, written bottom -> top

    | i | currHeight | pops (top height >= currHeight)               | leftBound | width | area | stk after  |
    |---|------------|-----------------------------------------------|-----------|-------|------|------------|
    | 0 |     2      | empty                                         |     -     |   -   |  -   | [0]        |
    | 1 |     1      | pop 0 (h=2)                                   |    -1     |   1   |  2   | [1]        |
    | 2 |     5      | 1 >= 5 ? no                                   |     -     |   -   |  -   | [1,2]      |
    | 3 |     6      | 5 >= 6 ? no                                   |     -     |   -   |  -   | [1,2,3]    |
    | 4 |     2      | pop 3 (h=6)                                   |     2     |   1   |  6   |            |
    |   |            | pop 2 (h=5)                                   |     1     |   2   | 10   | [1,4]      |
    | 5 |     3      | 2 >= 3 ? no                                   |     -     |   -   |  -   | [1,4,5]    |
    | 6 |  0 (flush) | pop 5 (h=3)                                   |     4     |   1   |  3   |            |
    |   |            | pop 4 (h=2)                                   |     1     |   4   |  8   |            |
    |   |            | pop 1 (h=1)                                   |    -1     |   6   |  6   | [6]        |

    RETURN 10

    Reading the i = 4 row: bar 2 arrives and is shorter than 6 and 5. Popping
    6 gives width 1 (just itself, since the bar below it on the stack, index
    2, is shorter). Popping 5 gives width 2 - it spans indices 2 and 3,
    because index 1 (height 1) is its left bound and index 4 is its right
    bound. Area 5 * 2 = 10.

    Reading the flush: bar 1 (index 1) pops last with an empty stack, so
    leftBound = -1 and width = 6 - (-1) - 1 = 6 - it fits under the whole
    histogram: 1 * 6 = 6.

    ==========================================================================
    DRY RUN 2: heights = {3, 3}   (equal bars, answer = 6)
    ==========================================================================

    i = 0, h = 3   empty                              push        stk = [0]
    i = 1, h = 3   3 >= 3 -> pop 0                    leftBound = -1, width = 1,
                   area 3                             push        stk = [1]
    i = 2, flush   pop 1 (h=3)                        leftBound = -1, width = 2,
                   area 6                             stk = [2]

    RETURN 6

    The first bar was popped by its equal neighbour and got width 1, which
    undercounts. The second bar still sees leftBound = -1 (the first bar is
    gone from the stack), so it stretches over both and finds the true 6.

    Step count backing O(n):
      7 pushes (n + 1 including the flush bar) and 6 pops in dry run 1 -
      every index enters once and leaves at most once, so the inner while
      loop is O(n) in total, not O(n) per step.
*/
