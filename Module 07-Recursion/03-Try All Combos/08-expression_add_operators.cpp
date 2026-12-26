#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 282) Given a string num that contains only digits and an
// integer target, return all possibilities to insert the binary operators
// '+', '-', and/or '*' between the digits of num so that the resultant
// expression evaluates to the target value.
// Note that operands in the returned expressions should not contain leading
// zeros.
// Note that a number can contain multiple digits.
//
// Example:
// num = "123", target = 6         ->  ["1+2+3", "1*2*3"]
// num = "232", target = 8         ->  ["2+3*2", "2*3+2"]
// num = "105", target = 5         ->  ["1*0+5", "10-5"]
// num = "3456237490", target = 9191 ->  []

/*
    Approach: Backtracking - choose the next number, then the operator

    - solve(ind, path, val, last) has used num[0..ind-1]: path is the
      expression so far, val its value, and last the value of its last term
      (the part a following '*' would bind to).
    - The next number is num[ind..i] for every i from ind on. A number that
      starts with '0' may only be "0" itself, so the loop stops after one
      digit when num[ind] == '0'.
    - The first number has no operator in front of it: it starts the path.
    - For every later number cur there are three branches:
        '+' : val + cur,                    last = cur
        '-' : val - cur,                    last = -cur
        '*' : val - last + last * cur,      last = last * cur
      Multiplication binds tighter: the last term was already added to val,
      so take it out and add it back multiplied. That keeps the order of
      operations right without parsing the string again.
    - Base case: ind == num.size() - all digits are used; keep path if val
      equals target.
    - long long is used because a 10-digit number and its products do not fit
      in an int.

    Algorithm Steps
    ----------------
    addOperators(num, target):
    1. res = []. solve(0, "", 0, 0). Return res.

    solve(ind, path, val, last):
    1. If ind == n: if val == target, add path to res. Return.
    2. For i = ind..n-1:
         a. if i > ind and num[ind] == '0', stop (leading zero).
         b. part = num[ind..i], cur = its value.
         c. if ind == 0: solve(i+1, part, cur, cur).
            else: solve(i+1, path + "+" + part, val + cur, cur)
                  solve(i+1, path + "-" + part, val - cur, -cur)
                  solve(i+1, path + "*" + part, val - last + last * cur, last * cur)

    Time Complexity: O(4^n * n) - between each pair of digits there are four
                      choices (+, -, * or no break), and each finished
                      expression costs O(n) to copy.
    Space Complexity: O(n) - recursion depth and the path string, not counting
                      the answers.
*/

void solve(int ind, string path, long long val, long long last, string& num,
           int target, vector<string>& res) {
  if (ind == (int)num.size()) {
    if (val == target) res.push_back(path);   // every digit used, right value
    return;
  }
  for (int i = ind; i < (int)num.size(); ++i) {
    if (i > ind && num[ind] == '0') break;    // no number may start with 0
    string part = num.substr(ind, i - ind + 1);
    long long cur = stoll(part);
    if (ind == 0) {
      solve(i + 1, part, cur, cur, num, target, res);   // the first number
    } else {
      solve(i + 1, path + "+" + part, val + cur, cur, num, target, res);
      solve(i + 1, path + "-" + part, val - cur, -cur, num, target, res);
      // undo the last term, then add it back multiplied by cur
      solve(i + 1, path + "*" + part, val - last + last * cur, last * cur, num, target, res);
    }
  }
}

vector<string> addOperators(string num, int target) {
  vector<string> res;
  solve(0, "", 0, 0, num, target, res);
  return res;
}

int main() {
  vector<pair<string, int>> tests = {{"123", 6}, {"232", 8}, {"105", 5}, {"3456237490", 9191}};
  for (auto& [num, target] : tests) {
    vector<string> res = addOperators(num, target);
    cout << "num = \"" << num << "\", target = " << target << "  ->  [";
    for (int i = 0; i < (int)res.size(); ++i) cout << (i ? ", " : "") << "\"" << res[i] << "\"";
    cout << "]" << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: num = "232", target = 8   (answer = ["2+3*2", "2*3+2"])
    ==========================================================================

    Tracked state: path, val (its value), last (its last term)

    solve(0): first number
      "2"   -> solve(1, "2", 2, 2)
        "3"  +  -> "2+3"   val 5   last 3
                   "2"  + -> "2+3+2" 7     - -> "2+3-2" 3
                        * -> "2+3*2" 5 - 3 + 3*2 = 8   KEEP
             -  -> "2-3"   val -1  last -3
                   "2+": 1,  "2-": -3,  "*2": -1 + 3 - 6 = -4
             *  -> "2*3"   val 2 - 2 + 6 = 6, last 6
                   "+2" -> "2*3+2" 8   KEEP
                   "-2" -> 4,  "*2" -> 6 - 6 + 12 = 12
        "32" +  -> "2+32" 34   -  -> "2-32" -30   * -> "2*32" 64
      "23"  -> solve(2, "23", 23, 23)
        "2"  + -> 25,  - -> 21,  * -> 46
      "232" -> solve(3, "232", 232, 232): 232 != 8

    RETURN ["2+3*2", "2*3+2"]

    Summary table (finished expressions)
    | path   | val | kept |     | path   | val | kept |
    |--------|-----|------|-----|--------|-----|------|
    | 2+3+2  | 7   |      |     | 2*3*2  | 12  |      |
    | 2+3-2  | 3   |      |     | 2+32   | 34  |      |
    | 2+3*2  | 8   | yes  |     | 2-32   | -30 |      |
    | 2-3+2  | 1   |      |     | 2*32   | 64  |      |
    | 2-3-2  | -3  |      |     | 23+2   | 25  |      |
    | 2-3*2  | -4  |      |     | 23-2   | 21  |      |
    | 2*3+2  | 8   | yes  |     | 23*2   | 46  |      |
    | 2*3-2  | 4   |      |     | 232    | 232 |      |

    Leading zeros: with "105", the number after "1" may be "0" but never
    "05", so "1*05" is never built; "10-5" is fine because 10 does not start
    with 0.
*/
