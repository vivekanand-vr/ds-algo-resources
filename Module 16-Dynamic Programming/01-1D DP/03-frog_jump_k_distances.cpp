#include <bits/stdc++.h>
using namespace std;

// Q: A frog wants to climb a staircase with n steps. heights[i] is the
//    height of step i, and k is the frog's longest jump. From step i the
//    frog can jump to any step in [i + 1, i + k] that exists, and a jump
//    from i to j costs |heights[i] - heights[j]| energy. Return the minimum
//    energy needed to go from step 0 to step n - 1.
//
// Example:
//   heights = [10, 5, 20, 0, 15],  k = 2  ->  15   (0 -> 2 -> 4: 10 + 5)
//   heights = [15, 4, 1, 14, 15],  k = 3  ->  2    (0 -> 3 -> 4: 1 + 1)
//   heights = [30, 20, 50, 10, 40], k = 2 ->  30   (same as 02-frog_jump.cpp)
//   heights = [10, 20, 30],        k = 1  ->  20   (only single steps)

/*
    Approach: the last jump came from one of the k steps before

    - This is 02-frog_jump.cpp with k choices instead of 2. Let cost(i) =
      the minimum energy to reach step i. The last jump onto step i came
      from some step i - j with 1 <= j <= k (and i - j >= 0), so
          cost(i) = min over j of  cost(i - j) + |heights[i] - heights[i - j]|
      with cost(0) = 0.
    - Steps near the start have fewer than k steps before them; the
      i - j >= 0 check skips the ones that do not exist.
    - Every option has to be tried: a long jump can skip a bad step (in the
      second example, 0 -> 3 jumps over the low steps 1 and 2 entirely),
      while a short one
      can lead somewhere better - only comparing all k finds the minimum.
    - The same three DP steps as before:

      1. Memoization (top-down): store cost(i) in dp[i] the first time.
      2. Tabulation (bottom-up): fill dp[0], dp[1], ... in order; all k
         values dp[i] reads are already there.
      3. Space optimized: dp[i] only reads the last k values, so a ring
         buffer of size k is enough - dp[i] lives at slot i % k. Two
         variables are not enough any more (that only worked for k = 2).
         Slot i % k holds dp[i - k] until dp[i] is written, so the new value
         is written only after all k reads.

    Algorithm Steps (tabulation)
    ----------------
    1. dp[0] = 0.
    2. For i = 1 .. n - 1:
         dp[i] = INT_MAX
         for j = 1 .. k with i - j >= 0:
           dp[i] = min(dp[i], dp[i - j] + |heights[i] - heights[i - j]|)
    3. Return dp[n - 1].

    Time Complexity:  O(n * k) for all three - k choices for each of n steps
    Space Complexity: memoization O(n) - dp array + recursion stack
                      tabulation  O(n) - dp array
                      optimized   O(k) - ring buffer of the last k values
*/

// 1. Memoization: minCostTo(i) = least energy to reach step i; dp[i] = -1 means "not computed"
int minCostTo(int i, int k, vector<int>& heights, vector<int>& dp) {
  if (i == 0) return 0;  // the frog starts on step 0
  if (dp[i] != -1) return dp[i];

  int best = INT_MAX;
  for (int j = 1; j <= k && i - j >= 0; ++j) {  // last jump of length j, from i - j
    int cost = minCostTo(i - j, k, heights, dp) + abs(heights[i] - heights[i - j]);
    best = min(best, cost);
  }
  return dp[i] = best;
}

int frogJumpMemo(vector<int>& heights, int k) {
  int n = heights.size();
  vector<int> dp(n, -1);
  return minCostTo(n - 1, k, heights, dp);
}

// 2. Tabulation: dp[i] = least energy to reach step i
int frogJumpTab(vector<int>& heights, int k) {
  int n = heights.size();
  vector<int> dp(n, INT_MAX);
  dp[0] = 0;
  for (int i = 1; i < n; ++i) {
    for (int j = 1; j <= k && i - j >= 0; ++j) {
      dp[i] = min(dp[i], dp[i - j] + abs(heights[i] - heights[i - j]));
    }
  }
  return dp[n - 1];
}

// 3. Space optimized: ring[i % k] holds dp[i] for the last k steps
int frogJump(vector<int>& heights, int k) {
  int n = heights.size();
  vector<int> ring(k, 0);  // ring[0] = dp[0] = 0
  for (int i = 1; i < n; ++i) {
    int cur = INT_MAX;
    for (int j = 1; j <= k && i - j >= 0; ++j) {
      cur = min(cur, ring[(i - j) % k] + abs(heights[i] - heights[i - j]));
    }
    // slot i % k still held dp[i - k], read above; only now overwrite it
    ring[i % k] = cur;
  }
  return ring[(n - 1) % k];
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{10, 5, 20, 0, 15}, 2},
                                          {{15, 4, 1, 14, 15}, 3},
                                          {{30, 20, 50, 10, 40}, 2},
                                          {{10, 20, 30}, 1}};
  for (auto& [heights, k] : tests) {
    cout << "heights = [";
    for (int i = 0; i < (int)heights.size(); ++i) cout << (i ? "," : "") << heights[i];
    cout << "], k = " << k << ": memo = " << frogJumpMemo(heights, k)
         << ", tab = " << frogJumpTab(heights, k)
         << ", optimized = " << frogJump(heights, k) << endl;
  }
  // 15, 2, 30, 20 (all three agree)
  return 0;
}

/*
    ==========================================================================
    DRY RUN: heights = [15, 4, 1, 14, 15], k = 3   (answer = 2)
    ==========================================================================

    1. Memoization - same values as the table below, filled from the top:
       minCostTo(4) asks for steps 3, 2 and 1; minCostTo(3) asks for 2, 1
       and 0; ... Each step is computed once, then every later request for
       it is a dp lookup (see the 02-frog_jump.cpp dry run for a full call
       trace of the same pattern).

    --------------------------------------------------------------------------
    2. Tabulation - for each step, try a last jump of length j = 1, 2, 3
       (each cell is dp[i - j] + |heights[i] - heights[i - j]|)

      i | h  | j = 1 (from i-1)  | j = 2 (from i-2)  | j = 3 (from i-3)  | dp[i]
      --+----+-------------------+-------------------+-------------------+------
      0 | 15 |  (base case)      |                   |                   |   0
      1 |  4 |  0 + 11 = 11      |  no step -1       |  no step -2       |  11
      2 |  1 | 11 +  3 = 14      |  0 + 14 = 14      |  no step -1       |  14
      3 | 14 | 14 + 13 = 27      | 11 + 10 = 21      |  0 +  1 = 1       |   1
      4 | 15 |  1 +  1 = 2       | 14 + 14 = 28      | 11 + 11 = 22      |   2

      final dp = [0, 11, 14, 1, 2]  -> return dp[4] = 2

    --------------------------------------------------------------------------
    3. Space optimized - ring buffer of size k = 3, dp[i] stored at i % 3

      i | slot i%3 | reads (dp[i-j] from slot (i-j)%3)     | cur | ring after
      --+----------+----------------------------------------+-----+------------
      0 |    0     |  (base case)                           |  0  | [ 0,  0,  0]
      1 |    1     |  dp[0]=0 (slot 0)                      | 11  | [ 0, 11,  0]
      2 |    2     |  dp[1]=11 (slot 1), dp[0]=0 (slot 0)   | 14  | [ 0, 11, 14]
      3 |    0     |  dp[2]=14, dp[1]=11, dp[0]=0 (slot 0)  |  1  | [ 1, 11, 14]
      4 |    1     |  dp[3]=1 (slot 0), dp[2]=14, dp[1]=11  |  2  | [ 1,  2, 14]
                                                     return ring[4 % 3] = ring[1] = 2

      At i = 3, slot 0 still held dp[0] = 0 when it was read (the 0 -> 3
      jump); only after that was it overwritten with dp[3] = 1.

    --------------------------------------------------------------------------
    The path (follow the winning jump back from step 4):
      step 4: j = 1 won (2)  -> came from step 3, jump |15 - 14| = 1
      step 3: j = 3 won (1)  -> came from step 0, jump |14 - 15| = 1
      path 0 -> 3 -> 4, total 1 + 1 = 2

    Note: with k = 2 the frog could not jump from 0 straight to 3 and would
    have to land on step 1 (height 4) or step 2 (height 1) first - a big
    drop from 15 and a big climb back to 14. The long jump skips both, which
    is where almost all the savings come from.
*/
