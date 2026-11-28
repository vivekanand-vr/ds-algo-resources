#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 51) Place n queens on an n x n chessboard so that no two
// queens attack each other (no two share a row, a column or a diagonal).
// Return every distinct arrangement. Each arrangement is a board written as n
// strings, 'Q' marking a queen and '.' an empty square.
//
// Example:
// n = 4  ->  [[".Q..","...Q","Q...","..Q."],
//             ["..Q.","Q...","...Q",".Q.."]]    (2 solutions)
// n = 1  ->  [["Q"]]
// n = 2, n = 3  ->  []                            (no arrangement exists)

/*
    Approach: Backtracking, one queen per row

    - Two queens may not share a row, so every row holds EXACTLY one queen.
      That turns the search from "choose n squares out of n^2" into "for each
      row in turn, choose a column": the decision tree has depth n and at most
      n children per node.
    - solve(row) asks: "rows 0..row-1 already hold safe queens; place the
      rest." For the current row, try every column; if the square is safe,
      put a queen there, recurse into row + 1, then remove the queen (undo).
      When row == n, all n queens are placed: record a copy of the board.
    - isSafe(row, col) only has to look UPWARD, at rows above the current one
      - rows below are still empty. Three directions are checked:
        1. straight up the column        (r, col)
        2. up-left diagonal              (row - k, col - k)
        3. up-right diagonal             (row - k, col + k)
      The current row needs no check because we place one queen per row.
    - The check runs BEFORE the queen is placed (prune before the call), so a
      branch that already has two attacking queens is never explored.
    - Backtracking: `board[row][col] = '.'` after the recursive call restores
      the board, so the next column in the same row starts from a clean state.
    - The board is stored as characters and turned into strings only when a
      solution is found (convert), so the shared `board` can be edited in
      place without copying it at every step.
    - Alternative improvements (not applied here): keep three boolean arrays -
      used column, used (row + col) diagonal, used (row - col + n - 1)
      diagonal - so isSafe is O(1) instead of O(n). That brings the work per
      node from O(n) down to O(1) without changing the search.

    Algorithm Steps
    ----------------
    solveNQueens(n):
    1. Build an n x n board filled with '.'; ans = [].
    2. Call solve(row = 0) and return ans.

    solve(row):
    1. If row == n, push the board (as n strings) into ans and return.
    2. For each col from 0 to n-1:
         a. if isSafe(row, col) is false, skip this column.
         b. board[row][col] = 'Q'          (choose)
         c. solve(row + 1)                 (explore)
         d. board[row][col] = '.'          (undo)

    isSafe(row, col):
    1. Walk up the column: any 'Q' at (r, col), r < row -> false.
    2. Walk up-left  (row-1, col-1), (row-2, col-2), ... -> any 'Q' -> false.
    3. Walk up-right (row-1, col+1), (row-2, col+2), ... -> any 'Q' -> false.
    4. Otherwise true.

    Time Complexity: O(n!) nodes (at most n choices in row 0, fewer in each
                      later row as columns and diagonals fill up), with an
                      O(n) isSafe check at each, and O(n^2) to copy each
                      solution found. The real count is far below n! because
                      the diagonal checks prune heavily.
    Space Complexity: O(n^2) for the board; the recursion is only n deep. The
                      output itself is not counted.
*/

// Walks upward only: rows below `row` are still empty.
bool isSafe(vector<vector<char>>& board, int row, int col, int n) {
  // same column
  for (int r = row - 1; r >= 0; r--) {
    if (board[r][col] == 'Q') return false;
  }

  // upper left diagonal
  int r = row - 1;
  int c = col - 1;
  while (r >= 0 && c >= 0) {
    if (board[r][c] == 'Q') return false;
    r--;
    c--;
  }

  // upper right diagonal
  r = row - 1;
  c = col + 1;
  while (r >= 0 && c < n) {
    if (board[r][c] == 'Q') return false;
    r--;
    c++;
  }

  return true;
}

// Turns the char grid into the n strings the answer expects.
vector<string> convert(const vector<vector<char>>& board) {
  vector<string> res;
  for (const auto& row : board) {
    res.push_back(string(row.begin(), row.end()));
  }
  return res;
}

void solve(vector<vector<string>>& ans, vector<vector<char>>& board, int row,
           int n) {
  // every row has a queen: this is a complete arrangement
  if (row == n) {
    ans.push_back(convert(board));
    return;
  }

  for (int col = 0; col < n; col++) {
    if (isSafe(board, row, col, n)) {
      board[row][col] = 'Q';        // place queen
      solve(ans, board, row + 1, n);  // fill the next row
      board[row][col] = '.';        // backtrack
    }
  }
}

vector<vector<string>> solveNQueens(int n) {
  vector<vector<char>> board(n, vector<char>(n, '.'));
  vector<vector<string>> ans;
  solve(ans, board, 0, n);
  return ans;
}

int main() {
  for (int n : {4, 1, 2, 3}) {
    vector<vector<string>> res = solveNQueens(n);
    cout << "n = " << n << "  ->  " << res.size() << " solution(s)" << endl;
    for (const auto& board : res) {
      for (const string& row : board) cout << "  " << row << endl;
      cout << endl;
    }
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4   (answer = 2 solutions)
    ==========================================================================

    Tracked state:
      row  - the row being filled (rows above it hold safe queens)
      col  - the column being tried in that row
      Q(r,c) - a queen currently on the board

    Columns are tried left to right, so the search is depth first and the
    solutions come out in that order.

    --------------------------------------------------------------------------
    row 0, col 0: safe (empty board) -> place Q(0,0)
    --------------------------------------------------------------------------
      row 1:
        col 0  same column as Q(0,0)                 -> unsafe
        col 1  up-left diagonal hits Q(0,0)          -> unsafe
        col 2  safe -> place Q(1,2)
          row 2:
            col 0  column of Q(0,0)                  -> unsafe
            col 1  up-right diagonal hits Q(1,2)     -> unsafe
            col 2  column of Q(1,2)                  -> unsafe
            col 3  up-left diagonal hits Q(1,2)      -> unsafe
            no column works -> return, remove Q(1,2)
        col 3  safe -> place Q(1,3)
          row 2:
            col 0  column of Q(0,0)                  -> unsafe
            col 1  safe -> place Q(2,1)
              row 3:
                col 0  column of Q(0,0)              -> unsafe
                col 1  column of Q(2,1)              -> unsafe
                col 2  up-left diagonal hits Q(2,1)  -> unsafe
                col 3  column of Q(1,3)              -> unsafe
                dead end -> return, remove Q(2,1)
            col 2  up-left diagonal (1,1),(0,0) hits Q(0,0) -> unsafe
            col 3  column of Q(1,3)                  -> unsafe
            dead end -> return, remove Q(1,3)
        row 1 exhausted -> return, remove Q(0,0)
    --------------------------------------------------------------------------
    row 0, col 1: safe -> place Q(0,1)
    --------------------------------------------------------------------------
      row 1:
        col 0  up-right diagonal hits Q(0,1)         -> unsafe
        col 1  column of Q(0,1)                      -> unsafe
        col 2  up-left diagonal hits Q(0,1)          -> unsafe
        col 3  safe -> place Q(1,3)
          row 2:
            col 0  safe -> place Q(2,0)
              row 3:
                col 0  column of Q(2,0)              -> unsafe
                col 1  column of Q(0,1)              -> unsafe
                col 2  safe -> place Q(3,2)
                  row == 4 == n  -> SOLUTION 1
                                    [".Q..", "...Q", "Q...", "..Q."]
                  remove Q(3,2)
                col 3  column of Q(1,3)              -> unsafe
              remove Q(2,0)
            cols 1, 2, 3 all unsafe (columns / diagonals of Q(0,1), Q(1,3))
          remove Q(1,3)
      remove Q(0,1)
    --------------------------------------------------------------------------
    row 0, col 2: by the left-right mirror of the run above, the search finds
                  SOLUTION 2  ["..Q.", "Q...", "...Q", ".Q.."]
    row 0, col 3: mirror of col 0 -> dead end, no solution
    --------------------------------------------------------------------------

    RETURN [[".Q..","...Q","Q...","..Q."], ["..Q.","Q...","...Q",".Q.."]]

    Notes
    - The two solutions are mirror images of each other; the search does not
      use that, it simply tries every safe column.
    - Dead ends show up as early as row 2 (the first branch of col 0), which
      is why the count is much smaller than the n^n squares-per-row guesses.
    - n = 2 and n = 3: every branch dead-ends, ans stays empty.
*/
