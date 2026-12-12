#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 239) Given an array of integers nums and a sliding window of
// size k moving from the very left of the array to the very right, return
// the maximum of each window. The window moves one position at a time, so
// there are n - k + 1 windows.
//
// Example:
// nums = {1, 3, -1, -3, 5, 3, 6, 7}, k = 3  ->  {3, 3, 5, 5, 6, 7}
//   window [1, 3, -1]    max 3
//   window [3, -1, -3]   max 3
//   window [-1, -3, 5]   max 5
//   window [-3, 5, 3]    max 5
//   window [5, 3, 6]     max 6
//   window [3, 6, 7]     max 7
// nums = {1}, k = 1  ->  {1}

/*
    Approach: Monotonic deque of indices

    - The brute force scans every window for its maximum: O(n * k). The
      wasted work is rescanning elements that cannot possibly be a maximum.
    - Key observation: if nums[j] <= nums[i] and j < i, then j can NEVER be
      the maximum of any window from now on. Every future window that
      contains j also contains i (i leaves the window later), and i is at
      least as big. So j can be thrown away the moment i arrives.
    - After discarding such elements, what is left - read front to back -
      has DECREASING values. The front is the largest, so it is the maximum
      of the current window.
    - Keep INDICES in the deque, not values: an index tells us when the
      element has slid out of the window (index <= i - k), and the value is
      just nums[index].
    - Two ends, two jobs:
        - front: drop the maximum once it has left the window
        - back:  drop smaller elements that the new one makes useless
      Both need O(1) removal, which is exactly what a deque gives.
    - Popping on '<' keeps equal values in the deque (popping on '<=' would
      also be correct). Either way the front is always a valid maximum.

    Algorithm Steps
    ----------------
    1. For each index i from 0 to n - 1:
       a. If the front index equals i - k, it just slid out of the window:
          pop it from the front.
       b. While the back's value is smaller than nums[i], pop the back -
          those elements can never be a window maximum again.
       c. Push i to the back.
       d. Once the first full window is formed (i >= k - 1), record
          nums[front] as this window's maximum.
    2. Return the recorded maximums.

    Time Complexity: O(n) - every index is pushed once and popped at most
                     once, so all the while loops together do at most n pops
    Space Complexity: O(k) - the deque never holds more than k indices
                      (O(n - k + 1) more for the output)
*/
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
  int n = nums.size();
  deque<int> windowIndices;  // indices; nums[windowIndices] decrease front -> back
  vector<int> windowMaxes;

  for (int i = 0; i < n; ++i) {
    // the current maximum has slid out of the window
    if (!windowIndices.empty() && windowIndices.front() == i - k) {
      windowIndices.pop_front();
    }

    // smaller elements can never be a window maximum once nums[i] is here
    while (!windowIndices.empty() && nums[windowIndices.back()] < nums[i]) {
      windowIndices.pop_back();
    }
    windowIndices.push_back(i);

    // the first full window ends at index k - 1
    if (i >= k - 1) windowMaxes.push_back(nums[windowIndices.front()]);
  }
  return windowMaxes;
}

void printVector(const vector<int>& values) {
  cout << "{";
  for (int i = 0; i < (int)values.size(); ++i) {
    cout << values[i] << (i + 1 < (int)values.size() ? ", " : "");
  }
  cout << "}" << endl;
}

int main() {
  vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};
  cout << "nums = {1, 3, -1, -3, 5, 3, 6, 7}, k = 3" << endl;
  cout << "Window maximums: ";
  printVector(maxSlidingWindow(nums, 3));

  nums = {1};
  cout << "\nnums = {1}, k = 1" << endl;
  cout << "Window maximums: ";
  printVector(maxSlidingWindow(nums, 1));

  nums = {4, 4, 4};
  cout << "\nnums = {4, 4, 4}, k = 2" << endl;
  cout << "Window maximums: ";
  printVector(maxSlidingWindow(nums, 2));

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = {1, 3, -1, -3, 5, 3, 6, 7}, k = 3
             (answer = {3, 3, 5, 5, 6, 7})
    ==========================================================================

      index:   0  1   2   3  4  5  6  7
      value:   1  3  -1  -3  5  3  6  7

    Tracked state:
      deque - windowIndices, front -> back, written as index(value)

    | i | nums[i] | expire (front == i-k?) | pop back (value < nums[i])  | deque after push        | record |
    |---|---------|------------------------|-----------------------------|-------------------------|--------|
    | 0 |    1    | i-k = -3, no           | empty                       | [0(1)]                  |   -    |
    | 1 |    3    | i-k = -2, no           | 1 < 3 -> pop 0              | [1(3)]                  |   -    |
    | 2 |   -1    | i-k = -1, no           | 3 < -1 ? no                 | [1(3), 2(-1)]           |   3    |
    | 3 |   -3    | i-k = 0, front 1, no   | -1 < -3 ? no                | [1(3), 2(-1), 3(-3)]    |   3    |
    | 4 |    5    | i-k = 1, front 1 -> pop| -3 < 5 pop 3, -1 < 5 pop 2  | [4(5)]                  |   5    |
    | 5 |    3    | i-k = 2, front 4, no   | 5 < 3 ? no                  | [4(5), 5(3)]            |   5    |
    | 6 |    6    | i-k = 3, front 4, no   | 3 < 6 pop 5, 5 < 6 pop 4    | [6(6)]                  |   6    |
    | 7 |    7    | i-k = 4, front 6, no   | 6 < 7 pop 6                 | [7(7)]                  |   7    |

    RETURN {3, 3, 5, 5, 6, 7}

    Notice at i = 4: index 1 (value 3) is dropped from the FRONT because it
    left the window, and indices 3 and 2 are dropped from the BACK because
    5 beats them. Both ends are used in the same step.

    ==========================================================================
    DRY RUN 2: nums = {4, 4, 4}, k = 2   (duplicates, answer = {4, 4})
    ==========================================================================

    i = 0: empty                     push        deque = [0(4)]
    i = 1: front 0 == -1 ? no        4 < 4 ? no  deque = [0(4), 1(4)]   record 4
    i = 2: front 0 == 0  -> pop      4 < 4 ? no  deque = [1(4), 2(4)]   record 4

    RETURN {4, 4}

    Equal values stay in the deque (we pop only on '<'), and because the
    deque holds INDICES, expiry still removes exactly the element that left
    the window - index 0 - not "some 4". Storing values instead would make
    it impossible to tell which 4 has expired.

    Step count backing O(n):
      8 pushes and 7 pops in dry run 1 - every index enters once and leaves
      at most once, so the inner while loop is O(n) over the whole run, not
      O(k) per step.
*/
