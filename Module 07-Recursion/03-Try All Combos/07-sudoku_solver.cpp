#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 37) Write a program to solve a Sudoku puzzle by filling the
// empty cells.
// A sudoku solution must satisfy all of the following rules:
// - Each of the digits 1-9 must occur exactly once in each row.
// - Each of the digits 1-9 must occur exactly once in each column.
// - Each of the digits 1-9 must occur exactly once in each of the 9 3x3
//   sub-boxes of the grid.
// The '.' character indicates empty cells.
//
// Example:
// Input:                         Output:
// 5 3 . | . 7 . | . . .          5 3 4 | 6 7 8 | 9 1 2
// 6 . . | 1 9 5 | . . .          6 7 2 | 1 9 5 | 3 4 8
// . 9 8 | . . . | . 6 .          1 9 8 | 3 4 2 | 5 6 7
// ------+-------+------          ------+-------+------
// 8 . . | . 6 . | . . 3          8 5 9 | 7 6 1 | 4 2 3
// 4 . . | 8 . 3 | . . 1          4 2 6 | 8 5 3 | 7 9 1
// 7 . . | . 2 . | . . 6          7 1 3 | 9 2 4 | 8 5 6
// ------+-------+------          ------+-------+------
// . 6 . | . . . | 2 8 .          9 6 1 | 5 3 7 | 2 8 4
// . . . | 4 1 9 | . . 5          2 8 7 | 4 1 9 | 6 3 5
// . . . | . 8 . | . 7 9          3 4 5 | 2 8 6 | 1 7 9

/*
    Approach: Backtracking - fill the first empty cell, then the rest

    - Scan the board row by row for the first '.'. Try the digits '1'..'9'
      in it. A digit is allowed when it is not already in that row, that
      column or that 3x3 box.
    - Put the first allowed digit in and solve the rest of the board
      recursively. If the rest cannot be solved, put '.' back and try the
      next digit.
    - If no digit fits, return false right away: this cell can never be
      filled with the board as it is, so an earlier guess was wrong and the
      caller moves on to its next digit.
    - If the scan finds no '.', the board is full and every digit was checked
      when placed: return true. The true travels back up, so the board is
      left solved and nothing is undone.
    - One loop checks all three rules: for i = 0..8 it looks at row cell
      (row, i), column cell (i, col) and box cell
      (3*(row/3) + i/3, 3*(col/3) + i%3) - the box's top-left corner plus
      the i-th cell of the box read row by row.

    Algorithm Steps
    ----------------
    solve(board):
    1. For every cell (i, j) in row-major order:
         if board[i][j] == '.':
           for c = '1'..'9':
             if isValid(board, i, j, c):
               board[i][j] = c
               if solve(board) return true
               board[i][j] = '.'
           return false
    2. Return true (no empty cell left).

    isValid(board, row, col, c): for i = 0..8, false if c is at (row, i),
    (i, col) or (3*(row/3) + i/3, 3*(col/3) + i%3); otherwise true.

    Time Complexity: O(9^k * 81) in the worst case, k = number of empty cells
                      - every empty cell can try 9 digits, and each call scans
                      the board for the next empty cell (81) and checks 27
                      cells per digit. Real puzzles prune very fast.
    Space Complexity: O(k) - one recursion level per filled cell, at most 81;
                      the board is changed in place.
*/

bool isValid(vector<vector<char>>& board, int row, int col, char c) {
  for (int i = 0; i < 9; ++i) {
    if (board[row][i] == c) return false;   // same row
    if (board[i][col] == c) return false;   // same column
    if (board[3 * (row / 3) + i / 3][3 * (col / 3) + i % 3] == c) return false;   // same box
  }
  return true;
}

bool solve(vector<vector<char>>& board) {
  for (int i = 0; i < 9; ++i) {
    for (int j = 0; j < 9; ++j) {
      if (board[i][j] == '.') {
        for (char c = '1'; c <= '9'; ++c) {
          if (isValid(board, i, j, c)) {
            board[i][j] = c;
            if (solve(board)) return true;
            board[i][j] = '.';      // undo: this digit led to a dead end
          }
        }
        return false;               // no digit fits this cell
      }
    }
  }
  return true;                      // no empty cell left: solved
}

void solveSudoku(vector<vector<char>>& board) { solve(board); }

void print(vector<vector<char>>& board) {
  for (int i = 0; i < 9; ++i) {
    for (int j = 0; j < 9; ++j) cout << board[i][j] << (j % 3 == 2 && j < 8 ? " | " : " ");
    cout << endl;
    if (i % 3 == 2 && i < 8) cout << "------+-------+------" << endl;
  }
}

int main() {
  vector<string> rows = {"53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1",
                         "7...2...6", ".6....28.", "...419..5", "....8..79"};
  vector<vector<char>> board;
  for (string& r : rows) board.push_back(vector<char>(r.begin(), r.end()));
  solveSudoku(board);
  print(board);
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the example board, first few steps
    ==========================================================================

    Tracked state: (i, j) - the empty cell being filled, c - the digit tried

    (0,2): row 0 has 5 3 7, column 2 has 8, box 0 has 5 3 6 9 8
           1 ok -> place 1
      (0,3): 1 is now in the row, 2 ok -> place 2
        (0,5): 1 2 3 5 7 in the row -> 4 ok -> place 4
          (0,6): place 8
            (0,7): place 9
              (0,8): the row already holds every digit but 6, and 6 is in
                     box 2 -> nothing fits, return false
            undo 9 at (0,7): no other digit fits -> false
          undo 8 at (0,6); 9 fits -> place 9, but (0,7) is stuck -> undo
        undo 4 at (0,5); 6 fits -> place 6
          (0,6) 4, (0,7) 9, (0,8) 8 -> row 0 is full: 5 3 1 2 7 6 4 9 8
          row 1 starts: (1,1) 2, (1,2) 4, (1,6) 3 -> undo, 7, (1,7) 3 -> undo ...
    ...
    Many more guesses are undone the same way. (0,2) ends up with 4,
    (0,3) with 6, (0,5) with 8, and so on. When the scan in the last call
    finds no '.', true travels back up and the board stays filled.

    Summary table (the first row of the answer)
    | cell  | first digit tried | digit in the solution |
    |-------|-------------------|-----------------------|
    | (0,2) | 1                 | 4                     |
    | (0,3) | 2                 | 6                     |
    | (0,5) | 4                 | 8                     |
    | (0,6) | 8                 | 9                     |
    | (0,7) | 9                 | 1                     |
    | (0,8) | -                 | 2                     |
    The first digit that passes the checks is often wrong; only the later
    cells show it, and backtracking then replaces it.

    Edge cases
    - an already full board: the scan finds no '.', true at once.
    - a board with no solution: every path fails, solve returns false and the
      board is left exactly as it was (every guess was undone).
*/
