#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 79) Given an m x n grid of characters board and a string word,
// return true if word exists in the grid. The word is built from letters of
// SEQUENTIALLY ADJACENT cells, where adjacent cells are horizontally or
// vertically neighbouring (no diagonals). The same cell may not be used more
// than once in a single word.
//
// Example:
// board = [["A","B","C","E"],
//          ["S","F","C","S"],
//          ["A","D","E","E"]]
// word = "ABCCED"  ->  true     (A B C down to C, then E D)
// word = "SEE"     ->  true
// word = "ABCB"    ->  false    (the path would need to reuse the B)
// board = [["A","B"]],  word = "ABA"  ->  false   (only one A can be used)

/*
    Approach: Backtracking (DFS) from every cell, marking cells as used

    - The word is a PATH through the grid: its first letter sits in some cell,
      and each next letter sits in a neighbouring cell. So try every cell as a
      possible start, and from a start explore the four neighbours depth
      first, matching one more letter at each step.
    - solve(row, col, ind) asks: "can the word's letters ind, ind+1, ... be
      matched by a path that STARTS at cell (row, col)?" Its checks, in order:
        1. ind == word.length()  -> every letter has been matched: true
        2. the cell is outside the grid, or its letter is not word[ind]:
           false (dead end)
      Otherwise this cell matches word[ind], and the answer is whether ANY of
      the four neighbours can match the rest (ind + 1).
    - Order of the two checks matters: the success test must come first. After
      the last letter is matched the next call has ind == length, and testing
      the cell against word[ind] there would read past the end of the word.
    - No cell may be used twice, so the cell is MARKED while it is on the
      current path: its letter is overwritten with '#' (a character that is
      never in the word). A neighbour that is already on the path then fails
      the "letter == word[ind]" test by itself - no separate visited array.
    - Backtracking: once all four neighbours have been tried, the original
      letter is put back, so other paths (from other starts, or from other
      branches of the same search) may use this cell again. The restore
      happens whether the search succeeded or failed, so the board comes back
      unchanged either way - the result is saved in `found` first and
      returned after the undo.
    - The four calls are joined with ||, so as soon as one neighbour succeeds
      the others are not tried (short-circuit). The path is only a yes / no
      answer; it is never stored.
    - Pruning is built in: a cell whose letter does not match stops the branch
      at once, so only paths that spell a prefix of the word are explored.
    - Alternative improvements (not applied here):
        * if the board has fewer cells than the word has letters, return false
          immediately;
        * count each letter in the board and in the word; if the board lacks
          enough of any letter, return false;
        * if the last letter of the word is rarer on the board than the first,
          search for the REVERSED word - fewer starting cells, fewer dead
          ends.
      These help on adversarial inputs but do not change the worst-case bound.

    Algorithm Steps
    ----------------
    exist(board, word):
    1. For every cell (i, j) whose letter equals word[0]:
         if solve(i, j, 0) is true, return true.
    2. Return false.

    solve(row, col, ind):
    1. If ind == word.length(), return true.
    2. If (row, col) is outside the board or board[row][col] != word[ind],
       return false.
    3. Save val = board[row][col] and mark the cell: board[row][col] = '#'.
    4. found = solve(row+1, col, ind+1) || solve(row-1, col, ind+1) ||
               solve(row, col+1, ind+1) || solve(row, col-1, ind+1).
    5. Restore board[row][col] = val and return found.

    Time Complexity: O(m * n * 3^L) - up to m * n starting cells; from a start
                      each step has at most 3 new neighbours to try (the 4th is
                      the cell just came from, which is marked), and the path
                      is at most L = word.length() letters long (also at most
                      m * n).
    Space Complexity: O(L) - recursion depth is at most L; the visited marks
                      are written into the board itself, so no extra grid is
                      needed.
*/

bool solve(vector<vector<char>>& board, string& word, int row, int col,
           int ind) {
  // every letter of the word has been matched along the path
  if (ind == (int)word.length()) return true;

  // outside the grid, already used on this path ('#'), or the wrong letter
  if (row < 0 || col < 0 || row >= (int)board.size() ||
      col >= (int)board[0].size() || board[row][col] != word[ind]) {
    return false;
  }

  char val = board[row][col];
  board[row][col] = '#';  // mark: this cell is on the current path

  bool found = solve(board, word, row + 1, col, ind + 1) ||  // down
               solve(board, word, row - 1, col, ind + 1) ||  // up
               solve(board, word, row, col + 1, ind + 1) ||  // right
               solve(board, word, row, col - 1, ind + 1);    // left

  board[row][col] = val;  // undo, whether or not the search succeeded
  return found;
}

bool exist(vector<vector<char>>& board, string word) {
  for (int i = 0; i < (int)board.size(); ++i) {
    for (int j = 0; j < (int)board[0].size(); ++j) {
      // only cells holding the first letter can start the path
      if (board[i][j] == word[0]) {
        if (solve(board, word, i, j, 0)) {
          return true;
        }
      }
    }
  }

  return false;
}

// ---------------- helpers for main() ----------------

void printBoard(const vector<vector<char>>& board) {
  for (const auto& row : board) {
    cout << "  ";
    for (size_t j = 0; j < row.size(); ++j) {
      cout << row[j] << (j + 1 < row.size() ? " " : "");
    }
    cout << endl;
  }
}

int main() {
  vector<vector<char>> big = {
      {'A', 'B', 'C', 'E'}, {'S', 'F', 'C', 'S'}, {'A', 'D', 'E', 'E'}};
  vector<vector<char>> small = {{'A', 'B'}};

  vector<pair<vector<vector<char>>, string>> tests = {
      {big, "ABCCED"}, {big, "SEE"}, {big, "ABCB"}, {small, "ABA"}};

  for (auto& [board, word] : tests) {
    cout << "Board:" << endl;
    printBoard(board);
    cout << "word = \"" << word << "\"  ->  "
         << (exist(board, word) ? "true" : "false") << endl
         << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: board = [["A","B"],["C","D"]], word = "ABDC"   (answer = true)
    ==========================================================================

      (row, col)    col 0   col 1
         row 0        A       B
         row 1        C       D

      The path A (0,0) -> B (0,1) -> D (1,1) -> C (1,0) spells "ABDC".

    Tracked state:
      (row, col) - the cell being matched
      ind        - which letter of the word that cell must equal
      '#'        - a cell that is on the current path

    Directions are tried in the order: down, up, right, left.

    --------------------------------------------------------------------------
    exist: scan cells for word[0] = 'A'
      (0,0) holds 'A' -> solve(0, 0, 0)
    --------------------------------------------------------------------------
    solve(0,0, ind=0)   board[0][0] = 'A' == word[0]   -> mark '#'
      down  (1,0): 'C' != word[1]='B'                  -> false
      up    (-1,0): outside the grid                   -> false
      right (0,1): solve(0,1, ind=1)
        solve(0,1, ind=1)   'B' == word[1]             -> mark '#'
          down  (1,1): solve(1,1, ind=2)
            solve(1,1, ind=2)   'D' == word[2]         -> mark '#'
              down  (2,1): outside the grid            -> false
              up    (0,1): '#' != word[3]='C'          -> false  (on the path)
              right (1,2): outside the grid            -> false
              left  (1,0): solve(1,0, ind=3)
                solve(1,0, ind=3)   'C' == word[3]     -> mark '#'
                  down  (2,0): solve(2,0, ind=4)
                    ind == 4 == word.length()          -> TRUE
                  (|| short-circuits: up, right, left are never tried)
                  restore board[1][0] = 'C', return true
              restore board[1][1] = 'D', return true
          restore board[0][1] = 'B', return true
      restore board[0][0] = 'A', return true
    --------------------------------------------------------------------------

    RETURN true      (the board is back to [["A","B"],["C","D"]])

    Summary table
    | call | cell  | ind | cell letter | word[ind] | result                    |
    |------|-------|-----|-------------|-----------|---------------------------|
    |  1   | (0,0) |  0  | A           | A         | match, mark, try down...  |
    |  -   | (1,0) |  1  | C           | B         | mismatch -> false         |
    |  2   | (0,1) |  1  | B           | B         | match, mark, try down     |
    |  3   | (1,1) |  2  | D           | D         | match, mark, try left     |
    |  4   | (1,0) |  3  | C           | C         | match, mark, ind+1 = 4    |
    |  5   | (2,0) |  4  | -           | -         | ind == length -> true     |

    ==========================================================================
    Why the cell is marked: board = [["A","B"]], word = "ABA"   (answer = false)
    ==========================================================================
    solve(0,0, ind=0)   'A' == 'A'  -> mark '#'
      down / up : outside the grid                     -> false
      right (0,1): solve(0,1, ind=1)   'B' == 'B'      -> mark '#'
        down / up / right : outside the grid           -> false
        left  (0,0): board[0][0] is '#', not word[2]='A' -> false
        restore 'B', return false
      left (0,-1): outside the grid                    -> false
      restore 'A', return false
    exist scans on: (0,1) holds 'B', not 'A' -> no more starts -> false.

    Without the '#' mark the left step would find the very 'A' the path
    started on, and the answer would wrongly be true.

    ==========================================================================
    Edge cases
    ==========================================================================
    - one-letter word  : the first matching cell calls solve(.., ind=0); that
                         cell matches, and the call for ind = 1 returns true.
    - word longer than the board has cells : no path can be long enough, every
                         search dead-ends (the pruning ideas above skip it).
    - repeated letters : many starts and many branches match; this is the
                         3^L worst case (e.g. a board full of 'A' and a word
                         "AAAA...AB").
    - the board is restored after every call, so exist() can be called again
      on the same board.
*/
