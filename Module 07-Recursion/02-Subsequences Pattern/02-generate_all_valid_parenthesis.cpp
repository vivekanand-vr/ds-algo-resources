#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 22) Given n pairs of parentheses, generate all combinations of
// well-formed (valid) parentheses strings of length 2 * n.
//
// Example:
// n = 1  ->  ["()"]
// n = 2  ->  ["(())", "()()"]
// n = 3  ->  ["((()))", "(()())", "(())()", "()(())", "()()()"]

/*
    Approach: Build the string one character at a time, only making moves that
              can still lead to a valid string

    - A string of 2n characters is valid exactly when two rules hold while it
      is built left to right:
        1. it never contains MORE ')' than '(' in any prefix
        2. it has exactly n '(' and n ')' in total
    - So at each step there are at most two choices, and each one is allowed
      only if it keeps those rules true:
        - add '(' if open < n          (we still have an opening bracket left)
        - add ')' if close < open      (there is an unmatched '(' to close)
      Invalid prefixes are never generated, so no work is wasted on them.
    - Base case: when curr has 2 * n characters it uses all n pairs, and the
      two rules guarantee it is valid - add it to the answer.
    - Backtracking: after the recursive call returns, the character just added
      is removed (pop_back) so the other choice starts from the same string.
      Here curr is passed BY VALUE, so a call's pushes never leak back into
      its caller. The pop_back is still required, though: both choices in the
      same call push onto the same local curr, so without the first pop_back
      the ')' would be appended after the '(' instead of replacing it. Only
      the pop after the LAST choice in a call is redundant. Passing curr by
      reference instead would avoid the string copies and make every undo
      mandatory.
    - The answer count is the nth Catalan number: 1, 2, 5, 14, 42, ...

    Algorithm Steps
    ----------------
    1. Start with solve(open = 0, close = 0, curr = "").
    2. If curr.length() == 2 * n, add curr to the answer and return.
    3. If open < n: append '(', call solve(open + 1, close), then remove it.
    4. If close < open: append ')', call solve(open, close + 1), then remove it.
    5. Return the collected strings.

    Time Complexity: O(4^n / sqrt(n)) - the number of valid strings is the nth
                      Catalan number, and each one is built and copied in O(n),
                      so the total work is about O(4^n / sqrt(n)).
    Space Complexity: O(n) - recursion depth is 2n (not counting the output).
*/
void solve(int open, int close, int n, string curr, vector<string>& ans) {
  // all 2n characters placed: curr is a complete valid string
  if (curr.length() == 2 * n) {
    ans.push_back(curr);
    return;
  }

  // choice 1: add '(' while some opening brackets are left
  if (open < n) {
    curr.push_back('(');
    solve(open + 1, close, n, curr, ans);
    curr.pop_back();  // undo, then try the other choice
  }

  // choice 2: add ')' only if there is an unmatched '(' to close
  if (close < open) {
    curr.push_back(')');
    solve(open, close + 1, n, curr, ans);
    curr.pop_back();
  }
}

vector<string> generateParenthesis(int n) {
  vector<string> res;
  solve(0, 0, n, "", res);
  return res;
}

int main() {
  vector<int> tests = {1, 2, 3};

  for (int n : tests) {
    vector<string> res = generateParenthesis(n);

    cout << "n = " << n << "  ->  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << "\"" << res[i] << "\"" << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 2   (answer = ["(())", "()()"])
    ==========================================================================

    Each node is solve(open, close, curr). '(' is tried first, then ')'.

                           (0,0,"")
                              |  open < 2  ->  '('
                           (1,0,"(")
                         /            \
              '(' open<2             ')' close<open (0<1)
                 /                       \
          (2,0,"((")                  (1,1,"()")
              |  open == 2,                |  open < 2  ->  '('
              |  so only ')'               |  (close < open is 1 < 1: no)
          (2,1,"(()")                  (2,1,"()(")
              |  close < open               |  close < open
          (2,2,"(())")                 (2,2,"()()")
              |  length 4 = 2n              |  length 4 = 2n
            ADD "(())"                    ADD "()()"

    Why some branches never appear:
      - at (0,0,""), ')' is not tried: close (0) < open (0) is false, so a
        string cannot start with ')'
      - at (2,0,"(("), '(' is not tried: open (2) < n (2) is false, so there
        can never be more than n opening brackets

    RETURN  ->  ["(())", "()()"]

    ==========================================================================
    Edge cases
    ==========================================================================

      n = 1 : (0,0,"") -> (1,0,"(") -> (1,1,"()") -> ADD "()"
      n = 0 : curr.length() == 0 == 2 * n immediately, so the answer is [""]
              (the single empty string); the problem guarantees n >= 1
      count : n = 3 gives 5 strings, n = 4 gives 14 (Catalan numbers)
*/
