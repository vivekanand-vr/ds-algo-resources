#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1498) You are given an array of integers nums and an integer
// target. Return the number of NON-EMPTY subsequences of nums such that the sum
// of the minimum and maximum element in it is less than or equal to target.
// Since the answer may be large, return it modulo 10^9 + 7.
//
// Example:
// nums = [3, 5, 6, 7], target = 9           ->  4
//        ([3], [3,5], [3,5,6], [3,6])
// nums = [3, 3, 6, 8], target = 10          ->  6
//        ([3], [3], [3,3], [3,6], [3,6], [3,3,6])
// nums = [2, 3, 3, 4, 6, 7], target = 12    ->  61

const long long modV = 1e9 + 7;

/*
    Approach: Sort, then two pointers - fix the min and max, count the middle

    - Only the minimum and the maximum of a subsequence matter for the
      condition, and the ORDER of elements inside a subsequence does not. So
      sorting is safe: a subsequence's min and max become the first and last
      elements it picks from the sorted array.
    - Sort nums. Take left as the index of the minimum and right as the index
      of the maximum.
    - If nums[left] + nums[right] <= target, then EVERY subsequence that takes
      nums[left] as its minimum and its other elements from nums[left + 1 ..
      right] is valid: the largest it can contain is nums[right], and
      min + that max is within target. Those other right - left elements are
      each either taken or not, so that is 2^(right - left) subsequences,
      counted all at once. Then move left forward to the next possible minimum.
    - Otherwise the sum is too big even for the smallest minimum, so nums[right]
      can never be the maximum for this or any later (larger) minimum: move
      right backward.
    - When left == right the only subsequence is the single element itself,
      counted as 2^0 = 1 if 2 * nums[left] <= target (min and max are the same
      element, so the sum is twice its value).
    - 2^(right - left) can be huge, so it is computed with binary
      exponentiation modulo 10^9 + 7, and the running answer is reduced after
      each addition.
    - This is a "subsequence" problem, but listing subsequences with recursion
      would be O(2^n). The counting shortcut above avoids generating them.
    - Alternative: precompute pow2[i] = 2^i mod 10^9 + 7 for i = 0 .. n - 1 in
      O(n) and replace the power() call by a lookup, removing the extra log
      factor.

    Algorithm Steps
    ----------------
    1. Sort nums; set left = 0, right = n - 1, ans = 0.
    2. While left <= right:
         a. If nums[left] + nums[right] <= target: ans += 2^(right - left)
            (mod 10^9 + 7), then left++.
         b. Otherwise: right--.
    3. Return ans.

    Time Complexity: O(n log n) - sorting is O(n log n); the two pointers make
                      at most 2n moves, each needing one O(log n) power call.
    Space Complexity: O(1) extra - apart from the sort, only a few variables
                      (the sort may use O(log n) stack space internally).
*/
long long power(long long base, long long exp) {
  long long ans = 1;
  while (exp > 0) {
    if (exp % 2 == 1) {  // this bit of the exponent is set
      ans = (ans * base) % modV;
    }

    base = (base * base) % modV;  // base^1 -> base^2 -> base^4 ...
    exp /= 2;
  }
  return ans;
}

int numSubseq(vector<int>& nums, int target) {
  int n = nums.size();
  long long ans = 0;

  sort(begin(nums), end(nums));

  int left = 0, right = n - 1;
  while (left <= right) {
    if (nums[left] + nums[right] <= target) {
      // nums[left] is the min, nums[right] the max: any subset of the
      // (right - left) elements between them can be added
      ans = (ans + power(2, right - left)) % modV;
      left++;
    } else {
      right--;  // nums[right] is too large to be the max of any subsequence
    }
  }

  return ans;
}

int main() {
  vector<pair<vector<int>, int>> tests = {
      {{3, 5, 6, 7}, 9}, {{3, 3, 6, 8}, 10}, {{2, 3, 3, 4, 6, 7}, 12}};

  for (auto& [nums, target] : tests) {
    vector<int> input = nums;  // numSubseq sorts its argument in place
    cout << "nums = [";
    for (size_t i = 0; i < input.size(); ++i) {
      cout << input[i] << (i + 1 < input.size() ? ", " : "");
    }
    cout << "], target = " << target << "  ->  " << numSubseq(nums, target)
         << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [3, 5, 6, 7], target = 9   (answer = 4)
    ==========================================================================

    Already sorted: index 0 1 2 3 -> values 3 5 6 7

    | left | right | min + max     | <= 9? | action                         | ans |
    |------|-------|---------------|-------|--------------------------------|-----|
    | 0    | 3     | 3 + 7 = 10    | no    | right--                        | 0   |
    | 0    | 2     | 3 + 6 = 9     | yes   | ans += 2^(2-0) = 4, left++     | 4   |
    | 1    | 2     | 5 + 6 = 11    | no    | right--                        | 4   |
    | 1    | 1     | 5 + 5 = 10    | no    | right--                        | 4   |
    | 1    | 0     | left > right  | -     | stop                           | 4   |

    Where the 4 comes from (left = 0, right = 2):
      nums[left] = 3 is always taken; each of the other right - left = 2
      elements (5 and 6) is taken or not -> 2^2 = 4 subsequences:
        [3], [3, 5], [3, 6], [3, 5, 6]
      The largest element any of them can have is 6, and 3 + 6 = 9 <= 9, so
      all four are valid. left then moves on to 5, which can no longer be
      paired with 6 (5 + 6 = 11 > 9).

    RETURN 4

    ==========================================================================
    Second example: nums = [3, 3, 6, 8], target = 10   (answer = 6)
    ==========================================================================

    | left | right | min + max     | <= 10? | action                       | ans |
    |------|-------|---------------|--------|------------------------------|-----|
    | 0    | 3     | 3 + 8 = 11    | no     | right--                      | 0   |
    | 0    | 2     | 3 + 6 = 9     | yes    | ans += 2^2 = 4, left++       | 4   |
    | 1    | 2     | 3 + 6 = 9     | yes    | ans += 2^1 = 2, left++       | 6   |
    | 2    | 2     | 6 + 6 = 12    | no     | right--                      | 6   |
    | 2    | 1     | left > right  | -      | stop                         | 6   |

    RETURN 6

    ==========================================================================
    Edge cases
    ==========================================================================

      left == right  : one element alone (2^0 = 1 subsequence); counted only
                       if twice its value is <= target
      all too large  : right keeps moving left until left > right, answer 0
      duplicates     : equal values are different indices, so subsequences
                       made of different positions are counted separately
                       (the second example counts [3] twice)
      overflow       : ans and base stay below 10^9 + 7, so every product fits
                       in a long long
*/
