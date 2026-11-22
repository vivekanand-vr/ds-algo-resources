#include <bits/stdc++.h>
using namespace std;

// Q: (924) Generate Binary Strings Without Consecutive 1s.
// Given an integer n, return all binary strings of length n that do not
// contain consecutive 1s (no two adjacent characters are both '1'). Return the
// result in lexicographically increasing order. A binary string consists only
// of the characters '0' and '1'.
//
// Example:
// n = 1  ->  ["0", "1"]
// n = 2  ->  ["00", "01", "10"]                 ("11" has consecutive 1s)
// n = 3  ->  ["000", "001", "010", "100", "101"]

/*
    Approach: Build the string one character at a time, never placing a '1'
              right after a '1'

    - Each position can be '0' or '1', but '1' is allowed only if the previous
      character is not '1' (or there is no previous character). A '0' is always
      allowed. So at every step there are at most two choices, and the invalid
      strings are never generated.
    - Base case: when curr has n characters it is a complete valid string - add
      it to the answer.
    - Order: '0' is tried before '1' at every position. Since '0' < '1', the
      recursion reaches the strings in lexicographically increasing order, so
      no sorting is needed afterwards.
    - Backtracking: curr is one shared string passed by reference. A character
      is appended (choose), the recursion explores, and the character is
      removed again (undo) so the other choice starts from the same prefix.
    - Counting: if f(n) is the number of valid strings, a string either ends in
      '0' (any valid string of length n - 1 before it) or ends in "01" (any
      valid string of length n - 2 before it), so f(n) = f(n-1) + f(n-2):
      2, 3, 5, 8, 13, ... (Fibonacci numbers).
    - Alternative: generate all 2^n strings and filter out those containing
      "11" - same result but it wastes work on invalid prefixes.

    Algorithm Steps
    ----------------
    1. Start with solve(curr = "").
    2. If curr.length() == n, add curr to the answer and return.
    3. Append '0', call solve, then remove it.
    4. If curr is empty or its last character is '0': append '1', call solve,
       then remove it.
    5. Return the collected strings.

    Time Complexity: O(n * F(n + 2)) - there are F(n + 2) valid strings (about
                      1.618^n, F = Fibonacci with F(1) = F(2) = 1), and each
                      one is built and copied in O(n).
                      Every recursive call lies on the path to at least one
                      valid string, so no time is wasted on invalid ones.
    Space Complexity: O(n) - recursion depth is n (not counting the output).
*/
void solve(string& curr, int n, vector<string>& ans) {
  // all n characters placed: curr is a complete valid string
  if ((int)curr.length() == n) {
    ans.push_back(curr);
    return;
  }

  // choice 1: '0' is always allowed
  curr.push_back('0');
  solve(curr, n, ans);
  curr.pop_back();  // undo, then try the other choice

  // choice 2: '1' only if the previous character is not '1'
  if (curr.empty() || curr.back() == '0') {
    curr.push_back('1');
    solve(curr, n, ans);
    curr.pop_back();
  }
}

vector<string> validStrings(int n) {
  vector<string> ans;
  string curr;
  solve(curr, n, ans);
  return ans;
}

int main() {
  vector<int> tests = {1, 2, 3};

  for (int n : tests) {
    vector<string> res = validStrings(n);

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
    DRY RUN: n = 3   (answer = ["000", "001", "010", "100", "101"])
    ==========================================================================

    Each node is the current string. '0' is tried first, then '1' (only when
    the last character is not '1').

                               ""
                  '0' /                  \ '1'
                    "0"                   "1"
              '0' /     \ '1'            '0' | (no '1': last is '1')
               "00"     "01"              "10"
             '0'/ \'1'   '0'|             '0'/ \'1'
           "000" "001"    "010"         "100" "101"

      leaves in the order they are reached: 000, 001, 010, 100, 101

    Where branches stop:
      - "01" has no '1' child: its last character is '1', so "011" is never
        generated
      - "1" has no '1' child, so "11..." is never generated
      - after "10", '1' is allowed again because the last character is '0'

    Walkthrough of the first few calls
    --------------------------------------------------------------------------
    | curr  | length == 3? | action                                    |
    |-------|--------------|-------------------------------------------|
    | ""    | no           | add '0' -> "0"                            |
    | "0"   | no           | add '0' -> "00"                           |
    | "00"  | no           | add '0' -> "000"                          |
    | "000" | yes          | ADD "000", return                         |
    | "00"  | (back)       | last is '0' -> add '1' -> "001"           |
    | "001" | yes          | ADD "001", return                         |
    | "00"  | (back)       | both choices done, return to "0"          |
    | "0"   | (back)       | last is '0' -> add '1' -> "01" ...        |

    RETURN  ->  ["000", "001", "010", "100", "101"]  (5 strings = F(5))

    ==========================================================================
    Edge cases
    ==========================================================================

      n = 1 : "" -> "0" ADD, "" -> "1" ADD  ->  ["0", "1"]; the empty prefix
              lets '1' be placed first
      n = 2 : "11" is skipped because the '1' branch under "1" is not taken
      count : n = 4 gives 8 strings, n = 5 gives 13 (Fibonacci numbers)
      order : lexicographic, because '0' is always explored before '1'
*/
