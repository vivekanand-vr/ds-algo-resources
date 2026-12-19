#include <bits/stdc++.h>
using namespace std;

// Q: Given an n x m board of 'X' and 'O', capture every region that is
//    surrounded by 'X'. A region is a group of 'O' cells connected
//    horizontally or vertically; it is surrounded if none of its cells lies on
//    the border of the board. Capture a region by flipping all of its 'O' cells
//    to 'X', in place.
//
// Example:
// X X X X          X X X X
// X O O X    ->    X X X X
// X X O X          X X X X
// X O X X          X O X X
//   (the region (1,1),(1,2),(2,2) is surrounded; (3,1) is on the border)
//
// O X X          O X X
// X O X    ->    X X X
// X X O          X X O
//   (the centre is captured; the two corner Os sit on the border)

/*
    Approach: DFS from the border to mark the regions that escape

    - The naive attempt flood-fills every region and checks whether it touches
      the border. That works but has to remember the whole region before it can
      decide, and then go back to flip it.
    - Turn the question around: a region is NOT captured exactly when one of
      its cells is on the border. So instead of finding the surrounded regions,
      find the safe ones - start a DFS from every 'O' on the border and mark
      everything it reaches as safe ('V'). Whatever 'O' is left after that can
      not reach the border, so it is surrounded.
    - One final sweep does both jobs:
        'O' -> 'X'   (never reached from the border: captured)
        'V' -> 'O'   (reached from the border: restore it)
    - Marking on the board itself with a third character means no separate
      visited array is needed: the DFS stops at anything that is not 'O', which
      covers 'X', cells already marked 'V', and the grid edge.
    - Alternative (not applied here): the same border marking with a
      multi-source BFS, which avoids deep recursion on a large all-'O' board.

    Algorithm Steps
    ----------------
    1. For every row row: if board[row][0] or board[row][numCols - 1] is 'O', dfs from it.
    2. For every column col: if board[0][col] or board[numRows - 1][col] is 'O', dfs from it.
    3. dfs(row, col): if (row, col) is off the board or board[row][col] != 'O', return.
       Otherwise set board[row][col] = 'V' and dfs into all four neighbours.
    4. Sweep the board: 'O' becomes 'X', 'V' becomes 'O'.

    Time Complexity: O(numRows * numCols) - each cell is marked at most once by the DFS,
                     and the sweep visits every cell once
    Space Complexity: O(numRows * numCols) - the recursion stack in the worst case (a board
                      of all 'O' winds into one long path); no other storage
*/
void dfs(int row, int col, vector<vector<char>>& board) {
  // stops at the edge, at 'X', and at cells already marked 'V'
  if (row < 0 || row >= board.size() || col < 0 || col >= board[0].size() ||
      board[row][col] != 'O') {
    return;
  }
  board[row][col] = 'V';  // connected to the border: safe
  dfs(row, col + 1, board);
  dfs(row, col - 1, board);
  dfs(row + 1, col, board);
  dfs(row - 1, col, board);
}

void solve(vector<vector<char>>& board) {
  int numRows = board.size();
  int numCols = board[0].size();

  // first and last column of every row
  for (int row = 0; row < numRows; ++row) {
    if (board[row][0] == 'O') dfs(row, 0, board);
    if (board[row][numCols - 1] == 'O') dfs(row, numCols - 1, board);
  }

  // first and last row of every column
  for (int col = 0; col < numCols; ++col) {
    if (board[0][col] == 'O') dfs(0, col, board);
    if (board[numRows - 1][col] == 'O') dfs(numRows - 1, col, board);
  }

  for (int row = 0; row < numRows; ++row) {
    for (int col = 0; col < numCols; ++col) {
      if (board[row][col] == 'O')
        board[row][col] = 'X';  // the border DFS never reached it: surrounded
      else if (board[row][col] == 'V')
        board[row][col] = 'O';  // undo the temporary mark
    }
  }
}

void printBoard(const vector<vector<char>>& board) {
  for (const auto& row : board) {
    cout << "  ";
    for (char ch : row) cout << ch << " ";
    cout << endl;
  }
}

int main() {
  vector<vector<char>> board = {{'X', 'X', 'X', 'X'},
                                {'X', 'O', 'O', 'X'},
                                {'X', 'X', 'O', 'X'},
                                {'X', 'O', 'X', 'X'}};
  cout << "board 1 after capturing:" << endl;
  solve(board);
  printBoard(board);  // X X X X / X X X X / X X X X / X O X X

  board = {{'O', 'X', 'X'}, {'X', 'O', 'X'}, {'X', 'X', 'O'}};
  cout << "\nboard 2 after capturing:" << endl;
  solve(board);
  printBoard(board);  // O X X / X X X / X X O

  return 0;
}

/*
    ==========================================================================
    DRY RUN: board 1   (numRows = 4, numCols = 4)
    ==========================================================================

               col 0  col 1  col 2  col 3
      row 0      X      X      X      X
      row 1      X      O      O      X
      row 2      X      X      O      X
      row 3      X      O      X      X

    Tracked state:
      board     - the board, edited in place ('V' = an O that reaches the border)
      dfs   - calls go right, left, down, up (indent = recursion depth)

    --------------------------------------------------------------------------
    Step 1: first and last column of each row
      row = 0   board[0][0] = X, board[0][3] = X   -> nothing
      row = 1   board[1][0] = X, board[1][3] = X   -> nothing
      row = 2   board[2][0] = X, board[2][3] = X   -> nothing
      row = 3   board[3][0] = X, board[3][3] = X   -> nothing
    --------------------------------------------------------------------------
    Step 2: first and last row of each column
      col = 0   board[0][0] = X, board[3][0] = X   -> nothing
      col = 1   board[0][1] = X, board[3][1] = O   -> dfs(3, 1)
        dfs(3,1)   'O' -> mark 'V'
          dfs(3,2)   'X'        -> return
          dfs(3,0)   'X'        -> return
          dfs(4,1)   off board  -> return
          dfs(2,1)   'X'        -> return
      col = 2   board[0][2] = X, board[3][2] = X   -> nothing
      col = 3   board[0][3] = X, board[3][3] = X   -> nothing

      board now:   X X X X
                   X O O X
                   X X O X
                   X V X X
    --------------------------------------------------------------------------
    Step 4: sweep
      (1,1) 'O' -> 'X'    (1,2) 'O' -> 'X'    (2,2) 'O' -> 'X'
      (3,1) 'V' -> 'O'
    --------------------------------------------------------------------------
    RESULT   X X X X
             X X X X
             X X X X
             X O X X

    Summary table
    | 'O' cell | reached from the border? | final |
    |----------|--------------------------|-------|
    | (1,1)    | no                       |  X    |
    | (1,2)    | no                       |  X    |
    | (2,2)    | no                       |  X    |
    | (3,1)    | yes (it IS on the border)|  O    |

    (2,2) touches (1,2), which touches (1,1) - but none of the three touches
    the border, and the border DFS can only walk through 'O' cells, so it never
    gets in. The DFS marks each cell at most once, because a marked cell is no
    longer 'O' and the very first check rejects it.
*/
