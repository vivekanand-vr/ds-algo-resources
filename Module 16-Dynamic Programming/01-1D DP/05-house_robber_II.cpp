#include <bits/stdc++.h>
using namespace std;

// Q: Houses are arranged in a CIRCLE: house 0 and house n - 1 are
//    neighbours. nums[i] is the money in house i (non-negative). Robbing two
//    neighbouring houses sets off the alarm. Return the maximum money you
//    can rob without setting it off.
//
// Example:
//   nums = [2, 3, 2]                ->  3    (2 + 2 is not allowed: houses 0
//                                             and 2 are neighbours in a circle)
//   nums = [1, 2, 3, 1]             ->  4    (1 + 3, houses 0 and 2)
//   nums = [2, 7, 9, 3, 1]          ->  11   (2 + 9; the line answer 2 + 9 + 1
//                                             = 12 uses both ends)
//   nums = [200, 3, 140, 20, 10]    ->  340  (200 + 140)
//   nums = [5]                      ->  5

/*
    Approach: break the circle - solve two lines and take the better one

    - The only difference from 04-house_robber.cpp (houses in a line) is one
      extra rule: house 0 and house n - 1 can not both be robbed.
    - So at least one end is always left out. Solve the line problem twice:
        A: houses 0 .. n - 2   (last house left out, first allowed)
        B: houses 1 .. n - 1   (first house left out, last allowed)
      and return max(A, B).
    - Why this is exactly right:
        - nothing is missed: every valid plan leaves out house 0 or house
          n - 1 (or both), so it fits completely inside B or inside A;
        - nothing illegal is counted: neither range contains both ends, and
          inside a range the line rule already stops neighbours.
    - Each range is solved with the 04 recurrence, just with the range start
      lo in place of 0:
          best(i) = max(nums[i] + best(i - 2), best(i - 1)),  best(i < lo) = 0
      All three versions work on the index range directly, so no sub-array
      copies are made.
    - n == 1 is a special case: both ranges would be empty (0 .. -1 and
      1 .. 0) and give 0, but the single house can be robbed.

    Algorithm Steps (space optimized)
    ----------------
    1. If n == 1, return nums[0].
    2. robLine(lo, hi): prev2 = prev1 = 0; for i = lo .. hi:
         cur = max(nums[i] + prev2, prev1); prev2 = prev1; prev1 = cur.
       Return prev1.
    3. Return max(robLine(0, n - 2), robLine(1, n - 1)).

    Time Complexity:  O(n) for all three - two passes over about n houses
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(1) - two variables
*/

// 1. Memoization: best sum from nums[lo .. i]; dp[i] = -1 means "not computed"
int maxSum(int i, int lo, vector<int>& nums, vector<int>& dp) {
  if (i < lo) return 0;           // no houses left in this range
  if (i == lo) return nums[lo];   // only the first house of the range: rob it
  if (dp[i] != -1) return dp[i];

  int pick = nums[i] + maxSum(i - 2, lo, nums, dp);  // rob i, so i - 1 is out
  int skip = maxSum(i - 1, lo, nums, dp);            // leave house i
  return dp[i] = max(pick, skip);
}

int robMemo(vector<int>& nums) {
  int n = nums.size();
  if (n == 1) return nums[0];
  vector<int> dpA(n, -1), dpB(n, -1);  // a separate dp per range: answers differ
  return max(maxSum(n - 2, 0, nums, dpA),   // houses 0 .. n - 2
             maxSum(n - 1, 1, nums, dpB));  // houses 1 .. n - 1
}

// 2. Tabulation: dp[i] = best sum from nums[lo .. i]
int robLineTab(vector<int>& nums, int lo, int hi) {
  vector<int> dp(nums.size(), 0);
  for (int i = lo; i <= hi; ++i) {
    int pick = nums[i] + (i - 2 >= lo ? dp[i - 2] : 0);  // nothing before lo
    int skip = (i - 1 >= lo ? dp[i - 1] : 0);
    dp[i] = max(pick, skip);
  }
  return dp[hi];
}

int robTab(vector<int>& nums) {
  int n = nums.size();
  if (n == 1) return nums[0];
  return max(robLineTab(nums, 0, n - 2), robLineTab(nums, 1, n - 1));
}

// 3. Space optimized: prev2 = best up to i - 2, prev1 = best up to i - 1
int robLine(vector<int>& nums, int lo, int hi) {
  int prev2 = 0, prev1 = 0;  // empty range so far; the first step gives nums[lo]
  for (int i = lo; i <= hi; ++i) {
    int cur = max(nums[i] + prev2, prev1);
    prev2 = prev1;  // slide the window up by one house
    prev1 = cur;
  }
  return prev1;
}

int rob(vector<int>& nums) {
  int n = nums.size();
  if (n == 1) return nums[0];  // both ranges below would be empty
  // the first and last house are neighbours, so never take both
  return max(robLine(nums, 0, n - 2),   // without the last house
             robLine(nums, 1, n - 1));  // without the first house
}

int main() {
  vector<vector<int>> tests = {
      {2, 3, 2}, {1, 2, 3, 1}, {2, 7, 9, 3, 1}, {200, 3, 140, 20, 10}, {5}};
  for (auto& nums : tests) {
    cout << "nums = [";
    for (int i = 0; i < (int)nums.size(); ++i) cout << (i ? "," : "") << nums[i];
    cout << "]: memo = " << robMemo(nums) << ", tab = " << robTab(nums)
         << ", optimized = " << rob(nums) << endl;
  }
  // 3, 4, 11, 340, 5 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [2, 7, 9, 3, 1]   (answer = 11)
    ==========================================================================

    In a line (04) the answer is 2 + 9 + 1 = 12, but that robs house 0 AND
    house 4, which are neighbours in the circle. Split into two ranges:

      A: houses 0 .. 3 = [2, 7, 9, 3]       (house 4 left out)
      B: houses 1 .. 4 = [7, 9, 3, 1]       (house 0 left out)

    --------------------------------------------------------------------------
    Tabulation, range A (lo = 0, hi = 3)

      i | nums[i] | pick = nums[i] + dp[i-2] | skip = dp[i-1] | dp[i]
      --+---------+--------------------------+----------------+------
      0 |    2    |   2 + 0 = 2              |   0 (none)     |   2
      1 |    7    |   7 + 0 = 7              |   2            |   7
      2 |    9    |   9 + 2 = 11             |   7            |  11
      3 |    3    |   3 + 7 = 10             |  11            |  11
                                                       A = dp[3] = 11

    Tabulation, range B (lo = 1, hi = 4)

      i | nums[i] | pick = nums[i] + dp[i-2] | skip = dp[i-1] | dp[i]
      --+---------+--------------------------+----------------+------
      1 |    7    |   7 + 0 = 7  (i-2 < lo)  |   0 (none)     |   7
      2 |    9    |   9 + 0 = 9  (i-2 < lo)  |   7            |   9
      3 |    3    |   3 + 7 = 10             |   9            |  10
      4 |    1    |   1 + 9 = 10             |  10            |  10
                                                       B = dp[4] = 10

    (In range B, dp[0] is never used: i - 2 >= lo stops index 1 from reading
     index -1, and index 2 from reading house 0, which is outside the range.)

    --------------------------------------------------------------------------
    Space optimized - the same numbers, two at a time

      (p2 = prev2, p1 = prev1; both start at 0)

      Range A (0 .. 3)
      i | cur = max(nums[i] + p2, p1) | p2 | p1
      --+-----------------------------+----+----
      0 | max(2 + 0,  0)  = 2         |  0 |  2
      1 | max(7 + 0,  2)  = 7         |  2 |  7
      2 | max(9 + 2,  7)  = 11        |  7 | 11
      3 | max(3 + 7,  11) = 11        | 11 | 11     -> A = 11

      Range B (1 .. 4)
      i | cur = max(nums[i] + p2, p1) | p2 | p1
      --+-----------------------------+----+----
      1 | max(7 + 0,  0)  = 7         |  0 |  7
      2 | max(9 + 0,  7)  = 9         |  7 |  9
      3 | max(3 + 7,  9)  = 10        |  9 | 10
      4 | max(1 + 9,  10) = 10        | 10 | 10     -> B = 10

    --------------------------------------------------------------------------
    Summary:

      Range         | Houses        | Best | Picked
      --------------+---------------+------+----------------------
      A (no last)   | [2, 7, 9, 3]  |  11  | 2 + 9 (houses 0, 2)
      B (no first)  | [7, 9, 3, 1]  |  10  | 7 + 3 or 9 + 1
      answer        |               |  11  | max(11, 10)

    Note: the memoization version makes the same choices as the tables; it
    just fills dpA and dpB from the top down (see the 04 dry run for a call
    trace). dpA and dpB must be separate arrays: dp[2] is 11 in range A but
    9 in range B, because B can not use house 0.
*/
