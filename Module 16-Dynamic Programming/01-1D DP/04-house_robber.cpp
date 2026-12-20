#include <bits/stdc++.h>
using namespace std;

// Q: Given an array nums of non-negative integers, pick some of its elements
//    so that no two picked elements are next to each other in the array,
//    and return the maximum possible sum of the picked elements.
//    (Also known as "House Robber": nums[i] is the money in house i, and
//    robbing two neighbouring houses sets off the alarm.)
//
// Example:
//   nums = [1, 2, 3, 1]     ->  4    (1 + 3, indices 0 and 2)
//   nums = [2, 7, 9, 3, 1]  ->  12   (2 + 9 + 1, indices 0, 2 and 4)
//   nums = [2, 1, 1, 2]     ->  4    (2 + 2, indices 0 and 3 - a gap of two
//                                     is allowed, it does not have to alternate)
//   nums = [5]              ->  5

/*
    Approach: for each element, pick it or skip it

    - Let best(i) = the maximum sum using only nums[0 .. i]. For the last
      element nums[i] there are two choices:
        pick it:  then nums[i - 1] can not be picked, so the rest comes from
                  nums[0 .. i - 2]           ->  nums[i] + best(i - 2)
        skip it:  the rest comes from nums[0 .. i - 1]  ->  best(i - 1)
      so  best(i) = max(nums[i] + best(i - 2), best(i - 1)).
    - Base cases: best(0) = nums[0] (only one element, pick it), and
      best(i) = 0 for i < 0 (no elements, nothing to pick).
    - Why greedy fails: "always take the bigger of neighbours" or "take every
      other element" both break on inputs like [2, 1, 1, 2] (answer 4, from
      the two ends). Trying both choices at every index is what makes it
      correct.
    - Plain recursion calls best(i - 1) and best(i - 2), which share most of
      their work - exponential time. Like 01-climbing_stairs.cpp, the same
      three DP steps fix that:

      1. Memoization (top-down): store best(i) in dp[i] the first time.
      2. Tabulation (bottom-up): fill dp[0], dp[1], ... in order;
         "best(i - 2)" for i = 1 is the empty prefix, i.e. 0.
      3. Space optimized: dp[i] only reads dp[i - 1] and dp[i - 2], so two
         variables replace the array.

    Algorithm Steps (space optimized)
    ----------------
    1. prev2 = 0 (best of the empty prefix), prev1 = nums[0] (best(0)).
    2. For i = 1 .. n - 1:
         cur = max(nums[i] + prev2, prev1); prev2 = prev1; prev1 = cur.
    3. Return prev1.

    Time Complexity:  O(n) for all three - each best(i) is computed once
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(1) - two variables
*/

// 1. Memoization: maxSum(i) = best sum from nums[0 .. i]; dp[i] = -1 means "not computed"
int maxSum(int i, vector<int>& nums, vector<int>& dp) {
  if (i < 0) return 0;          // no elements left
  if (i == 0) return nums[0];   // one element: take it
  if (dp[i] != -1) return dp[i];

  int pick = nums[i] + maxSum(i - 2, nums, dp);  // take nums[i], so nums[i - 1] is out
  int skip = maxSum(i - 1, nums, dp);            // leave nums[i]
  return dp[i] = max(pick, skip);
}

int robMemo(vector<int>& nums) {
  int n = nums.size();
  vector<int> dp(n, -1);
  return maxSum(n - 1, nums, dp);
}

// 2. Tabulation: dp[i] = best sum from nums[0 .. i]
int robTab(vector<int>& nums) {
  int n = nums.size();
  vector<int> dp(n);
  dp[0] = nums[0];
  for (int i = 1; i < n; ++i) {
    int pick = nums[i] + (i >= 2 ? dp[i - 2] : 0);  // i = 1: nothing before nums[0]
    int skip = dp[i - 1];
    dp[i] = max(pick, skip);
  }
  return dp[n - 1];
}

// 3. Space optimized: prev2 = dp[i - 2], prev1 = dp[i - 1]
int rob(vector<int>& nums) {
  int prev2 = 0, prev1 = nums[0];  // empty prefix, and nums[0] alone
  for (int i = 1; i < (int)nums.size(); ++i) {
    int cur = max(nums[i] + prev2, prev1);
    prev2 = prev1;  // slide the window up by one index
    prev1 = cur;
  }
  return prev1;
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3, 1}, {2, 7, 9, 3, 1}, {2, 1, 1, 2}, {5}};
  for (auto& nums : tests) {
    cout << "nums = [";
    for (int i = 0; i < (int)nums.size(); ++i) cout << (i ? "," : "") << nums[i];
    cout << "]: memo = " << robMemo(nums) << ", tab = " << robTab(nums)
         << ", optimized = " << rob(nums) << endl;
  }
  // 4, 12, 4, 5 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [2, 7, 9, 3, 1]   (answer = 12)
    ==========================================================================

    1. Memoization - calls in the order they happen (dp starts all -1)

      maxSum(4)
        pick: 1 + maxSum(2)
          maxSum(2)
            pick: 9 + maxSum(0) = 9 + 2 = 11
            skip: maxSum(1)
              pick: 7 + maxSum(-1) = 7 + 0 = 7
              skip: maxSum(0) = 2
              dp[1] = max(7, 2) = 7
            dp[2] = max(11, 7) = 11
        pick = 1 + 11 = 12
        skip: maxSum(3)
          pick: 3 + maxSum(1) = 3 + 7 = 10     (dp[1] already set: lookup)
          skip: maxSum(2) = 11                 (dp[2] already set: lookup)
          dp[3] = max(10, 11) = 11
        skip = 11
      dp[4] = max(12, 11) = 12

    --------------------------------------------------------------------------
    2. Tabulation - fill dp left to right

      i | nums[i] | pick = nums[i] + dp[i-2] | skip = dp[i-1] | dp[i]
      --+---------+--------------------------+----------------+------
      0 |    2    |   (base case)            |       -        |   2
      1 |    7    |   7 + 0  = 7             |       2        |   7
      2 |    9    |   9 + 2  = 11            |       7        |  11
      3 |    3    |   3 + 7  = 10            |      11        |  11
      4 |    1    |   1 + 11 = 12            |      11        |  12

      final dp = [2, 7, 11, 11, 12]  -> return dp[4] = 12

    --------------------------------------------------------------------------
    3. Space optimized - the same numbers, two at a time

      i  | cur = max(nums[i] + prev2, prev1) | prev2 | prev1
      ---+-----------------------------------+-------+------
      -  |              -                    |   0   |   2
      1  |  max(7 + 0,  2)  = 7              |   2   |   7
      2  |  max(9 + 2,  7)  = 11             |   7   |  11
      3  |  max(3 + 7,  11) = 11             |  11   |  11
      4  |  max(1 + 11, 11) = 12             |  11   |  12   -> return 12

    --------------------------------------------------------------------------
    Which elements were picked (follow the choices back from i = 4):
      i = 4: pick won (12 > 11)  -> take 1, jump to i = 2
      i = 2: pick won (11 > 7)   -> take 9, jump to i = 0
      i = 0: base case           -> take 2
      picked 2 + 9 + 1 = 12

    Note: at i = 3, skipping won (11 > 10): taking 3 would force dropping 9,
    and 7 + 3 is less than 2 + 9. dp[3] = dp[2] = 11 just carries the better
    sum forward.
*/
