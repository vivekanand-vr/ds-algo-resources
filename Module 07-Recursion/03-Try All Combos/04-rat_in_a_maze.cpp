#include <bits/stdc++.h>
using namespace std;

// Q: Given an n x n maze where maze[i][j] == 1 is an open cell and 0 is a
// blocked cell, a rat starts at (0, 0) and must reach (n-1, n-1). From a cell
// it can move Down (D), Right (R), Left (L) or Up (U), only onto open cells,
// and no cell may be visited twice in one path. Return every possible path as
// a string of moves, in lexicographically sorted order. If the start is
// blocked or there is no path, return an empty list.
//
// Example:
// maze = [[1,0,0,0],
//         [1,1,0,1],
//         [1,1,0,0],
//         [0,1,1,1]]   ->  ["DDRDRR", "DRDDRR"]
// maze = [[1,0],[1,0]]  ->  []     (the target is blocked)

/*
    Approach: Backtracking (DFS), marking the current path as blocked

    - A path is a sequence of moves, so build it one move at a time: from the
      current cell, try each of the four directions, and when a direction is
      open, append its letter, recurse from the new cell, and remove the
      letter on return.
    - Base case: the current cell IS the target (n-1, n-1). Record the string
      built so far and return.
    - No cell may repeat on a path. Since moves go in all four directions, the
      rat could otherwise walk in circles forever. So the current cell is
      MARKED by setting it to 0 while it is on the path; a neighbour that is
      already on the path then fails the "== 1" test by itself, and no
      separate visited grid is needed.
    - Backtracking: after all four directions are tried, the cell is set back
      to 1. The cell is only blocked WHILE it is on the current path, so
      other paths may pass through it later. (Skipping this restore would
      lose every path that shares a cell with an earlier one.)
    - The target cell returns before it is marked, so it is never blocked:
      different paths can all end there.
    - The validity of a move is checked BEFORE the recursive call (in bounds
      and open), so the recursion never begins on a bad cell. This is also why
      `maze[0][0] == 0` is handled once at the top: the start is never tested
      by the move checks.
    - The moves are tried in the order D, R, L, U, which is not alphabetical
      (alphabetical is D, L, R, U), so the paths come out unordered. The final
      sort fixes that. Trying them in D, L, R, U order would make the sort
      unnecessary.
    - Alternative improvements (not applied here): a direction array
      {{1,0},{0,-1},{0,1},{-1,0}} with the letters "DLRU" removes the four
      near-identical blocks and gives sorted output for free.

    Algorithm Steps
    ----------------
    ratInMaze(maze):
    1. If the maze is empty or maze[0][0] == 0, return [].
    2. curr = "", res = []; call solve(0, 0).
    3. Sort res and return it.

    solve(row, col):
    1. If (row, col) is the bottom-right cell, push curr into res and return.
    2. Mark the cell: maze[row][col] = 0.
    3. For each direction in the order D, R, L, U:
         if the next cell is inside the maze and equals 1:
           curr.push_back(letter); solve(next cell); curr.pop_back().
    4. Unmark the cell: maze[row][col] = 1.

    Time Complexity: O(4^(n*n)) in the worst case - every cell has up to 4
                      directions and a path may visit up to n*n cells (the
                      visited mark keeps the real count much lower, but there
                      is no tighter simple bound). Sorting adds
                      O(P log P * L) for P paths of length L.
    Space Complexity: O(n*n) - recursion depth is at most the number of cells
                      on a path; the visited marks are stored in the maze
                      itself. The output is not counted.
*/

void solve(vector<vector<int>>& maze, int row, int col, string& curr,
           vector<string>& res) {
  // reached the bottom-right corner: the string built so far is one path
  if (row == (int)maze.size() - 1 && col == (int)maze[0].size() - 1) {
    res.push_back(curr);
    return;
  }

  maze[row][col] = 0;  // temporary mark so this path does not revisit the cell

  // moving down
  if (row + 1 < (int)maze.size() && maze[row + 1][col] == 1) {
    curr.push_back('D');
    solve(maze, row + 1, col, curr, res);
    curr.pop_back();
  }

  // moving right
  if (col + 1 < (int)maze[0].size() && maze[row][col + 1] == 1) {
    curr.push_back('R');
    solve(maze, row, col + 1, curr, res);
    curr.pop_back();
  }

  // moving left
  if (col - 1 >= 0 && maze[row][col - 1] == 1) {
    curr.push_back('L');
    solve(maze, row, col - 1, curr, res);
    curr.pop_back();
  }

  // moving up
  if (row - 1 >= 0 && maze[row - 1][col] == 1) {
    curr.push_back('U');
    solve(maze, row - 1, col, curr, res);
    curr.pop_back();
  }

  maze[row][col] = 1;  // undo: other paths may use this cell again
}

vector<string> ratInMaze(vector<vector<int>>& maze) {
  // empty maze, or the rat starts on a blocked cell
  if (maze.empty() || maze[0][0] == 0) return {};

  vector<string> res;
  string curr = "";
  solve(maze, 0, 0, curr, res);

  sort(res.begin(), res.end());
  return res;
}

int main() {
  vector<vector<vector<int>>> mazes = {
      {{1, 0, 0, 0}, {1, 1, 0, 1}, {1, 1, 0, 0}, {0, 1, 1, 1}},
      {{1, 1, 1}, {0, 1, 1}},
      {{1, 0}, {1, 0}}};

  for (auto& maze : mazes) {
    cout << "maze:" << endl;
    for (const auto& row : maze) {
      cout << "  ";
      for (int x : row) cout << x << " ";
      cout << endl;
    }
    vector<string> paths = ratInMaze(maze);
    cout << "paths: ";
    if (paths.empty()) cout << "(none)";
    for (const string& p : paths) cout << p << " ";
    cout << endl << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: maze = [[1,1,1],
                     [0,1,1]]      (target = (1,2), answer = ["RDR", "RRD"])
    ==========================================================================

      (row, col)    col 0   col 1   col 2
         row 0        1       1       1
         row 1        0       1       1

    Tracked state:
      (row, col) - the cell the rat is on
      curr       - the moves made so far
      0          - a blocked cell OR a cell on the current path

    Directions are tried in the order: D, R, L, U.

    --------------------------------------------------------------------------
    solve(0,0)   curr = ""      not the target -> mark (0,0) = 0
    --------------------------------------------------------------------------
      D (1,0): maze = 0, blocked                             -> skip
      R (0,1): open -> curr = "R"  -> solve(0,1)
        solve(0,1)   not the target -> mark (0,1) = 0
          D (1,1): open -> curr = "RD" -> solve(1,1)
            solve(1,1)   not the target -> mark (1,1) = 0
              D (2,1): outside the maze                      -> skip
              R (1,2): open -> curr = "RDR" -> solve(1,2)
                solve(1,2)   IS the target -> res = ["RDR"], return
              pop 'R' -> curr = "RD"
              L (1,0): maze = 0, blocked                     -> skip
              U (0,1): marked 0 (on the path)                -> skip
              restore (1,1) = 1
          pop 'D' -> curr = "R"
          R (0,2): open -> curr = "RR" -> solve(0,2)
            solve(0,2)   not the target -> mark (0,2) = 0
              D (1,2): open -> curr = "RRD" -> solve(1,2)
                solve(1,2)   IS the target -> res = ["RDR","RRD"], return
              pop 'D' -> curr = "RR"
              R: outside the maze                            -> skip
              L (0,1): marked 0 (on the path)                -> skip
              U: outside the maze                            -> skip
              restore (0,2) = 1
          pop 'R' -> curr = "R"
          L (0,0): marked 0 (on the path)                    -> skip
          U: outside the maze                                -> skip
          restore (0,1) = 1
      pop 'R' -> curr = ""
      L: outside the maze, U: outside the maze               -> skip
      restore (0,0) = 1
    --------------------------------------------------------------------------

    sort(res) -> ["RDR", "RRD"]      (the maze is back to its original state)

    Summary table
    | call | cell  | curr  | outcome                                 |
    |------|-------|-------|-----------------------------------------|
    |  1   | (0,0) | ""    | D blocked, goes R                       |
    |  2   | (0,1) | "R"   | goes D, then R                          |
    |  3   | (1,1) | "RD"  | goes R                                  |
    |  4   | (1,2) | "RDR" | target -> record "RDR"                  |
    |  5   | (0,2) | "RR"  | goes D                                  |
    |  6   | (1,2) | "RRD" | target -> record "RRD"                  |

    Why the mark matters: at call 3 the rat could go U back to (0,1), and
    from there D to (1,1) again, forever. The 0 mark on (0,1) makes that move
    fail the "== 1" test. Why it is undone: both paths start with R through
    (0,1); had (1,1) or (0,1) stayed 0 after the first path finished, the
    second path would find them blocked. Here (0,1) is restored only after
    both of its branches (D and R) have been explored, so both paths are
    found.

    Edge cases
    - maze[0][0] == 0           : returned as [] before any search.
    - the target is blocked     : no call can ever step onto it -> [].
    - a 1 x 1 maze [[1]]        : (0,0) is already the target -> [""] (one
                                  empty path).
*/
