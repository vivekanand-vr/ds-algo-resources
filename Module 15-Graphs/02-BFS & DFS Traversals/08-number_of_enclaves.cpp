#include <bits/stdc++.h>
using namespace std;

// Q: Given an n x m binary grid where 0 is sea and 1 is land, a move goes
//    from a land cell to a land cell next to it (up, down, left, right), or
//    off the grid from a land cell on the border. Return the number of land
//    cells from which it is impossible to walk off the grid in any number of
//    moves.
//
// Example:
// [[0, 0, 0, 0],
//  [1, 0, 1, 0],    ->  3   ((1,2), (2,1), (2,2) are enclosed by sea;
//  [0, 1, 1, 0],             (1,0) is on the border and can walk off)
//  [0, 0, 0, 0]]
//
// [[0, 1, 1, 0],
//  [0, 0, 1, 0],    ->  0   (every land cell connects to (0,1) or (0,2) on
//  [0, 0, 1, 0],             the top border)
//  [0, 0, 0, 0]]

/*
    Approach: DFS from the border to sink every land cell that can escape

    - This is Surrounded Regions with a count at the end. A land cell can walk
      off the grid exactly when it is connected (through land) to a land cell
      on the border.
    - So start a DFS from every 1 on the border and turn every land cell it
      reaches into -1 ("can escape"). Afterwards, every cell that is still 1
      is land the border could not reach: an enclave. Count them.
    - Marking -1 on the grid itself replaces a visited array: the DFS stops at
      anything that is not 1, which covers sea, cells already marked, and the
      grid edge.
    - The grid passed in is changed. If the caller needs it untouched, work on
      a copy (or flip the -1s back to 1 while counting).
    - Alternative (not applied here): the same marking with a multi-source BFS
      seeded with all the border 1s, which avoids deep recursion.

    Algorithm Steps
    ----------------
    1. For every row row: if grid[row][0] or grid[row][numCols - 1] is 1, dfs from it.
    2. For every column col: if grid[0][col] or grid[numRows - 1][col] is 1, dfs from it.
    3. dfs(row, col): if (row, col) is off the grid or grid[row][col] != 1, return.
       Otherwise set grid[row][col] = -1 and dfs into all four neighbours.
    4. Count the cells that are still 1 and return the count.

    Time Complexity: O(numRows * numCols) - each cell is marked at most once by the DFS,
                     and the count visits every cell once
    Space Complexity: O(numRows * numCols) - the recursion stack in the worst case (a grid
                      of all land); no other storage
*/
void dfs(int row, int col, vector<vector<int>>& grid) {
  // stops at the edge, at sea (0), and at land already marked (-1)
  if (row < 0 || row >= grid.size() || col < 0 || col >= grid[0].size() ||
      grid[row][col] != 1) {
    return;
  }
  grid[row][col] = -1;  // connected to the border: can walk off
  dfs(row, col + 1, grid);
  dfs(row, col - 1, grid);
  dfs(row + 1, col, grid);
  dfs(row - 1, col, grid);
}

int numEnclaves(vector<vector<int>>& grid) {
  int numRows = grid.size();
  int numCols = grid[0].size();

  // first and last column of every row
  for (int row = 0; row < numRows; ++row) {
    if (grid[row][0] == 1) dfs(row, 0, grid);
    if (grid[row][numCols - 1] == 1) dfs(row, numCols - 1, grid);
  }

  // first and last row of every column
  for (int col = 0; col < numCols; ++col) {
    if (grid[0][col] == 1) dfs(0, col, grid);
    if (grid[numRows - 1][col] == 1) dfs(numRows - 1, col, grid);
  }

  int count = 0;
  for (int row = 0; row < numRows; ++row) {
    for (int col = 0; col < numCols; ++col) {
      if (grid[row][col] == 1) count++;  // still 1: the border DFS never reached it
    }
  }

  return count;
}

int main() {
  vector<vector<int>> grid = {{0, 0, 0, 0}, {1, 0, 1, 0}, {0, 1, 1, 0}, {0, 0, 0, 0}};
  cout << "grid = [[0,0,0,0],[1,0,1,0],[0,1,1,0],[0,0,0,0]]" << endl;
  cout << "enclaves: " << numEnclaves(grid) << endl;  // 3

  grid = {{0, 1, 1, 0}, {0, 0, 1, 0}, {0, 0, 1, 0}, {0, 0, 0, 0}};
  cout << "\ngrid = [[0,1,1,0],[0,0,1,0],[0,0,1,0],[0,0,0,0]]" << endl;
  cout << "enclaves: " << numEnclaves(grid) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[0,0,0,0],[1,0,1,0],[0,1,1,0],[0,0,0,0]]   (answer = 3)
    ==========================================================================

               col 0  col 1  col 2  col 3
      row 0      0      0      0      0
      row 1      1      0      1      0
      row 2      0      1      1      0
      row 3      0      0      0      0

    Tracked state:
      grid     - the grid, edited in place (-1 = land that can walk off)
      dfs   - calls go right, left, down, up (indent = recursion depth)
      count - land cells still 1 at the end

    --------------------------------------------------------------------------
    Step 1: first and last column of each row
      row = 0   grid[0][0] = 0, grid[0][3] = 0   -> nothing
      row = 1   grid[1][0] = 1                -> dfs(1, 0)
        dfs(1,0)   1 -> mark -1
          dfs(1,1)   0          -> return
          dfs(1,-1)  off grid   -> return
          dfs(2,0)   0          -> return
          dfs(0,0)   0          -> return
              grid[1][3] = 0                -> nothing
      row = 2   grid[2][0] = 0, grid[2][3] = 0   -> nothing
      row = 3   grid[3][0] = 0, grid[3][3] = 0   -> nothing
    --------------------------------------------------------------------------
    Step 2: first and last row of each column
      col = 0..3   rows 0 and 3 are all sea -> nothing

      grid now:    0  0  0  0
                  -1  0  1  0
                   0  1  1  0
                   0  0  0  0
    --------------------------------------------------------------------------
    Step 4: count the cells still equal to 1
      (1,2) -> count = 1
      (2,1) -> count = 2
      (2,2) -> count = 3
    --------------------------------------------------------------------------
    RETURN 3

    Summary table
    | land cell | on the border? | reached by border DFS? | enclave? |
    |-----------|----------------|------------------------|----------|
    | (1,0)     | yes            | yes (start)            | no       |
    | (1,2)     | no             | no                     | yes      |
    | (2,1)     | no             | no                     | yes      |
    | (2,2)     | no             | no                     | yes      |

    (1,0) is separated from the other land cells by the sea at (1,1) and
    (2,0), so its DFS stops after one cell. The three inner cells form a
    region with no border cell, so no DFS ever starts in it or walks into it.

    In the second main() case, dfs(0, 1) walks (0,1) -> (0,2) -> (1,2) ->
    (2,2), marking every land cell, so the count is 0.
*/
