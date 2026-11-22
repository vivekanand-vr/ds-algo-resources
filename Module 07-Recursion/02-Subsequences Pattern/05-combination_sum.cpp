#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 39) Given an array of DISTINCT positive integers candidates and
// a target integer, return a list of all unique combinations of candidates
// where the chosen numbers sum to target. The same number may be chosen from
// candidates an UNLIMITED number of times. Two combinations are unique if the
// frequency of at least one chosen number is different. The combinations may be
// returned in any order.
//
// Example:
// candidates = [2, 3, 6, 7], target = 7  ->  [[2, 2, 3], [7]]
// candidates = [2, 3, 5],    target = 8  ->  [[2, 2, 2, 2], [2, 3, 3], [3, 5]]
// candidates = [2],          target = 1  ->  []

/*
    Approach: Backtracking - build a combination, allowing the same number again,
              but never going back to an earlier candidate. Sort first so that
              a too-large candidate ends the loop early.

    - solve(ind, curr, sum) extends the current combination curr (whose total is
      sum) using candidates from index ind onward.
        sum == target -> curr is a valid combination: save a copy and stop
    - Otherwise try every candidate arr[i] for i = ind .. n - 1: append it,
      recurse, remove it (choose / explore / undo).
    - The recursive call passes i, NOT i + 1: the same number may be used again,
      so the next level may start from the same candidate.
    - Because the next level only looks at indices >= i, a combination is always
      built in non-decreasing index order. [2, 3, 2] is never produced, only
      [2, 2, 3], so every combination appears exactly once and there are no
      permutation duplicates.
    - Pruning (the improvement): sort the candidates first. If sum + arr[i] is
      already bigger than target, every LATER candidate is at least as large, so
      the whole loop can stop (break). This replaces the old "sum > target ->
      return" check at the top: a call that would overshoot is never made, so
      that check is no longer needed. The answer is the same; only the useless
      calls are skipped. The worst-case bound stays the same, and the order of
      the combinations in the output does not matter for this problem.
    - Sorting reorders the caller's array in place; copy it first if the
      original order must be kept.

    Algorithm Steps
    ----------------
    1. Sort the candidates.
    2. Call solve(ind = 0, curr = [], sum = 0).
    3. If sum == target, add a copy of curr to the result and return.
    4. For i from ind to n - 1:
         a. If sum + arr[i] > target, break (all later candidates are larger).
         b. Append arr[i] to curr.
         c. solve(i, curr, sum + arr[i])   (i, so arr[i] can be reused).
         d. Remove the last element of curr.
    5. Return the result.

    Time Complexity: O(n log n + n^(t / m)) in the worst case - t = target,
                      m = smallest candidate. The recursion depth is at most
                      t / m and each level can branch into up to n candidates;
                      the sort adds n log n. (Copying each found combination
                      adds up to O(t / m) per answer.) The pruning makes the
                      typical run much faster than this bound.
    Space Complexity: O(t / m) - the recursion depth and the length of curr
                      (not counting the output).
*/
void solve(vector<vector<int>>& res, vector<int>& arr, int k, int ind,
           vector<int>& curr, int sum) {
  // the numbers chosen so far add up to the target
  if (sum == k) {
    res.push_back(curr);
    return;
  }

  for (int i = ind; i < (int)arr.size(); ++i) {
    // sorted: arr[i] overshoots, so every later candidate overshoots too
    if (sum + arr[i] > k) break;

    curr.push_back(arr[i]);                     // choose arr[i]
    solve(res, arr, k, i, curr, sum + arr[i]);  // i, not i + 1: reuse allowed
    curr.pop_back();                            // undo
  }
}

vector<vector<int>> combinationSum(vector<int>& arr, int k) {
  vector<vector<int>> res;
  vector<int> curr;
  sort(begin(arr), end(arr));  // needed for the early break in solve()
  solve(res, arr, k, 0, curr, 0);
  return res;
}

int main() {
  vector<pair<vector<int>, int>> tests = {
      {{2, 3, 6, 7}, 7}, {{2, 3, 5}, 8}, {{2}, 1}};

  for (auto& [arr, k] : tests) {
    vector<int> input = arr;  // combinationSum sorts its argument in place
    vector<vector<int>> res = combinationSum(arr, k);

    cout << "candidates = [";
    for (size_t i = 0; i < input.size(); ++i) {
      cout << input[i] << (i + 1 < input.size() ? ", " : "");
    }
    cout << "], target = " << k << "  ->  [";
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
    DRY RUN: candidates = [2, 3, 6, 7], target = 7   (answer = [[2,2,3], [7]])
    ==========================================================================

    Already sorted. Each call is solve(ind, curr, sum); in the loop a candidate
    is skipped with BREAK as soon as sum + arr[i] > 7.

    | curr      | sum | ind | what the loop does                                   |
    |-----------|-----|-----|------------------------------------------------------|
    | []        | 0   | 0   | i=0: 0+2 ok -> go into [2]  (later: 6 -> [6], 7 -> [7]) |
    | [2]       | 2   | 0   | i=0: 2+2 ok -> [2,2];  i=1: 2+3 ok -> [2,3];        |
    |           |     |     | i=2: 2+6 = 8 > 7 -> BREAK                            |
    | [2,2]     | 4   | 0   | i=0: 4+2 ok -> [2,2,2]; i=1: 4+3 = 7 ok -> [2,2,3];  |
    |           |     |     | i=2: 4+6 = 10 > 7 -> BREAK                           |
    | [2,2,2]   | 6   | 0   | i=0: 6+2 = 8 > 7 -> BREAK immediately                |
    | [2,2,3]   | 7   | 1   | sum == 7 -> SAVE [2, 2, 3]                           |
    | [2,3]     | 5   | 1   | i=1: 5+3 = 8 > 7 -> BREAK                            |
    | [3]       | 3   | 1   | i=1: 3+3 ok -> [3,3]; i=2: 3+6 = 9 > 7 -> BREAK     |
    | [3,3]     | 6   | 1   | i=1: 6+3 = 9 > 7 -> BREAK                            |
    | [6]       | 6   | 2   | i=2: 6+6 = 12 > 7 -> BREAK                           |
    | [7]       | 7   | 3   | sum == 7 -> SAVE [7]                                 |

    RETURN  ->  [[2, 2, 3], [7]]

    What the break saved: without it the loop would still make calls like
    [2,2,6] (sum 10), [2,2,7], [2,6], [2,7], ... only for each of them to
    return at once because sum > 7.

    Why [3, 2, 2] is never produced: after choosing 3 (index 1), the next level
    starts at index 1, so 2 (index 0) can no longer be chosen. The combination
    is always generated in the order [2, 2, 3].

    ==========================================================================
    Edge cases
    ==========================================================================

      no combination : candidates = [2], target = 1 -> 0 + 2 = 2 > 1, break on
                       the first candidate; the result stays empty
      reuse          : [2, 2, 2, 2] for target 8 uses the same candidate 4
                       times, which is allowed
      sum == target before the loop : checked FIRST, so a combination is saved
                       without trying to extend it further
      target = 0     : sum == 0 on the first call, so [[]] (the empty
                       combination) is returned; the problem guarantees
                       target >= 1
*/
