#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 216) Find all valid combinations of k numbers that sum up to n,
// such that only the numbers 1 through 9 are used and each number is used AT
// MOST ONCE. Return a list of all possible valid combinations. The list must
// not contain the same combination twice, and the combinations may be returned
// in any order.
//
// Example:
// k = 3, n = 7  ->  [[1, 2, 4]]
// k = 3, n = 9  ->  [[1, 2, 6], [1, 3, 5], [2, 3, 4]]
// k = 4, n = 1  ->  []        (the smallest sum of 4 numbers is 1+2+3+4 = 10)

// the only numbers that may be used
const vector<int> arr = {1, 2, 3, 4, 5, 6, 7, 8, 9};

/*
    Approach: Backtracking over the numbers 1..9 - build a combination of k
              distinct numbers and keep it if the sum is n

    - solve(ind, curr, sum) extends curr (whose total is sum) with numbers from
      index ind onward. The recursion passes i + 1, so each number is used at
      most once, and combinations are built in increasing order, so
      [1, 2, 4] is produced but [2, 1, 4] never is - no duplicates.
    - Save rule: curr has exactly k numbers AND sum == n -> store a copy and
      stop.
    - Stop rule: curr.size() > k -> too many numbers, return.
    - Otherwise try every number arr[i] for i = ind .. 8: append it, recurse,
      remove it (choose / explore / undo).
    - Note on the stop rule as written: a combination of exactly k numbers whose
      sum is not n is not stopped here (size == k is not > k), so it still
      tries to add one more number and only returns one level deeper. A cleaner
      check is "if size == k: save if sum == n, then return".
    - curr is passed by value in this solution, so a call's pushes never leak
      back into its caller. The pop_back() is still required: the for loop
      pushes onto the same local curr on every iteration, so without it curr
      would keep growing across iterations. Only the pop after the last
      iteration is redundant. Passing curr by reference would avoid the
      copies and make every undo mandatory.
    - Alternative pruning: since the numbers are increasing, stop the loop when
      sum + arr[i] > n (every later number is larger).
    - There are only 9 numbers, so there are at most 2^9 = 512 subsets to look
      at - the search is tiny whatever k and n are.

    Algorithm Steps
    ----------------
    1. Call solve(ind = 0, curr = [], sum = 0).
    2. If curr.size() == k and sum == n, add a copy of curr to the result and
       return.
    3. If curr.size() > k, return.
    4. For i from ind to 8:
         a. Append arr[i] to curr.
         b. solve(i + 1, curr, sum + arr[i])   (i + 1: use each number once).
         c. Remove the last element of curr.
    5. Return the result.

    Time Complexity: O(2^9 * k) - at most 512 subsets of 1..9 are explored (in
                      general O(2^m * k) for m available numbers), and a found
                      combination is copied in O(k).
    Space Complexity: O(k) - recursion depth and the length of curr (not
                      counting the output).
*/
void solve(vector<vector<int>>& res, int k, int n, int sum, vector<int> curr,
           int ind) {
  // exactly k numbers that add up to n: a valid combination
  if ((int)curr.size() == k && sum == n) {
    res.push_back(curr);
    return;
  }

  // more than k numbers can never be valid
  if ((int)curr.size() > k) {
    return;
  }

  for (int i = ind; i < 9; ++i) {
    curr.push_back(arr[i]);                      // choose arr[i]
    solve(res, k, n, sum + arr[i], curr, i + 1);  // i + 1: use each number once
    curr.pop_back();                             // undo
  }
}

vector<vector<int>> combinationSum3(int k, int n) {
  vector<vector<int>> res;
  vector<int> curr;
  solve(res, k, n, 0, curr, 0);
  return res;
}

int main() {
  vector<pair<int, int>> tests = {{3, 7}, {3, 9}, {4, 1}};

  for (auto& [k, n] : tests) {
    vector<vector<int>> res = combinationSum3(k, n);

    cout << "k = " << k << ", n = " << n << "  ->  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << "[";
      for (size_t j = 0; j < res[i].size(); ++j) {
        cout << res[i][j] << (j + 1 < res[i].size() ? ", " : "");
      }
      cout << "]" << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: k = 3, n = 7   (answer = [[1, 2, 4]])
    ==========================================================================

    Each call is solve(ind, curr, sum). Numbers are taken from arr = 1..9 in
    increasing order.

    | curr      | sum | size | action                                          |
    |-----------|-----|------|-------------------------------------------------|
    | []        | 0   | 0    | loop i = 0..8, take 1 first                     |
    | [1]       | 1   | 1    | take 2                                          |
    | [1,2]     | 3   | 2    | take 3, then 4, 5, ...                          |
    | [1,2,3]   | 6   | 3    | size == 3 but sum 6 != 7: not saved and not     |
    |           |     |      | stopped; it tries to add 4..9, and each of those|
    |           |     |      | calls returns at once (size 4 > 3)              |
    | [1,2,4]   | 7   | 3    | size == 3 and sum == 7 -> SAVE [1, 2, 4]        |
    | [1,2,5]   | 8   | 3    | sum 8 != 7: not saved, one more level, returns  |
    | [1,2,6..9]| ... | 3    | same: sums 9, 10, 11, 12 != 7                   |
    | [1,3] ... | 4   | 2    | [1,3,4] = 8 and larger: none equals 7           |
    | [2,3,4]...| 9   | 3    | sums are all above 7                            |

    Every other triple of distinct numbers from 1..9 has sum != 7, because
    1 + 2 + 4 is the only way to reach 7 with three different numbers.

    RETURN  ->  [[1, 2, 4]]

    ==========================================================================
    Another run: k = 3, n = 9   (answer = [[1,2,6], [1,3,5], [2,3,4]])
    ==========================================================================

      Increasing triples with sum 9: 1+2+6, 1+3+5, 2+3+4. They are found in this
      order because the numbers are taken from small to large.

    ==========================================================================
    Edge cases
    ==========================================================================

      impossible sum : k = 4, n = 1 -> the smallest 4-number sum is 10, so no
                       branch ever reaches sum == 1; the result stays empty
      k larger than 9: the 9 numbers run out before curr reaches k, so the
                       result is empty
      n too large    : k = 2, n = 20 -> the largest pair is 8 + 9 = 17, empty
      each number once: the recursion uses i + 1, so [3, 3, 3] for n = 9 is
                       never produced
*/
