#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given an array arr of integers, return the sum of every
// subset of arr (the empty subset has sum 0). There are 2^n subsets, so the
// result has 2^n sums; equal sums coming from different subsets are all kept.
// The sums may be returned in any order.
//
// Example (shown here in the order this solution produces them):
// arr = [2, 3]     ->  [5, 2, 3, 0]
// arr = [1, 2, 3]  ->  [6, 3, 4, 1, 5, 2, 3, 0]
// arr = [1]        ->  [1, 0]

/*
    Approach: Recursion - for every element choose to TAKE it or SKIP it, and
              record the sum when all elements are decided

    - Every subset is produced by deciding, for each element from left to right,
      whether it is in or out. solve(ind, sum) handles arr[ind], where sum is
      the total of the elements taken so far:
        include : solve(ind + 1, sum + arr[ind])
        exclude : solve(ind + 1, sum)
    - Base case: ind == n means every element has been decided. sum is then the
      sum of one complete subset - add it to the result.
    - Each of the n elements has two choices, so the recursion tree has exactly
      2^n leaves, one per subset: 2^n sums are recorded (the all-skipped path
      gives the empty subset, sum 0).
    - Passing sum by value carries the running total down the recursion, so
      there is no need to store the subset itself or to undo anything.
    - The sums come out in "include first" order. If a sorted answer is needed,
      sort the result afterwards (O(2^n * n) for 2^n values).
    - Alternative: iterate instead of recursing - start with sums = {0} and,
      for each element x, append (every existing sum + x). Same 2^n results,
      no recursion stack.

    Algorithm Steps
    ----------------
    1. Call solve(arr, sum = 0, ind = 0, res).
    2. If ind == n, add sum to res and return.
    3. solve(arr, sum + arr[ind], ind + 1, res)   (take arr[ind]).
    4. solve(arr, sum, ind + 1, res)              (skip arr[ind]).
    5. Return res.

    Time Complexity: O(2^n) - the recursion tree has 2^n leaves and 2^(n+1) - 1
                      nodes, each doing O(1) work.
    Space Complexity: O(n) - recursion depth, not counting the output list of
                      2^n sums.
*/
void solve(vector<int>& arr, int sum, int ind, vector<int>& res) {
  int n = arr.size();

  // every element is decided: sum is the total of one complete subset
  if (ind == n) {
    res.push_back(sum);
    return;
  }

  solve(arr, sum + arr[ind], ind + 1, res);  // take arr[ind]
  solve(arr, sum, ind + 1, res);             // skip arr[ind]
}

vector<int> subsetSums(vector<int>& arr) {
  vector<int> res;
  solve(arr, 0, 0, res);
  return res;
}

int main() {
  vector<vector<int>> tests = {{2, 3}, {1, 2, 3}, {1}};

  for (auto& arr : tests) {
    vector<int> res = subsetSums(arr);

    cout << "arr = [";
    for (size_t i = 0; i < arr.size(); ++i) {
      cout << arr[i] << (i + 1 < arr.size() ? ", " : "");
    }
    cout << "]  ->  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << res[i] << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = [1, 2, 3]   (answer = [6, 3, 4, 1, 5, 2, 3, 0])
    ==========================================================================

    Each node is solve(ind, sum). "take" is explored before "skip".

                                    (0, 0)
                    take 1 /                      \ skip 1
                       (1, 1)                        (1, 0)
              take 2 /       \ skip 2         take 2 /       \ skip 2
                (2, 3)        (2, 1)            (2, 2)        (2, 0)
          take 3 /  \ skip 3  take 3 / \ skip 3 take 3 / \ skip 3 take 3 / \ skip 3
          (3, 6) (3, 3)      (3, 4) (3, 1)     (3, 5) (3, 2)    (3, 3) (3, 0)

    Leaves (ind == 3) in the order they are reached, with their subsets:
    --------------------------------------------------------------------------
    | leaf   | subset taken | sum recorded |
    |--------|--------------|--------------|
    | (3, 6) | {1, 2, 3}    | 6            |
    | (3, 3) | {1, 2}       | 3            |
    | (3, 4) | {1, 3}       | 4            |
    | (3, 1) | {1}          | 1            |
    | (3, 5) | {2, 3}       | 5            |
    | (3, 2) | {2}          | 2            |
    | (3, 3) | {3}          | 3            |
    | (3, 0) | {}           | 0            |

    RETURN  ->  [6, 3, 4, 1, 5, 2, 3, 0]   (8 = 2^3 sums)

    Note that 3 appears twice: {1, 2} and {3} are different subsets with the
    same sum, and both are kept.

    ==========================================================================
    Edge cases
    ==========================================================================

      empty arr     : ind == n at once, so res = [0] (the empty subset)
      single element: [1] -> [1, 0]
      duplicates    : equal values give equal sums from different subsets,
                      all of them are returned (the result always has 2^n
                      entries)
      overflow      : large values with large n can exceed int; use long long
                      for sums if the constraints allow it
*/
