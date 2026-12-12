#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2104) The range of a subarray is the difference between its
// largest and smallest element. Given an integer array nums, return the sum
// of the ranges of all its subarrays.
//
// Example:
// nums = {1, 2, 3}  ->  4
//   [1]=0  [2]=0  [3]=0  [1,2]=1  [2,3]=1  [1,2,3]=2          sum = 4
// nums = {1, 3, 3}  ->  4
// nums = {4, -2, -3, 4, 1}  ->  59

/*
    Approach: Sum of all maximums - sum of all minimums (monotonic stack)

    - Sum of ranges = sum of (max - min) over all subarrays
                    = (sum of subarray maximums) - (sum of subarray minimums),
      so the problem splits into two independent sums.
    - Each sum uses the same idea as Sum of Subarray Minimums (06): an element
      arr[i] is the min (or max) of leftSpan * rightSpan subarrays, where the
      spans come from the nearest smaller (or greater) element on each side,
      found with a monotonic stack. Its contribution is
      arr[i] * leftSpan * rightSpan.
    - Ties: the left bound stops at an EQUAL element, the right bound does not,
      so a subarray with equal extremes is counted once, by the leftmost one.
        mins: prev smaller-or-equal (<=), next strictly smaller (<)
        maxs: prev greater-or-equal (>=), next strictly greater (>)
    - No modulo: this problem asks for the exact sum. Taking % MOD on the
      contributions (as in 06) and then subtracting the two sums gives wrong
      answers, because (a % M) - (b % M) is not (a - b) % M for sums that
      differ in size, and the reduced values are no longer comparable. Plain
      long long is enough: at most n^2 / 2 subarrays, each range up to
      2 * 10^9, so the total stays below about 10^15 for n <= 1000.
    - Everything is accumulated in long long. The product
      arr[i] * leftSpan * rightSpan is computed in long long, never in int.

    Algorithm Steps
    ----------------
    1. Build prev/next smaller bounds and prev/next greater bounds with four
       monotonic-stack passes.
    2. sumMins = sum of arr[i] * (i - prevSmaller[i]) * (nextSmaller[i] - i)
    3. sumMaxs = sum of arr[i] * (i - prevGreater[i]) * (nextGreater[i] - i)
    4. Return sumMaxs - sumMins.

    Time Complexity: O(n) - four stack passes and two summing passes
    Space Complexity: O(n) - the bound arrays and the stack
*/
vector<int> prevSmallerOrEqual(vector<int>& arr) {
  int n = arr.size();
  vector<int> prevIndex(n);
  stack<int> stk;

  for (int i = 0; i < n; ++i) {
    while (!stk.empty() && arr[stk.top()] > arr[i]) stk.pop();
    prevIndex[i] = stk.empty() ? -1 : stk.top();
    stk.push(i);
  }
  return prevIndex;
}

vector<int> nextSmaller(vector<int>& arr) {
  int n = arr.size();
  vector<int> nextIndex(n);
  stack<int> stk;

  for (int i = n - 1; i >= 0; --i) {
    while (!stk.empty() && arr[stk.top()] >= arr[i]) stk.pop();
    nextIndex[i] = stk.empty() ? n : stk.top();
    stk.push(i);
  }
  return nextIndex;
}

vector<int> prevGreaterOrEqual(vector<int>& arr) {
  int n = arr.size();
  vector<int> prevIndex(n);
  stack<int> stk;

  for (int i = 0; i < n; ++i) {
    while (!stk.empty() && arr[stk.top()] < arr[i]) stk.pop();
    prevIndex[i] = stk.empty() ? -1 : stk.top();
    stk.push(i);
  }
  return prevIndex;
}

vector<int> nextGreater(vector<int>& arr) {
  int n = arr.size();
  vector<int> nextIndex(n);
  stack<int> stk;

  for (int i = n - 1; i >= 0; --i) {
    while (!stk.empty() && arr[stk.top()] <= arr[i]) stk.pop();
    nextIndex[i] = stk.empty() ? n : stk.top();
    stk.push(i);
  }
  return nextIndex;
}

long long sumOfMins(vector<int>& arr) {
  int n = arr.size();
  vector<int> prevIndex = prevSmallerOrEqual(arr);
  vector<int> nextIndex = nextSmaller(arr);
  long long total = 0;

  for (int i = 0; i < n; ++i) {
    long long leftSpan = i - prevIndex[i];
    long long rightSpan = nextIndex[i] - i;
    total += arr[i] * leftSpan * rightSpan;  // arr[i] is the min of this many subarrays
  }
  return total;
}

long long sumOfMaxs(vector<int>& arr) {
  int n = arr.size();
  vector<int> prevIndex = prevGreaterOrEqual(arr);
  vector<int> nextIndex = nextGreater(arr);
  long long total = 0;

  for (int i = 0; i < n; ++i) {
    long long leftSpan = i - prevIndex[i];
    long long rightSpan = nextIndex[i] - i;
    total += arr[i] * leftSpan * rightSpan;  // arr[i] is the max of this many subarrays
  }
  return total;
}

long long subArrayRanges(vector<int>& nums) {
  return sumOfMaxs(nums) - sumOfMins(nums);
}

int main() {
  vector<vector<int>> tests = {{1, 2, 3}, {1, 3, 3}, {4, -2, -3, 4, 1}};

  for (vector<int>& nums : tests) {
    cout << "nums = {";
    for (int i = 0; i < (int)nums.size(); ++i) {
      cout << nums[i] << (i + 1 < (int)nums.size() ? ", " : "");
    }
    cout << "}  ->  " << subArrayRanges(nums) << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = {1, 2, 3}   (n = 3, answer = 4)
    ==========================================================================

      index:   0  1  2
      value:   1  2  3

    --------------------------------------------------------------------------
    PHASE 1: sum of minimums
    --------------------------------------------------------------------------
    prevSmallerOrEqual = {-1, 0, 1}      nextSmaller = {3, 3, 3}

    | i | nums[i] | leftSpan | rightSpan | count | nums[i] * count | running |
    |---|---------|----------|-----------|-------|-----------------|---------|
    | 0 |    1    | 0-(-1)=1 |  3-0 = 3  |   3   |        3        |    3    |
    | 1 |    2    |  1-0 = 1 |  3-1 = 2  |   2   |        4        |    7    |
    | 2 |    3    |  2-1 = 1 |  3-2 = 1  |   1   |        3        |   10    |

    sumOfMins = 10     check: mins of the 6 subarrays = 1+2+3+1+2+1 = 10

    --------------------------------------------------------------------------
    PHASE 2: sum of maximums
    --------------------------------------------------------------------------
    prevGreaterOrEqual = {-1, -1, -1}    nextGreater = {1, 2, 3}

    | i | nums[i] | leftSpan | rightSpan | count | nums[i] * count | running |
    |---|---------|----------|-----------|-------|-----------------|---------|
    | 0 |    1    | 0-(-1)=1 |  1-0 = 1  |   1   |        1        |    1    |
    | 1 |    2    | 1-(-1)=2 |  2-1 = 1  |   2   |        4        |    5    |
    | 2 |    3    | 2-(-1)=3 |  3-2 = 1  |   3   |        9        |   14    |

    sumOfMaxs = 14     check: maxs of the 6 subarrays = 1+2+3+2+3+3 = 14

    --------------------------------------------------------------------------
    RETURN 14 - 10 = 4

    ==========================================================================
    Notes
    ==========================================================================

    Duplicates, nums = {1, 3, 3} (answer 4):
      sumOfMins = 1+3+3+1+3+1 = 12, sumOfMaxs = 1+3+3+3+3+3 = 16, 16 - 12 = 4.
      The subarray [3,3] has max 3 and min 3, and is counted ONCE in each sum
      because the left bound stops at an equal element, so only the left 3
      claims it.

    Why long long and no modulo:
      the answer is not asked modulo anything. Reducing each contribution with
      % (10^9 + 7) before subtracting corrupts the difference, giving wrong
      answers on larger inputs. With n <= 1000 and |values| <= 10^9 the true
      sum fits in long long (about 10^15 at most), so it is kept exact.
      arr[i] * leftSpan * rightSpan is evaluated left to right and arr[i] is
      an int, but leftSpan is long long, so the product is long long.
*/
