#include <bits/stdc++.h>

#include <iostream>
using namespace std;

// Q: Given an array arr and a list of query indices inds, for every index
//    in inds find how many elements to the RIGHT of it are strictly
//    greater than the element at that index.
//
// Example:
// arr  = {3, 4, 2, 7, 5, 8, 10, 6}
// inds = {0, 5}
// Output: {6, 1}
//   index 0 (value 3)  -> right side {4,2,7,5,8,10,6}, greater than 3:
//                         4,7,5,8,10,6                          -> 6
//   index 5 (value 8)  -> right side {10,6}, greater than 8: 10  -> 1

/*
    Approach: Brute Force Count + Query Lookup

    - For every index i, scan everything to its right and count the
      elements strictly greater than arr[i]. Store the count in ans[i].
    - Once ans[] is filled for ALL indices, each query is just a lookup:
      the answer for index ind is ans[ind].
    - Precomputing for every index (instead of only the queried ones)
      keeps the query step trivial and lets many queries - including
      repeated indices - share the same work.

    Algorithm Steps
    ----------------
    1. Create ans of size n
    2. For each i from 0 to n-1:
         a. count = number of j > i with arr[j] > arr[i]
         b. ans[i] = count
    3. For each ind in inds, append ans[ind] to the result
    4. Return the result

    Time Complexity: O(n^2 + q) - the double loop checks every pair (i, j)
                     with j > i, then each of the q queries is O(1)
    Space Complexity: O(n) - the ans array (plus the O(q) output)

    Note: this is the simple baseline. Faster solutions exist (counting
    while scanning from the right with a Fenwick tree / merge sort over
    coordinate-compressed values gives O(n log n)), but they belong to a
    different topic than the monotonic stack, so they are only mentioned
    here.
*/
vector<int> countGreater(vector<int>& arr, vector<int>& inds) {
  int n = arr.size();
  vector<int> ans(n);

  // count greater elements on the right of every index
  for (int i = 0; i < n; i++) {
    int count = 0;

    for (int j = i + 1; j < n; j++) {
      if (arr[j] > arr[i]) {
        count++;
      }
    }

    ans[i] = count;
  }

  // answer the queries by lookup
  vector<int> res;
  for (int ind : inds) {
    res.push_back(ans[ind]);
  }

  return res;
}

int main() {
  vector<int> arr = {3, 4, 2, 7, 5, 8, 10, 6};
  vector<int> inds = {0, 5};
  cout << "arr = {3, 4, 2, 7, 5, 8, 10, 6}, inds = {0, 5}" << endl;
  cout << "Count of greater on right: ";
  for (int x : countGreater(arr, inds)) cout << x << " ";
  cout << endl;

  arr = {1, 2, 3};
  inds = {0, 1, 2};
  cout << "\narr = {1, 2, 3}, inds = {0, 1, 2}" << endl;
  cout << "Count of greater on right: ";
  for (int x : countGreater(arr, inds)) cout << x << " ";
  cout << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: arr = {3, 4, 2, 7, 5, 8, 10, 6}, inds = {0, 5}
             (answer = {6, 1})
    ======================================================================

    Tracked state:
      i      - the index whose right side is being scanned
      j      - the index being compared against arr[i]
      count  - elements greater than arr[i] found so far
      ans    - greater-on-right count for every index

    ----------------------------------------------------------------------
    PHASE 1: fill ans for every index
    ----------------------------------------------------------------------

    i = 0, arr[0] = 3
      right side   4, 2, 7, 5, 8, 10, 6
      greater?     yes, no, yes, yes, yes, yes, yes   -> count = 6
      ans[0] = 6

    i = 1, arr[1] = 4
      right side   2, 7, 5, 8, 10, 6
      greater?     no, yes, yes, yes, yes, yes        -> count = 5
      ans[1] = 5

    i = 2, arr[2] = 2
      right side   7, 5, 8, 10, 6
      greater?     all yes                            -> count = 5
      ans[2] = 5

    i = 3, arr[3] = 7
      right side   5, 8, 10, 6
      greater?     no, yes, yes, no                   -> count = 2
      ans[3] = 2

    i = 4, arr[4] = 5
      right side   8, 10, 6
      greater?     yes, yes, yes                      -> count = 3
      ans[4] = 3

    i = 5, arr[5] = 8
      right side   10, 6
      greater?     yes, no                            -> count = 1
      ans[5] = 1

    i = 6, arr[6] = 10
      right side   6
      greater?     no                                 -> count = 0
      ans[6] = 0

    i = 7, arr[7] = 6
      right side   (empty - inner loop does not run)  -> count = 0
      ans[7] = 0

    ans = {6, 5, 5, 2, 3, 1, 0, 0}

    ----------------------------------------------------------------------
    PHASE 2: answer the queries
    ----------------------------------------------------------------------

    inds[0] = 0 -> ans[0] = 6
    inds[1] = 5 -> ans[5] = 1

    ----------------------------------------------------------------------
    RETURN {6, 1}

    ======================================================================
    Summary table (phase 1)
    ======================================================================

    | i | arr[i] | right side          | greater count |
    |---|--------|---------------------|---------------|
    | 0 |    3   | 4 2 7 5 8 10 6      |       6       |
    | 1 |    4   | 2 7 5 8 10 6        |       5       |
    | 2 |    2   | 7 5 8 10 6          |       5       |
    | 3 |    7   | 5 8 10 6            |       2       |
    | 4 |    5   | 8 10 6              |       3       |
    | 5 |    8   | 10 6                |       1       |
    | 6 |   10   | 6                   |       0       |
    | 7 |    6   | (none)              |       0       |

    The second main() case, arr = {1, 2, 3}, inds = {0, 1, 2}:
      ans[0] = 2 (2 and 3), ans[1] = 1 (3), ans[2] = 0 (nothing to the
      right) -> Output {2, 1, 0}.

    Step count backing O(n^2):
      the inner loop runs (n-1) + (n-2) + ... + 0 = n(n-1)/2 times in
      total; for n = 8 that is 28 comparisons, growing quadratically with
      n regardless of the query list.
*/
