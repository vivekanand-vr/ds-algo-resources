#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 90) Given an integer array nums that MAY contain duplicates,
// return all possible subsets (the power set). The solution set must not
// contain duplicate subsets. The subsets may be returned in any order.
//
// Example:
// nums = [1, 2, 2]        ->  [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
// nums = [0]              ->  [[], [0]]
// nums = [4, 4, 4, 1, 4]  ->  [[], [1], [1, 4], [1, 4, 4], [1, 4, 4, 4],
//                              [1, 4, 4, 4, 4], [4], [4, 4], [4, 4, 4],
//                              [4, 4, 4, 4]]

/*
    Approach: Sort, then backtrack - every path is a subset, and never start the
              same value twice at the same position of a subset

    - Sort nums so equal values are adjacent.
    - solve(ind, curr) first records curr as a subset: EVERY node of the
      recursion is a valid subset, not just the leaves. Then it extends curr
      with each candidate arr[i] for i = ind .. n - 1 (append, recurse with
      i + 1, remove), so each element is used at most once and subsets are built
      in index order.
    - Without duplicates this already gives the power set exactly once. With
      duplicates, choosing "the first 2" or "the second 2" as the next element
      of the same subset would give the same subset twice (both [1, 2]).
      The line
        if (i > ind && arr[i] == arr[i - 1]) continue;
      skips a value whose twin has just been tried at this same level.
    - Why `i > ind` and not just `i > 0`: i == ind is the FIRST value tried at
      this level, so it is not a repeat for this level. That lets a subset use
      several equal values on DIFFERENT levels, e.g. [2, 2]: the first 2 is
      taken at one level, and at the next level the second 2 sits at index ind
      (= i), so it is allowed.
    - This is the same duplicate-skipping rule as Combination Sum II; here there
      is no target, so there is nothing to stop early.
    - Sorting reorders the caller's array in place; copy it first if the
      original order must be kept.
    - Alternative: for each DISTINCT value choose how many copies (0 .. count)
      to take; same result, different bookkeeping.

    Algorithm Steps
    ----------------
    1. Sort nums.
    2. Call solve(ind = 0, curr = []).
    3. Add a copy of curr to the result.
    4. For i from ind to n - 1:
         a. If i > ind and arr[i] == arr[i - 1], continue (duplicate at this
            level).
         b. Append arr[i] to curr.
         c. solve(i + 1, curr)   (i + 1: each element is used at most once).
         d. Remove the last element of curr.
    5. Return the result.

    Time Complexity: O(n * 2^n) - there are up to 2^n subsets, and each one is
                      copied into the result in O(n); the sort adds n log n.
    Space Complexity: O(n) - recursion depth and the length of curr (not
                      counting the output).
*/
void solve(vector<int>& arr, vector<vector<int>>& res, vector<int>& curr,
           int ind) {
  res.push_back(curr);  // every path from the root is a valid subset

  for (int i = ind; i < (int)arr.size(); ++i) {
    // same value already tried as the next element at this position: skip it
    if (i > ind && arr[i] == arr[i - 1]) continue;

    curr.push_back(arr[i]);            // choose arr[i]
    solve(arr, res, curr, i + 1);      // i + 1: use it only once
    curr.pop_back();                   // undo
  }
}

vector<vector<int>> subsetsWithDup(vector<int>& nums) {
  vector<vector<int>> res;
  vector<int> curr;
  sort(begin(nums), end(nums));  // equal values must be adjacent
  solve(nums, res, curr, 0);
  return res;
}

int main() {
  vector<vector<int>> tests = {{1, 2, 2}, {0}, {4, 4, 4, 1, 4}};

  for (auto& nums : tests) {
    vector<int> input = nums;  // subsetsWithDup sorts its argument in place
    vector<vector<int>> res = subsetsWithDup(nums);

    cout << "nums = [";
    for (size_t i = 0; i < input.size(); ++i) {
      cout << input[i] << (i + 1 < input.size() ? ", " : "");
    }
    cout << "]  ->  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << "[";
      for (size_t j = 0; j < res[i].size(); ++j) {
        cout << res[i][j] << (j + 1 < res[i].size() ? ", " : "");
      }
      cout << "]" << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = [1, 2, 2]
             (answer = [[], [1], [1,2], [1,2,2], [2], [2,2]])
    ==========================================================================

    Already sorted: index 0 1 2 -> values 1 2 2

    Each call is solve(ind, curr). It saves curr first, then loops over
    i = ind .. 2.

    | call            | saves     | loop                                      |
    |-----------------|-----------|-------------------------------------------|
    | ind=0, []       | []        | i=0 (1) -> go into [1]                    |
    | ind=1, [1]      | [1]       | i=1 (2) -> go into [1,2]                  |
    | ind=2, [1,2]    | [1,2]     | i=2 (2): i == ind, allowed -> [1,2,2]     |
    | ind=3, [1,2,2]  | [1,2,2]   | loop does not run (ind == n)              |
    | ind=1, [1] cont.|           | i=2 (2): i > ind and arr[2] == arr[1]     |
    |                 |           | -> SKIP (would repeat [1,2])              |
    | ind=0, [] cont. |           | i=1 (2): arr[1] != arr[0] -> go into [2]  |
    | ind=2, [2]      | [2]       | i=2 (2): i == ind, allowed -> [2,2]       |
    | ind=3, [2,2]    | [2,2]     | loop does not run                         |
    | ind=0, [] cont. |           | i=2 (2): i > ind and arr[2] == arr[1]     |
    |                 |           | -> SKIP (would repeat [2])                |

    RETURN  ->  [[], [1], [1,2], [1,2,2], [2], [2,2]]   (6 distinct subsets)

    Without the skip the second 2 would also start [1, 2] and [2], giving
    [1,2] and [2] twice (8 subsets in total).

    ==========================================================================
    Edge cases
    ==========================================================================

      single element : [0] -> [[], [0]]
      all equal      : [4, 4, 4] -> [[], [4], [4,4], [4,4,4]] - one subset per
                       size, because only the first copy at each level is used
      empty nums     : only the root call runs, result = [[]]
      always included: the empty subset [] is the first result, since the root
                       call saves curr before extending it
*/
