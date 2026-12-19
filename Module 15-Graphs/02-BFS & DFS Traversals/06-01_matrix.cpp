#include <bits/stdc++.h>
using namespace std;

// Q: Given an n x m binary matrix, return a matrix of the same size where
//    each cell holds the distance to the nearest 0. The distance between two
//    adjacent cells (sharing an edge: up, down, left, right) is 1. There is
//    at least one 0 in the matrix.
//
// Example:
// matrix = [[0, 0, 0],       [[0, 0, 0],
//           [0, 1, 0],  ->    [0, 1, 0],
//           [0, 0, 0]]        [0, 0, 0]]
//
// matrix = [[0, 0, 0],       [[0, 0, 0],
//           [0, 1, 0],  ->    [0, 1, 0],
//           [1, 1, 1]]        [1, 2, 1]]

/*
    Approach: Multi-source BFS starting from every 0 at once

    - The naive attempt runs a BFS from every 1 to find its nearest 0. Each BFS
      can touch the whole grid, so that is O((numRows * numCols)^2).
    - Turn the question around: instead of each 1 searching for a 0, let all
      the 0s spread outwards together. Put EVERY 0 in the queue at distance 0
      before the BFS starts. The BFS then grows in rings: first every cell at
      distance 1 from some 0, then every cell at distance 2, and so on.
    - Because the queue is processed in order of distance, the first time a 1
      is reached it is reached from its NEAREST 0. That first distance is final,
      so the cell is never updated again.
    - dist[r][c] = -1 marks a 1 that has not been reached yet. It doubles as the
      visited array: a cell is enqueued only while it is still -1.
    - It is the same idea as Rotting Oranges, where every rotten orange starts
      in the queue: one BFS with many sources costs the same as one BFS with a
      single source.

    Algorithm Steps
    ----------------
    1. Create dist (numRows row numCols). For every cell: if matrix is 0, set dist to 0 and push
       the cell into the queue; otherwise set dist to -1 (not reached yet).
    2. While the queue is not empty, pop a cell (row, col). For each of its four
       neighbours (nextRow, nextCol) that is inside the grid with dist[nextRow][nextCol] == -1:
       set dist[nextRow][nextCol] = dist[row][col] + 1 and push it.
    3. Return dist.

    Time Complexity: O(numRows * numCols) - every cell enters the queue once, and each pop
                     checks 4 neighbours
    Space Complexity: O(numRows * numCols) - the dist matrix and the queue (which can hold
                      every cell, e.g. when all cells are 0)
*/
vector<vector<int>> updateMatrix(vector<vector<int>>& matrix) {
  int numRows = matrix.size();
  int numCols = matrix[0].size();

  vector<vector<int>> dist(numRows, vector<int>(numCols, 0));
  queue<pair<int, int>> cellQueue;
  for (int row = 0; row < numRows; ++row) {
    for (int col = 0; col < numCols; ++col) {
      if (matrix[row][col] == 0) {
        cellQueue.push({row, col});  // every 0 is a source, already at its final distance 0
      } else {
        dist[row][col] = -1;  // a 1 not reached yet; also serves as "unvisited"
      }
    }
  }

  // the four directions as (row, col) offsets: right, down, left, up
  int rowStep[4] = {0, 1, 0, -1};
  int colStep[4] = {1, 0, -1, 0};

  while (!cellQueue.empty()) {
    int row = cellQueue.front().first;
    int col = cellQueue.front().second;
    cellQueue.pop();

    for (int dir = 0; dir < 4; ++dir) {
      int nextRow = row + rowStep[dir];
      int nextCol = col + colStep[dir];

      if (nextRow >= numRows || nextRow < 0 || nextCol >= numCols || nextCol < 0) continue;  // off the grid

      if (dist[nextRow][nextCol] == -1) {
        // first time reached: BFS order guarantees this comes from the nearest 0
        dist[nextRow][nextCol] = dist[row][col] + 1;
        cellQueue.push({nextRow, nextCol});
      }
    }
  }

  return dist;
}

void printMatrix(const vector<vector<int>>& matrix) {
  for (const auto& row : matrix) {
    cout << "  ";
    for (int v : row) cout << v << " ";
    cout << endl;
  }
}

int main() {
  vector<vector<int>> matrix = {{0, 0, 0}, {0, 1, 0}, {0, 0, 0}};
  cout << "matrix = [[0,0,0],[0,1,0],[0,0,0]]" << endl;
  printMatrix(updateMatrix(matrix));  // [[0,0,0],[0,1,0],[0,0,0]]

  matrix = {{0, 0, 0}, {0, 1, 0}, {1, 1, 1}};
  cout << "\nmatrix = [[0,0,0],[0,1,0],[1,1,1]]" << endl;
  printMatrix(updateMatrix(matrix));  // [[0,0,0],[0,1,0],[1,2,1]]

  return 0;
}

/*
    ==========================================================================
    DRY RUN: matrix = [[0,0,0],[0,1,0],[1,1,1]]   (numRows = 3, numCols = 3)
    ==========================================================================

      matrix:            col 0  col 1  col 2
        row 0           0      0      0
        row 1           0      1      0
        row 2           1      1      1

    Tracked state:
      dist   - distance to the nearest 0; -1 = not reached yet
      cellQueue   - cells waiting to spread their distance (front on the left)
      order - neighbours are checked right, down, left, up

    Initial state (after the scan, zeros pushed in row-major order):
      dist =  0  0  0        cellQueue = [(0,0) (0,1) (0,2) (1,0) (1,2)]
             0 -1  0
            -1 -1 -1

    --------------------------------------------------------------------------
    Ring 0 -> 1  (popping the five zeros)
      pop (0,0) d=0   right (0,1)=0, down (1,0)=0, left/up off grid -> nothing
      pop (0,1) d=0   right (0,2)=0
                      down  (1,1)=-1  -> dist = 1, push
                      left  (0,0)=0, up off grid
      pop (0,2) d=0   down (1,2)=0, left (0,1)=0 -> nothing
      pop (1,0) d=0   right (1,1)=1   already reached, skip
                      down  (2,0)=-1  -> dist = 1, push
                      up    (0,0)=0
      pop (1,2) d=0   down  (2,2)=-1  -> dist = 1, push
                      left  (1,1)=1, up (0,2)=0

      dist =  0  0  0        cellQueue = [(1,1) (2,0) (2,2)]
             0  1  0
             1 -1  1
    --------------------------------------------------------------------------
    Ring 1 -> 2
      pop (1,1) d=1   right (1,2)=0
                      down  (2,1)=-1  -> dist = 2, push
                      left  (1,0)=0, up (0,1)=0
      pop (2,0) d=1   right (2,1)=2   already reached, skip
      pop (2,2) d=1   left  (2,1)=2   already reached, skip

      dist =  0  0  0        cellQueue = [(2,1)]
             0  1  0
             1  2  1
    --------------------------------------------------------------------------
    Ring 2
      pop (2,1) d=2   right (2,2)=1, left (2,0)=1, up (1,1)=1 -> nothing
                      cellQueue is empty
    --------------------------------------------------------------------------
    RETURN [[0,0,0],[0,1,0],[1,2,1]]

    Summary table (when each 1 was first reached)
    | cell  | reached from | distance |
    |-------|--------------|----------|
    | (1,1) | (0,1)        |    1     |
    | (2,0) | (1,0)        |    1     |
    | (2,2) | (1,2)        |    1     |
    | (2,1) | (1,1)        |    2     |

    (2,1) is next to (2,0), (2,2) and (1,1), all at distance 1, so it could be
    reached three ways - but only the first one writes, and all three give 2.
    That is the invariant: the queue holds distances in non-decreasing order,
    so the first write is always the smallest one. 9 cells, 9 pops.
*/
