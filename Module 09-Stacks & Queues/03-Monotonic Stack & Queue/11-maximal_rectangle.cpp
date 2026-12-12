#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 85) Given a rows x cols binary matrix filled with '0' and '1',
// find the largest rectangle containing only '1's and return its area.
//
// Example:
// matrix = {{1, 0, 1, 0, 0},
//           {1, 0, 1, 1, 1},
//           {1, 1, 1, 1, 1},
//           {1, 0, 0, 1, 0}}  ->  6
//   the rectangle of 1s covers rows 1-2, columns 2-4 (2 x 3)
// matrix = {{0}}  ->  0
// matrix = {{1}}  ->  1

/*
    Approach: Row-by-row histogram + largest rectangle in a histogram

    - Treat every row as the ground of a histogram: the height of column j
      is the number of consecutive '1's going UP from this row, ending at
      this row. Any rectangle of 1s has a bottom row, and at that row it is
      exactly a rectangle inside the histogram, so the answer is the best
      "largest rectangle in a histogram" over all rows.
    - The heights are built incrementally from the row above:
        - cell is '1': height[j] += 1
        - cell is '0': height[j] = 0   (the stack of 1s is broken)
      so each row costs O(cols) to update.
    - For each row, run the monotonic-stack solution of the previous problem
      (10-largest_rectangle_in_histogram) on the current heights and keep the
      maximum.

    Algorithm Steps
    ----------------
    1. Keep an array heights of size cols, all 0.
    2. For each row:
       a. Update heights: +1 where the cell is '1', reset to 0 where it is '0'.
       b. Compute the largest rectangle in this histogram and update the
          best area.
    3. Return the best area.

    Largest rectangle in a histogram (single stack pass):
       - Stack of indices with increasing heights. When a bar is not taller
         than the top, pop the top: its right bound is the current index,
         its left bound is the new top (or -1 if empty), so
         width = i - leftBound - 1.
       - A sentinel height of 0 at index cols flushes the stack.

    Time Complexity: O(rows * cols) - O(cols) to update the heights and
                     O(cols) for the stack pass, per row
    Space Complexity: O(cols) - the heights array and the stack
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

int maximalRectangle(vector<vector<char>>& matrix) {
  if (matrix.empty() || matrix[0].empty()) return 0;

  int rows = matrix.size();
  int cols = matrix[0].size();
  int bestArea = 0;
  vector<int> heights(cols, 0);  // consecutive 1s going up, ending at the current row

  for (int row = 0; row < rows; ++row) {
    for (int col = 0; col < cols; ++col) {
      heights[col] = (matrix[row][col] == '1') ? heights[col] + 1 : 0;
    }
    bestArea = max(bestArea, largestRectangleArea(heights));
  }
  return bestArea;
}

int main() {
  vector<vector<char>> matrix = {{'1', '0', '1', '0', '0'},
                                 {'1', '0', '1', '1', '1'},
                                 {'1', '1', '1', '1', '1'},
                                 {'1', '0', '0', '1', '0'}};
  cout << "matrix = {{1,0,1,0,0}, {1,0,1,1,1}, {1,1,1,1,1}, {1,0,0,1,0}}" << endl;
  cout << "Largest rectangle of 1s: " << maximalRectangle(matrix) << endl;

  matrix = {{'0'}};
  cout << "\nmatrix = {{0}}" << endl;
  cout << "Largest rectangle of 1s: " << maximalRectangle(matrix) << endl;

  matrix = {{'1'}};
  cout << "\nmatrix = {{1}}" << endl;
  cout << "Largest rectangle of 1s: " << maximalRectangle(matrix) << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: the 4 x 5 matrix above   (answer = 6)
    ==========================================================================

      row 0:  1 0 1 0 0
      row 1:  1 0 1 1 1
      row 2:  1 1 1 1 1
      row 3:  1 0 0 1 0

    Tracked state:
      heights - per column, count of consecutive 1s ending at the current row

    | row | heights after update | largest rectangle in this histogram | best so far |
    |-----|----------------------|--------------------------------------|-------------|
    |  0  | {1, 0, 1, 0, 0}      | 1 (a single bar of height 1)         |      1      |
    |  1  | {2, 0, 2, 1, 1}      | 3 (columns 2-4 at height 1)          |      3      |
    |  2  | {3, 1, 3, 2, 2}      | 6 (columns 2-4 at height 2)          |      6      |
    |  3  | {4, 0, 0, 3, 0}      | 4 (column 0 at height 4)             |      6      |

    RETURN 6

    Row 3 shows the reset: columns 1, 2 and 4 hold a '0' on this row, so
    their heights drop to 0 no matter how many 1s were above them. A '0'
    cuts the column - a rectangle cannot reach past it.

    Stack pass on row 2, heights = {3, 1, 3, 2, 2}:

    | i | currHeight | pops (top height >= currHeight)  | leftBound | width | area | stk after |
    |---|------------|-----------------------------------|-----------|-------|------|-----------|
    | 0 |     3      | empty                             |     -     |   -   |  -   | [0]       |
    | 1 |     1      | pop 0 (h=3)                       |    -1     |   1   |  3   | [1]       |
    | 2 |     3      | 1 >= 3 ? no                       |     -     |   -   |  -   | [1,2]     |
    | 3 |     2      | pop 2 (h=3)                       |     1     |   1   |  3   | [1,3]     |
    | 4 |     2      | pop 3 (h=2)                       |     1     |   2   |  4   | [1,4]     |
    | 5 |  0 (flush) | pop 4 (h=2)                       |     1     |   3   |  6   |           |
    |   |            | pop 1 (h=1)                       |    -1     |   5   |  5   | [5]       |

    The 6 comes from index 4 popping at the flush: its left bound is index 1
    (height 1 < 2), so it spans columns 2, 3 and 4 - width 3 at height 2.
    In the grid that is rows 1-2 by columns 2-4, a 2 x 3 block of 1s.

    ==========================================================================
    DRY RUN 2: matrix = {{0}}   (answer = 0)
    ==========================================================================

    row 0: cell '0' -> heights = {0}
    stack pass: i = 0, h = 0 -> push; i = 1, flush -> pop 0 (h=0),
    area 0 * 1 = 0

    RETURN 0

    Why O(rows * cols) and not O(rows * cols^2):
      the heights update touches each cell once, and each stack pass pushes
      and pops each column at most once, so the work per row is O(cols).
*/
