#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given an array arr of integers and an integer k, check
// whether there exists a subsequence of arr whose elements sum to exactly k.
// A subsequence keeps the original relative order but may skip elements.
//
// Example:
// arr = [10, 1, 2, 7, 6, 1, 5], k = 8  ->  true    (1 + 2 + 5, or 2 + 6, ...)
// arr = [3, 1, 2],              k = 5  ->  true    (3 + 2)
// arr = [2, 3, 5],              k = 4  ->  false   (no subsequence sums to 4)
// arr = [1, 2, 3, 4],           k = 10 ->  true    (the whole array)

/*
    Approach: Recursion - for every element choose to TAKE it or SKIP it

    - Every subsequence is produced by deciding, for each element from left to
      right, whether it is in or out. solve(ind, sum) explores both decisions
      for arr[ind], where sum is the total of the elements taken so far:
        include : solve(ind + 1, sum + arr[ind])
        exclude : solve(ind + 1, sum)
    - Base cases:
        sum == k        -> found a subsequence with the required sum: true
        ind == arr.size() -> no elements left and sum != k: false
      The sum == k check comes FIRST, so a subsequence is accepted as soon as
      it reaches k, even before all elements are decided.
    - The answer is true if either choice reaches k (include || exclude).
    - Note: both recursive calls are made before the || is evaluated, so the
      code keeps exploring even after one branch has already found k. Returning
      early (if (solve(include)) return true;) would stop the search sooner,
      without changing the answer or the worst case.
    - Edge case k = 0: sum starts at 0, so the empty subsequence already
      matches and the answer is true immediately.
    - Alternatives: with only non-negative values, stop a branch as soon as
      sum > k (pruning). For large k and n a DP table dp[i][s] ("can the first
      i elements make sum s") removes the repeated sub-problems and runs in
      O(n * k) instead of O(2^n).

    Algorithm Steps
    ----------------
    1. Call solve(arr, sum = 0, ind = 0, k).
    2. If sum == k, return true.
    3. If ind == arr.size(), return false.
    4. include = solve(arr, sum + arr[ind], ind + 1, k).
    5. exclude = solve(arr, sum, ind + 1, k).
    6. Return include || exclude.

    Time Complexity: O(2^n) - every element has two choices, so the recursion
                      tree has up to 2^n leaves.
    Space Complexity: O(n) - recursion depth is at most n + 1 calls.
*/
bool solve(vector<int>& arr, int sum, int ind, int k) {
  // the elements taken so far add up to k
  if (sum == k) {
    return true;
  }

  // no elements left to decide on and the sum was not reached
  if (ind == (int)arr.size()) return false;

  bool include = solve(arr, sum + arr[ind], ind + 1, k);  // take arr[ind]
  bool exclude = solve(arr, sum, ind + 1, k);             // skip arr[ind]

  return include || exclude;
}

bool checkSubsequenceSum(vector<int>& arr, int k) {
  return solve(arr, 0, 0, k);
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{10, 1, 2, 7, 6, 1, 5}, 8},
                                          {{3, 1, 2}, 5},
                                          {{2, 3, 5}, 4},
                                          {{1, 2, 3, 4}, 10}};

  for (auto& [arr, k] : tests) {
    cout << "arr = [";
    for (size_t i = 0; i < arr.size(); ++i) {
      cout << arr[i] << (i + 1 < arr.size() ? ", " : "");
    }
    cout << "], k = " << k << "  ->  "
         << (checkSubsequenceSum(arr, k) ? "true" : "false") << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [3, 1, 2], k = 5   (answer = true)
    ==========================================================================

    Each node is solve(ind, sum). The include branch (take arr[ind]) is
    listed first, then the exclude branch.

                              (0, 0)
                  take 3 /                  \ skip 3
                    (1, 3)                    (1, 0)
              take 1 /     \ skip 1        take 1 /    \ skip 1
                (2, 4)      (2, 3)           (2, 1)     (2, 0)
          take 2 /  \ skip 2   take 2 /  \ skip 2      ...        ...
          (3, 6)  (3, 4)      (3, 5)   (3, 3)
          false   false       TRUE     false

    Path that finds the answer: take 3 -> skip 1 -> take 2
    --------------------------------------------------------------------------
    | call   | sum | sum == 5? | ind == 3? | action                   |
    |--------|-----|-----------|-----------|--------------------------|
    | (0, 0) | 0   | no        | no        | try include, then exclude |
    | (1, 3) | 3   | no        | no        | try include, then exclude |
    | (2, 4) | 4   | no        | no        | explore both - all false  |
    | (2, 3) | 3   | no        | no        | include arr[2] = 2        |
    | (3, 5) | 5   | YES       | -         | return true               |

    (3, 6): 6 != 5, ind == 3 -> false.   (3, 4): 4 != 5, ind == 3 -> false.
    (2, 4) is false for both children, (2, 3) is true through its include
    child, so (1, 3) is true, so (0, 0) is true.

    RETURN true  (the subsequence is [3, 2])

    The "skip 3" side of the tree is still explored by this code because both
    calls run before ||, but it cannot change the answer.

    ==========================================================================
    No answer: arr = [2, 3, 5], k = 4   (answer = false)
    ==========================================================================

      All 8 subsequence sums are 0, 2, 3, 5, 5, 7, 8, 10 - none equals 4, so
      every leaf is false and the false values bubble up through ||.

    ==========================================================================
    Edge cases
    ==========================================================================

      k = 0         : sum = 0 == k on the very first call -> true (empty
                      subsequence)
      empty arr     : only sum == k can succeed, so true only when k = 0
      negative k    : with non-negative values it is false; with negative values
                      the search is still correct but cannot be pruned
      whole array   : the include-everything path reaches sum == k at the last
                      element, e.g. [1, 2, 3, 4] with k = 10
*/
