#include <bits/stdc++.h>
using namespace std;

// Q: A frog stands on stone 0 of n stones in a row; arr[i] is the height of
//    stone i. From stone i it can jump to stone i + 1 or stone i + 2, and a
//    jump from i to j costs |arr[i] - arr[j]|. Return the minimum total cost
//    for the frog to reach the last stone, n - 1.
//
// Example:
//   arr = [20, 30, 40, 20]       ->  20   (0 -> 1 -> 3: |30-20| + |20-30|)
//   arr = [30, 20, 50, 10, 40]   ->  30   (0 -> 2 -> 4: |50-30| + |40-50|)
//   arr = [10]                   ->  0    (already on the last stone)

/*
    Approach: the last jump came from i - 1 or from i - 2

    - Let cost(i) = the minimum cost to reach stone i. The frog's last jump
      onto stone i came either from stone i - 1 or from stone i - 2:
          one jump:  cost(i - 1) + |arr[i] - arr[i - 1]|
          two jump:  cost(i - 2) + |arr[i] - arr[i - 2]|
      so  cost(i) = min(one jump, two jump).
    - Base case: cost(0) = 0 (the frog starts there). Stone 1 can only be
      reached by a one jump, since there is no stone -1 - so the two jump is
      only tried when i >= 2.
    - Why greedy fails: always taking the cheaper next jump on
      [30, 20, 50, 10, 40] goes 0 -> 1 (10) -> 3 (10) -> 4 (30) = 50, but
      0 -> 2 -> 4 costs 20 + 10 = 30. A cheap jump now can lead to an
      expensive one later, so both choices must be compared.
    - It is the same shape as 01-climbing_stairs.cpp (each step reads the
      previous two), but with min and a cost instead of a sum of ways. The
      same three DP steps apply:

      1. Memoization (top-down): store cost(i) in dp[i] the first time.
      2. Tabulation (bottom-up): fill dp[0], dp[1], ... in order.
      3. Space optimized: dp[i] only reads dp[i - 1] and dp[i - 2], so two
         variables replace the array.

    Algorithm Steps (space optimized)
    ----------------
    1. prev1 = 0 (cost to reach stone 0), prev2 = 0 (unused until i = 2).
    2. For i = 1 .. n - 1:
         one = prev1 + |arr[i] - arr[i - 1]|
         two = (i >= 2) ? prev2 + |arr[i] - arr[i - 2]| : INT_MAX
         cur = min(one, two); prev2 = prev1; prev1 = cur.
    3. Return prev1.

    Time Complexity:  O(n) for all three - each cost(i) is computed once
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(1) - two variables
*/

// 1. Memoization: minCostTo(i) = cheapest way to reach stone i; dp[i] = -1 means "not computed"
int minCostTo(int i, vector<int>& arr, vector<int>& dp) {
  if (i == 0) return 0;  // the frog starts on stone 0
  if (dp[i] != -1) return dp[i];

  int one = minCostTo(i - 1, arr, dp) + abs(arr[i] - arr[i - 1]);
  int two = INT_MAX;  // stone 1 has no stone two places back
  if (i >= 2) two = minCostTo(i - 2, arr, dp) + abs(arr[i] - arr[i - 2]);
  return dp[i] = min(one, two);
}

int minCostMemo(vector<int>& arr) {
  int n = arr.size();
  vector<int> dp(n, -1);
  return minCostTo(n - 1, arr, dp);
}

// 2. Tabulation: dp[i] = cheapest way to reach stone i
int minCostTab(vector<int>& arr) {
  int n = arr.size();
  vector<int> dp(n);
  dp[0] = 0;
  for (int i = 1; i < n; ++i) {
    int one = dp[i - 1] + abs(arr[i] - arr[i - 1]);
    int two = INT_MAX;
    if (i >= 2) two = dp[i - 2] + abs(arr[i] - arr[i - 2]);
    dp[i] = min(one, two);
  }
  return dp[n - 1];
}

// 3. Space optimized: prev1 = dp[i - 1], prev2 = dp[i - 2]
int minCost(vector<int>& arr) {
  int n = arr.size();
  int prev2 = 0, prev1 = 0;  // prev1 = cost to reach stone 0
  for (int i = 1; i < n; ++i) {
    int one = prev1 + abs(arr[i] - arr[i - 1]);
    int two = INT_MAX;
    if (i >= 2) two = prev2 + abs(arr[i] - arr[i - 2]);
    int cur = min(one, two);
    prev2 = prev1;  // slide the window up by one stone
    prev1 = cur;
  }
  return prev1;
}

int main() {
  vector<vector<int>> tests = {{20, 30, 40, 20}, {30, 20, 50, 10, 40}, {10}};
  for (auto& arr : tests) {
    cout << "arr = [";
    for (int i = 0; i < (int)arr.size(); ++i) cout << (i ? "," : "") << arr[i];
    cout << "]: memo = " << minCostMemo(arr) << ", tab = " << minCostTab(arr)
         << ", optimized = " << minCost(arr) << endl;
  }
  // 20, 30, 0 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [30, 20, 50, 10, 40]   (answer = 30)
    ==========================================================================

    1. Memoization - calls in the order they happen (dp starts all -1)

      minCostTo(4)
        one: minCostTo(3) + |40 - 10|
          minCostTo(3)
            one: minCostTo(2) + |10 - 50|
              minCostTo(2)
                one: minCostTo(1) + |50 - 20|
                  minCostTo(1)
                    one: minCostTo(0) + |20 - 30| = 0 + 10 = 10
                    two: i < 2 -> INT_MAX
                    dp[1] = 10
                one = 10 + 30 = 40
                two: minCostTo(0) + |50 - 30| = 0 + 20 = 20
                dp[2] = min(40, 20) = 20
            one = 20 + 40 = 60
            two: minCostTo(1) + |10 - 20| = 10 + 10 = 20   (dp[1]: lookup)
            dp[3] = min(60, 20) = 20
        one = 20 + 30 = 50
        two: minCostTo(2) + |40 - 50| = 20 + 10 = 30       (dp[2]: lookup)
      dp[4] = min(50, 30) = 30

    --------------------------------------------------------------------------
    2. Tabulation - fill dp left to right

      i | arr[i] | one = dp[i-1] + |jump| | two = dp[i-2] + |jump| | dp[i]
      --+--------+------------------------+------------------------+------
      0 |   30   |   (base case)          |          -             |   0
      1 |   20   |   0 + 10 = 10          |   i < 2: INT_MAX       |  10
      2 |   50   |  10 + 30 = 40          |   0 + 20 = 20          |  20
      3 |   10   |  20 + 40 = 60          |  10 + 10 = 20          |  20
      4 |   40   |  20 + 30 = 50          |  20 + 10 = 30          |  30

      final dp = [0, 10, 20, 20, 30]  -> return dp[4] = 30

    --------------------------------------------------------------------------
    3. Space optimized - the same numbers, two at a time

      i | one          | two          | cur | prev2 | prev1
      --+--------------+--------------+-----+-------+------
      - |      -       |      -       |  -  |   0   |   0
      1 |  0 + 10 = 10 |   INT_MAX    | 10  |   0   |  10
      2 | 10 + 30 = 40 |  0 + 20 = 20 | 20  |  10   |  20
      3 | 20 + 40 = 60 | 10 + 10 = 20 | 20  |  20   |  20
      4 | 20 + 30 = 50 | 20 + 10 = 30 | 30  |  20   |  30   -> return 30

    --------------------------------------------------------------------------
    The path (follow the winning choice back from stone 4):
      stone 4: two won (30 < 50) -> came from stone 2, jump |40 - 50| = 10
      stone 2: two won (20 < 40) -> came from stone 0, jump |50 - 30| = 20
      path 0 -> 2 -> 4, total 20 + 10 = 30

    Note: greedy (cheapest next jump) would go 0 -> 1 -> 3 -> 4 for
    10 + 10 + 30 = 50. Its first jump (10) is cheaper than the DP path's
    (20), but it leaves the frog where the last jump costs 30.
*/
