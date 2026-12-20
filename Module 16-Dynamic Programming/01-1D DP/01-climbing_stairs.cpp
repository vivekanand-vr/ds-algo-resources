#include <bits/stdc++.h>
using namespace std;

// Q: You are climbing a staircase with n steps. Each time you can climb
//    either 1 or 2 steps. In how many distinct ways can you reach the top?
//    (1 <= n <= 45, so the answer fits in an int)
//
// Example:
//   n = 2  ->  2    (1+1, 2)
//   n = 3  ->  3    (1+1+1, 1+2, 2+1)
//   n = 5  ->  8
//   n = 45 ->  1836311903

/*
    Approach: ways(n) = ways(n - 1) + ways(n - 2)

    - Look at the LAST move onto step n: it was either a 1-step from n - 1
      or a 2-step from n - 2. These two groups never overlap and together
      cover every way, so
          ways(n) = ways(n - 1) + ways(n - 2)
      with ways(1) = 1 (just "1") and ways(2) = 2 ("1+1", "2").
      (It is the Fibonacci sequence shifted by one.)
    - Plain recursion is exponential: ways(n - 2) is computed inside
      ways(n - 1) AND again directly, and the repeats double at every
      level - about 1.6^n calls.
    - Each ways(i) only depends on i, so it only needs computing once. The
      three DP versions below all use that, step by step:

      1. Memoization (top-down): keep the recursion, but store each answer
         in dp[i] the first time; any later call returns dp[i] at once.
      2. Tabulation (bottom-up): no recursion - fill dp[1], dp[2], dp[3], ...
         in order, so both values dp[i] needs are already there.
      3. Space optimized: dp[i] only reads the previous TWO entries, so two
         variables (prev2, prev1) can replace the whole array.

    Algorithm Steps (space optimized)
    ----------------
    1. If n <= 2, return n.
    2. prev2 = 1 (ways to step 1), prev1 = 2 (ways to step 2).
    3. For i = 3 .. n: cur = prev1 + prev2; prev2 = prev1; prev1 = cur.
    4. Return prev1.

    Time Complexity:  O(n) for all three - each ways(i) is computed once
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(1) - two variables
*/

// 1. Memoization: dp[i] = -1 means "not computed yet"
int countWays(int n, vector<int>& dp) {
  if (n <= 2) return n;                 // base cases: ways(1) = 1, ways(2) = 2
  if (dp[n] != -1) return dp[n];        // already computed: reuse it
  return dp[n] = countWays(n - 1, dp) + countWays(n - 2, dp);  // store, then return
}

int climbStairsMemo(int n) {
  vector<int> dp(n + 1, -1);
  return countWays(n, dp);
}

// 2. Tabulation: dp[i] = ways to reach step i, filled from small i up
int climbStairsTab(int n) {
  if (n <= 2) return n;
  vector<int> dp(n + 1);
  dp[1] = 1;
  dp[2] = 2;
  for (int i = 3; i <= n; ++i) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}

// 3. Space optimized: only the last two values are ever needed
int climbStairs(int n) {
  if (n <= 2) return n;
  int prev2 = 1, prev1 = 2;  // ways to step i - 2 and step i - 1
  for (int i = 3; i <= n; ++i) {
    int cur = prev1 + prev2;
    prev2 = prev1;  // slide the window up by one step
    prev1 = cur;
  }
  return prev1;
}

int main() {
  for (int n : {2, 3, 5, 45}) {
    cout << "n = " << n << ": memo = " << climbStairsMemo(n)
         << ", tab = " << climbStairsTab(n) << ", optimized = " << climbStairs(n)
         << endl;
  }
  // n = 2: 2, n = 3: 3, n = 5: 8, n = 45: 1836311903 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 5   (answer = 8)
    ==========================================================================

    1. Memoization - calls in the order they happen (dp starts all -1)

      countWays(5)                       dp[5] = -1 -> recurse
        countWays(4)                     dp[4] = -1 -> recurse
          countWays(3)                   dp[3] = -1 -> recurse
            countWays(2) = 2             base case
            countWays(1) = 1             base case
          dp[3] = 2 + 1 = 3
          countWays(2) = 2               base case
        dp[4] = 3 + 2 = 5
        countWays(3) = 3                 dp[3] already set -> no recursion
      dp[5] = 5 + 3 = 8

      Without dp, the second countWays(3) would recurse all over again;
      with dp it is a single lookup.

    --------------------------------------------------------------------------
    2. Tabulation - fill dp left to right

                  i:   1   2   3   4   5
      start:     dp:   1   2   -   -   -
      i = 3:     dp[3] = dp[2] + dp[1] = 2 + 1 = 3
      i = 4:     dp[4] = dp[3] + dp[2] = 3 + 2 = 5
      i = 5:     dp[5] = dp[4] + dp[3] = 5 + 3 = 8
      final:     dp:   1   2   3   5   8      -> return dp[5] = 8

    --------------------------------------------------------------------------
    3. Space optimized - the same numbers, two at a time

      i  | cur = prev1 + prev2 | prev2 | prev1
      ---+---------------------+-------+------
      -  |         -           |   1   |   2     (steps 1 and 2)
      3  |     2 + 1 = 3       |   2   |   3
      4  |     3 + 2 = 5       |   3   |   5
      5  |     5 + 3 = 8       |   5   |   8     -> return prev1 = 8

    --------------------------------------------------------------------------
    The 8 ways for n = 5:
      ends with a 1-step (the 5 ways to reach 4, then +1):
        1+1+1+1+1, 1+1+2+1, 1+2+1+1, 2+1+1+1, 2+2+1
      ends with a 2-step (the 3 ways to reach 3, then +2):
        1+1+1+2, 1+2+2, 2+1+2

    Note: all three versions compute exactly the same values 1, 2, 3, 5, 8.
    They only differ in HOW: memoization fills dp on demand from the top,
    tabulation fills it in order from the bottom, and the optimized version
    keeps only the two values the next step reads.
*/
