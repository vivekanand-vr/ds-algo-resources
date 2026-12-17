#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 994) You are given an m x n grid where each cell is
//      0 - an empty cell,
//      1 - a fresh orange, or
//      2 - a rotten orange.
//    Every minute, any fresh orange that is 4-directionally adjacent (up, down,
//    left, right) to a rotten orange becomes rotten. Return the minimum number
//    of minutes that must elapse until no cell has a fresh orange. If that is
//    impossible, return -1.
//
// Example:
// grid = {{2, 1, 1},
//         {1, 1, 0},
//         {0, 1, 1}}   ->  4
//
// grid = {{2, 1, 1},
//         {0, 1, 1},
//         {1, 0, 1}}   ->  -1   (the orange at the bottom left has no rotten neighbour, ever)
//
// grid = {{0, 2}}      ->  0    (there is no fresh orange to rot)

/*
    Approach: Multi-source BFS - every rotten orange spreads at the same time

    - Rot spreads outwards one step per minute from ALL the rotten oranges at
      once. That is a breadth-first search that starts from several vertices:
      put every initially rotten orange into the queue before starting, and
      each BFS level is then exactly one minute.
    - Count the fresh oranges while filling the queue. Each time an orange rots
      it is marked 2 in the grid (which doubles as the visited marker, so it
      is never pushed twice), pushed into the queue, and subtracted from the
      fresh count.
    - Process the queue level by level: read levelSize = que.size() first, so
      the loop handles exactly the oranges that were rotten at the start of the
      minute. Their fresh neighbours rot during this minute and wait in the
      queue for the next one.
    - A minute is counted only if something actually rotted during the level.
      The last level of the BFS is made of oranges that rotted in the previous
      minute and find no fresh neighbours; counting it would add one minute too
      many. The flag `spread` guards against that.
    - At the end, any fresh orange left (fresh > 0) was never reached: it is cut
      off by empty cells, so the answer is -1. Otherwise the counter is the
      answer.
    - No fresh orange at the start means 0 minutes, whatever the grid holds, so
      that case returns immediately.
    - The grid is modified in place (the rotted oranges become 2); copy it first
      if the caller still needs the original.

    Algorithm Steps
    ----------------
    1. Scan the grid: push every rotten orange (2) into the queue and count the
       fresh ones (1). If there are none, return 0.
    2. minutes = 0. While the queue is not empty:
         a. levelSize = que.size(); spread = false.
         b. For each of the levelSize oranges: pop it, and for each of its four
            neighbours that is inside the grid and fresh: make it rotten (2),
            push it, decrease fresh, and set spread = true.
         c. If spread, minutes = minutes + 1.
    3. If fresh == 0 return minutes, otherwise return -1.

    Time Complexity: O(rows * cols) - every cell enters the queue at most once and
                     is examined from at most four sides
    Space Complexity: O(rows * cols) - the queue can hold many cells at once
*/
int orangesRotting(vector<vector<int>>& grid) {
  int fresh = 0;
  int rows = grid.size();
  int cols = grid[0].size();

  queue<pair<int, int>> que;  // (row, col) of the oranges that are rotten
  for (int i = 0; i < rows; i++) {
    for (int j = 0; j < cols; j++) {
      if (grid[i][j] == 2) {
        que.push({i, j});
      } else if (grid[i][j] == 1) {
        fresh++;
      }
    }
  }

  if (fresh == 0) return 0;  // nothing to rot

  int minutes = 0;
  while (!que.empty()) {
    int levelSize = que.size();  // the oranges that were rotten at the start of this minute
    bool spread = false;         // did anything rot during this minute?

    for (int i = 0; i < levelSize; ++i) {
      int row = que.front().first;
      int col = que.front().second;
      que.pop();

      if (row + 1 < rows && grid[row + 1][col] == 1) {
        grid[row + 1][col] = 2;
        spread = true;
        que.push({row + 1, col});
        fresh--;
      }
      if (row - 1 >= 0 && grid[row - 1][col] == 1) {
        grid[row - 1][col] = 2;
        spread = true;
        que.push({row - 1, col});
        fresh--;
      }
      if (col + 1 < cols && grid[row][col + 1] == 1) {
        grid[row][col + 1] = 2;
        spread = true;
        que.push({row, col + 1});
        fresh--;
      }
      if (col - 1 >= 0 && grid[row][col - 1] == 1) {
        grid[row][col - 1] = 2;
        spread = true;
        que.push({row, col - 1});
        fresh--;
      }
    }

    if (spread) minutes++;  // the last level rots nothing, so it must not count
  }

  return fresh == 0 ? minutes : -1;
}

int main() {
  vector<vector<int>> grid = {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}};
  cout << "grid = {{2,1,1},{1,1,0},{0,1,1}}" << endl;
  cout << "minutes: " << orangesRotting(grid) << endl;  // 4

  grid = {{2, 1, 1}, {0, 1, 1}, {1, 0, 1}};
  cout << "\ngrid = {{2,1,1},{0,1,1},{1,0,1}}" << endl;
  cout << "minutes: " << orangesRotting(grid) << endl;  // -1

  grid = {{0, 2}};
  cout << "\ngrid = {{0,2}}" << endl;
  cout << "minutes: " << orangesRotting(grid) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = {{2,1,1},{1,1,0},{0,1,1}}   (answer = 4)
    ==========================================================================

      2 1 1        cells are written (row, col)
      1 1 0
      0 1 1

    Tracked state:
      que     - the rotten oranges whose neighbours are still to be rotted
      fresh   - how many fresh oranges remain
      minutes - minutes counted so far

    Initial state: que = [(0,0)], fresh = 6, minutes = 0
    (the neighbours are tried in the order: down, up, right, left)

    --------------------------------------------------------------------------
    MINUTE 1     levelSize = 1
      pop (0,0)   down (1,0) is fresh -> rot, fresh = 5
                  up: outside
                  right (0,1) is fresh -> rot, fresh = 4
                  left: outside
                  que = [(1,0), (0,1)]            spread -> minutes = 1

    MINUTE 2     levelSize = 2
      pop (1,0)   down (2,0) is empty; up (0,0) is rotten
                  right (1,1) is fresh -> rot, fresh = 3
      pop (0,1)   down (1,1) is already rotten; up: outside
                  right (0,2) is fresh -> rot, fresh = 2
                  que = [(1,1), (0,2)]            spread -> minutes = 2

    MINUTE 3     levelSize = 2
      pop (1,1)   down (2,1) is fresh -> rot, fresh = 1
                  up (0,1) rotten; right (1,2) is empty; left (1,0) rotten
      pop (0,2)   down (1,2) is empty; left (0,1) rotten
                  que = [(2,1)]                   spread -> minutes = 3

    MINUTE 4     levelSize = 1
      pop (2,1)   down: outside; up (1,1) rotten
                  right (2,2) is fresh -> rot, fresh = 0
                  left (2,0) is empty
                  que = [(2,2)]                   spread -> minutes = 4

    NEXT LEVEL   levelSize = 1
      pop (2,2)   no fresh neighbour
                  que = []                        nothing spread -> minutes stays 4
    --------------------------------------------------------------------------
    fresh == 0 -> RETURN minutes = 4

    ==========================================================================
    Summary table
    ==========================================================================

    | minute | oranges popped | newly rotten        | fresh after |
    |--------|----------------|---------------------|-------------|
    |   1    | (0,0)          | (1,0), (0,1)        |      4      |
    |   2    | (1,0), (0,1)   | (1,1), (0,2)        |      2      |
    |   3    | (1,1), (0,2)   | (2,1)               |      1      |
    |   4    | (2,1)          | (2,2)               |      0      |
    |  (5)   | (2,2)          | none - not counted  |      0      |

    The final level pops (2,2), which finds nothing to rot. Counting it would
    give 5; the `spread` flag is what keeps the answer at 4.

    The second main() case, {{2,1,1},{0,1,1},{1,0,1}}: the rot spreads along
    the top and right side and finally rots (2,2), leaving the fresh orange at
    (2,0), whose neighbours are (1,0) empty and (2,1) empty. fresh = 1 at the
    end, so the answer is -1 (although the counter reached 4).

    Step count backing O(rows * cols):
      a cell is pushed only when it turns from fresh to rotten, so it enters the
      queue at most once; each popped cell checks four neighbours.
*/
