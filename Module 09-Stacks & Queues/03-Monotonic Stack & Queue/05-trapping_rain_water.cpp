#include <bits/stdc++.h>

#include <iostream>
using namespace std;

// Q: Given n non-negative integers representing an elevation map where the
//    width of each bar is 1, compute how much water it can trap after
//    raining.
//
// Example:
// height = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}
// Output: 6
//   Water sits in the dips between taller bars; adding up the trapped
//   water over every position gives 6 units.

/*
    Approach: Prefix Max + Suffix Max

    - Water above a single bar i rises up to the shorter of the two
      tallest walls around it: the tallest bar on its left (including
      itself) and the tallest bar on its right (including itself).
          water at i = min(leftMax[i], rightMax[i]) - height[i]
      The result is never negative because both maxes include height[i].
    - Instead of re-scanning left and right for every bar (O(n^2)),
      precompute both arrays in one pass each:
        * leftMax[i]  = max of height[0..i]      (scan left to right)
        * rightMax[i] = max of height[i..n-1]    (scan right to left)
    - Then one last pass adds up the water at every position.

    Algorithm Steps
    ----------------
    1. If the array is empty, return 0
    2. Scan left to right keeping a running max; store it in leftMax[i]
    3. Scan right to left keeping a running max; store it in rightMax[i]
    4. For every i, add min(leftMax[i], rightMax[i]) - height[i] to water
    5. Return water

    Time Complexity: O(n) - three linear passes
    Space Complexity: O(n) - the leftMax and rightMax arrays

    Note: the space can be cut to O(1) with two pointers moving inward
    (always advance the side with the smaller max), and a monotonic stack
    can also solve it by filling water layer by layer between bars.
*/
int trap(vector<int>& height) {
  int n = height.size();
  if (n == 0) return 0;

  vector<int> leftMax(n), rightMax(n);

  int maxSoFar = height[0];
  for (int i = 0; i < n; ++i) {
    maxSoFar = max(maxSoFar, height[i]);
    leftMax[i] = maxSoFar;
  }

  maxSoFar = height[n - 1];
  for (int i = n - 1; i >= 0; --i) {
    maxSoFar = max(maxSoFar, height[i]);
    rightMax[i] = maxSoFar;
  }

  int water = 0;
  for (int i = 0; i < n; ++i) {
    water += min(leftMax[i], rightMax[i]) - height[i];
  }

  return water;
}

int main() {
  vector<int> height = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};
  cout << "height = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}" << endl;
  cout << "Trapped water: " << trap(height) << endl;

  height = {4, 2, 0, 3, 2, 5};
  cout << "\nheight = {4, 2, 0, 3, 2, 5}" << endl;
  cout << "Trapped water: " << trap(height) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: height = {4, 2, 0, 3, 2, 5}   (answer = 9)
    ======================================================================

    Tracked state:
      leftMax[i]   - tallest bar from index 0 up to i
      rightMax[i]  - tallest bar from index i to the end
      water        - running total of trapped water

    ----------------------------------------------------------------------
    PASS 1: leftMax (left to right)
    ----------------------------------------------------------------------
      i = 0: max(4)       = 4    leftMax[0] = 4
      i = 1: max(4, 2)    = 4    leftMax[1] = 4
      i = 2: max(4, 0)    = 4    leftMax[2] = 4
      i = 3: max(4, 3)    = 4    leftMax[3] = 4
      i = 4: max(4, 2)    = 4    leftMax[4] = 4
      i = 5: max(4, 5)    = 5    leftMax[5] = 5

      leftMax = {4, 4, 4, 4, 4, 5}

    ----------------------------------------------------------------------
    PASS 2: rightMax (right to left)
    ----------------------------------------------------------------------
      i = 5: max(5)       = 5    rightMax[5] = 5
      i = 4: max(5, 2)    = 5    rightMax[4] = 5
      i = 3: max(5, 3)    = 5    rightMax[3] = 5
      i = 2: max(5, 0)    = 5    rightMax[2] = 5
      i = 1: max(5, 2)    = 5    rightMax[1] = 5
      i = 0: max(5, 4)    = 5    rightMax[0] = 5

      rightMax = {5, 5, 5, 5, 5, 5}

    ----------------------------------------------------------------------
    PASS 3: add up the water
    ----------------------------------------------------------------------
      i = 0: min(4, 5) - 4 = 0   water = 0
      i = 1: min(4, 5) - 2 = 2   water = 2
      i = 2: min(4, 5) - 0 = 4   water = 6
      i = 3: min(4, 5) - 3 = 1   water = 7
      i = 4: min(4, 5) - 2 = 2   water = 9
      i = 5: min(5, 5) - 5 = 0   water = 9

    ----------------------------------------------------------------------
    RETURN water = 9

    ======================================================================
    Summary table
    ======================================================================

    | i | height | leftMax | rightMax | min | water at i |
    |---|--------|---------|----------|-----|------------|
    | 0 |   4    |    4    |    5     |  4  |     0      |
    | 1 |   2    |    4    |    5     |  4  |     2      |
    | 2 |   0    |    4    |    5     |  4  |     4      |
    | 3 |   3    |    4    |    5     |  4  |     1      |
    | 4 |   2    |    4    |    5     |  4  |     2      |
    | 5 |   5    |    5    |    5     |  5  |     0      |

    The first main() case, height = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}:
      leftMax  = {0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3}
      rightMax = {3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 1}
      water per index = {0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 0, 0}
      total = 6.

    Step count backing O(n):
      the code makes exactly three passes of n iterations each, 3n steps
      in total, regardless of the shape of the elevation map.
*/
