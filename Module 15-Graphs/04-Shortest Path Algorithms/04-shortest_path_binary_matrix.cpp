#include <bits/stdc++.h>
using namespace std;

// Q: Given an n x n binary matrix grid, return the length of the shortest
//    clear path from the top-left cell (0, 0) to the bottom-right cell
//    (n - 1, n - 1), or -1 if there is none. A clear path visits only cells
//    with value 0, and moves between cells that are 8-directionally adjacent
//    (sharing an edge or a corner). Its length is the number of cells visited.
//
// Example:
// grid = [[0, 1],
//         [1, 0]]   ->  2   ((0,0) -> (1,1), one diagonal step)
//
// grid = [[0, 0, 0],
//         [1, 1, 0],   ->  4   ((0,0) -> (0,1) -> (1,2) -> (2,2))
//         [1, 1, 0]]
//
// grid = [[1, 0, 0],
//         [1, 1, 0],   ->  -1   (the start cell itself is blocked)
//         [1, 1, 0]]

/*
    Approach: BFS from (0, 0) over the 8 neighbouring cells

    - Every move costs the same (one more cell), so this is a shortest path in
      an unweighted graph whose vertices are the open cells - exactly what BFS
      solves (see 01-shortest_path_undirected_graph.cpp). The first time BFS
      reaches a cell, it has used the fewest cells possible; that distance is
      final.
    - The only differences from a plain grid BFS are:
        - 8 directions instead of 4, so a diagonal step counts as one move;
        - the length counts CELLS, not moves, so the start cell has dist 1.
    - dist[r][c] = -1 marks a cell not reached yet, so it doubles as the
      visited array. A neighbour is skipped if it is off the grid, blocked
      (value 1), or already reached.
    - If the start or the end cell is blocked, no clear path can exist: return
      -1 before doing any work.
    - Return as soon as the target cell is popped - its distance is final, and
      the rest of the grid does not need to be explored. If the queue runs out
      first, the target is walled off: return -1.
    - Alternative (not applied here): bidirectional BFS from both corners, or
      A* with the Chebyshev distance max(|dr|, |dc|) as the heuristic, both of
      which explore fewer cells on large open grids.

    Algorithm Steps
    ----------------
    1. If grid[0][0] or grid[n - 1][n - 1] is 1, return -1.
    2. Create dist (n x n) filled with -1; set dist[0][0] = 1 and push (0, 0).
    3. While the queue is not empty, pop (r, c):
         a. if (r, c) is the bottom-right cell, return dist[r][c];
         b. for each of the 8 directions, let (nr, nc) be the neighbour; if it
            is on the grid, open, and dist[nr][nc] == -1, set
            dist[nr][nc] = dist[r][c] + 1 and push it.
    4. Return -1.

    Time Complexity: O(n^2) - every cell is pushed at most once, and each pop
                     checks 8 neighbours
    Space Complexity: O(n^2) - the dist matrix and the queue
*/
int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
  int n = grid.size();
  if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;  // start or end is blocked

  vector<vector<int>> dist(n, vector<int>(n, -1));  // -1 = not reached; also "visited"
  queue<pair<int, int>> q;
  dist[0][0] = 1;  // the length counts cells, and the start cell is one of them
  q.push({0, 0});

  // the 8 neighbours as (row, col) offsets: the row above, the same row, the row below
  int dr[] = {-1, -1, -1, 0, 0, 1, 1, 1};
  int dc[] = {-1, 0, 1, -1, 1, -1, 0, 1};

  while (!q.empty()) {
    auto [r, c] = q.front();
    q.pop();

    if (r == n - 1 && c == n - 1) return dist[r][c];  // BFS order: first arrival is shortest

    for (int dir = 0; dir < 8; ++dir) {
      int nr = r + dr[dir];
      int nc = c + dc[dir];

      // off the grid, blocked, or already reached by a path at least as short
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] == 1 || dist[nr][nc] != -1)
        continue;

      dist[nr][nc] = dist[r][c] + 1;
      q.push({nr, nc});
    }
  }

  return -1;  // the queue emptied without reaching the bottom-right cell
}

int main() {
  vector<vector<int>> grid = {{0, 1}, {1, 0}};
  cout << "grid = [[0,1],[1,0]]" << endl;
  cout << "shortest path: " << shortestPathBinaryMatrix(grid) << endl;  // 2

  grid = {{0, 0, 0}, {1, 1, 0}, {1, 1, 0}};
  cout << "\ngrid = [[0,0,0],[1,1,0],[1,1,0]]" << endl;
  cout << "shortest path: " << shortestPathBinaryMatrix(grid) << endl;  // 4

  grid = {{1, 0, 0}, {1, 1, 0}, {1, 1, 0}};
  cout << "\ngrid = [[1,0,0],[1,1,0],[1,1,0]]" << endl;
  cout << "shortest path: " << shortestPathBinaryMatrix(grid) << endl;  // -1

  grid = {{0}};
  cout << "\ngrid = [[0]]" << endl;
  cout << "shortest path: " << shortestPathBinaryMatrix(grid) << endl;  // 1

  return 0;
}

/*
    ==========================================================================
    DRY RUN: grid = [[0,0,0],[1,1,0],[1,1,0]]   (n = 3, answer = 4)
    ==========================================================================

               col 0  col 1  col 2
      row 0      0      0      0
      row 1      1      1      0
      row 2      1      1      0          target = (2,2)

    Tracked state:
      dist  - cells on the shortest path so far, including this one; -1 = not reached
      q     - cells waiting to be expanded, front on the left
      order - neighbours are checked: up-left, up, up-right, left, right,
              down-left, down, down-right

    Step 1: grid[0][0] = 0 and grid[2][2] = 0 -> continue

    Initial state:
      dist =  1 -1 -1          q = [(0,0)]
             -1 -1 -1
             -1 -1 -1

    --------------------------------------------------------------------------
    pop (0,0)   d = 1   not the target
      up-left, up, up-right, left, down-left   off the grid
      right      (0,1)  open, -1   -> dist = 2, push
      down       (1,0)  blocked
      down-right (1,1)  blocked
      q = [(0,1)]
    --------------------------------------------------------------------------
    pop (0,1)   d = 2   not the target
      up-left, up, up-right                    off the grid
      left       (0,0)  already reached
      right      (0,2)  open, -1   -> dist = 3, push
      down-left  (1,0)  blocked
      down       (1,1)  blocked
      down-right (1,2)  open, -1   -> dist = 3, push   (diagonal step)
      q = [(0,2), (1,2)]

      dist =  1  2  3
             -1 -1  3
             -1 -1 -1
    --------------------------------------------------------------------------
    pop (0,2)   d = 3   not the target
      up-left, up, up-right, right, down-right off the grid
      left       (0,1)  already reached
      down-left  (1,1)  blocked
      down       (1,2)  already reached (dist 3, not 4)
      q = [(1,2)]
    --------------------------------------------------------------------------
    pop (1,2)   d = 3   not the target
      up-left    (0,1)  already reached
      up         (0,2)  already reached
      left       (1,1)  blocked
      down-left  (2,1)  blocked
      down       (2,2)  open, -1   -> dist = 4, push
      up-right, right, down-right              off the grid
      q = [(2,2)]
    --------------------------------------------------------------------------
    pop (2,2)   d = 4   == target
    RETURN 4

      dist =  1  2  3
             -1 -1  3
             -1 -1  4

    Summary table (the path BFS found)
    | step | cell  | dist | reached from | move        |
    |------|-------|------|--------------|-------------|
    |  1   | (0,0) |  1   | (start)      | -           |
    |  2   | (0,1) |  2   | (0,0)        | right       |
    |  3   | (1,2) |  3   | (0,1)        | down-right  |
    |  4   | (2,2) |  4   | (1,2)        | down        |

    The diagonal is what makes the answer 4 and not 5. (1,2) is reached from
    (0,1) in one diagonal step at distance 3, before (0,2) - also at distance
    3 - gets the chance to reach it at 4. With only 4 directions the path would
    have to go (0,0) -> (0,1) -> (0,2) -> (1,2) -> (2,2), which is 5 cells.

    Step count backing O(n^2): 5 open cells, each pushed and popped once, and
    8 neighbour checks per pop.
*/
