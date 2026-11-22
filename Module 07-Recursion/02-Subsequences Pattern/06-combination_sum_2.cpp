#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 40) Given a collection of candidate numbers (candidates, which
// MAY contain duplicates) and a target number, find all UNIQUE combinations in
// candidates where the chosen numbers sum to target. Each number in candidates
// may be used AT MOST ONCE in a combination. The solution set must not contain
// duplicate combinations; the combinations may be returned in any order.
//
// Example:
// candidates = [10, 1, 2, 7, 6, 1, 5], target = 8
//     ->  [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
// candidates = [2, 5, 2, 1, 2], target = 5
//     ->  [[1, 2, 2], [5]]
// candidates = [2, 2, 2], target = 4
//     ->  [[2, 2]]            (three 2s, but only ONE distinct combination)

/*
    Approach: Sort, then backtrack - each element at most once, and never start
              the same value twice at the same position of a combination

    - solve(ind, curr, sum) extends curr (total sum) using candidates from
      index ind onward, exactly like Combination Sum, with two differences.
    - Difference 1 - each element is used at most once: the recursive call
      passes i + 1, not i, so the next level starts AFTER the element just
      taken.
    - Difference 2 - no duplicate combinations: the array may hold equal values
      (the two 1s in the first example), and choosing "the first 1" or "the
      second 1" for the same position would give the same combination twice.
      Sorting puts equal values next to each other, and then
        if (i > ind && arr[i] == arr[i - 1]) continue;
      skips a value whose twin has just been tried at this same level.
    - Why `i > ind` and not just `i > 0`: i == ind is the FIRST candidate tried
      at this level, so it is never a repeat for this level. That lets a
      combination use two equal values on DIFFERENT levels, e.g. [1, 1, 6]: the
      first 1 is chosen at level 1, and at level 2 the second 1 sits at index
      ind (= i), so it is allowed.
    - Pruning: the array is sorted, so if sum + arr[i] > target every later
      candidate also overshoots and the loop can break. That makes a separate
      "sum > target -> return" check unnecessary, since a call that would
      overshoot is never made.
    - Sorting reorders the caller's array in place; copy it first if the
      original order must be kept.
    - Alternative: count each distinct value and choose how many copies (0..cnt)
      of it to take; same result, different bookkeeping.

    Algorithm Steps
    ----------------
    1. Sort the candidates.
    2. Call solve(ind = 0, curr = [], sum = 0).
    3. If sum == target, add a copy of curr to the result and return.
    4. For i from ind to n - 1:
         a. If i > ind and arr[i] == arr[i - 1], continue (duplicate at this
            level).
         b. If sum + arr[i] > target, break (all later candidates are larger).
         c. Append arr[i] to curr.
         d. solve(i + 1, curr, sum + arr[i])   (i + 1: use it only once).
         e. Remove the last element of curr.
    5. Return the result.

    Time Complexity: O(n log n + 2^n) - the sort plus, in the worst case, every
                      subset of the array is explored (each element is taken or
                      not); copying a found combination costs up to O(n).
    Space Complexity: O(n) - recursion depth and the length of curr (not
                      counting the output).
*/
void solve(vector<vector<int>>& res, vector<int>& arr, int k, int ind,
           vector<int>& curr, int sum) {
  // the numbers chosen so far add up to the target
  if (sum == k) {
    res.push_back(curr);
    return;
  }

  for (int i = ind; i < (int)arr.size(); ++i) {
    // same value already tried as the choice at this position: skip it
    if (i > ind && arr[i] == arr[i - 1]) continue;

    // sorted: arr[i] overshoots, so every later candidate overshoots too
    if (sum + arr[i] > k) break;

    curr.push_back(arr[i]);                         // choose arr[i]
    solve(res, arr, k, i + 1, curr, sum + arr[i]);  // i + 1: use it only once
    curr.pop_back();                                // undo
  }
}

vector<vector<int>> combinationSum2(vector<int>& arr, int k) {
  vector<vector<int>> res;
  vector<int> curr;
  sort(begin(arr), end(arr));  // equal values must be adjacent
  solve(res, arr, k, 0, curr, 0);
  return res;
}

int main() {
  vector<pair<vector<int>, int>> tests = {{{10, 1, 2, 7, 6, 1, 5}, 8},
                                          {{2, 5, 2, 1, 2}, 5},
                                          {{2, 2, 2}, 4}};

  for (auto& [arr, k] : tests) {
    vector<int> input = arr;  // combinationSum2 sorts its argument in place
    vector<vector<int>> res = combinationSum2(arr, k);

    cout << "candidates = [";
    for (size_t i = 0; i < input.size(); ++i) {
      cout << input[i] << (i + 1 < input.size() ? ", " : "");
    }
    cout << "], target = " << k << "  ->  [";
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
    DRY RUN: candidates = [10, 1, 2, 7, 6, 1, 5], target = 8
             (answer = [[1,1,6], [1,2,5], [1,7], [2,6]])
    ==========================================================================

    Sorted: index 0  1  2  3  4  5   6
            value 1  1  2  5  6  7  10

    Each call is solve(ind, curr, sum). Duplicate skips and breaks are marked.

    | curr       | sum | ind | what happens                                      |
    |------------|-----|-----|---------------------------------------------------|
    | []         | 0   | 0   | i=0 (1) -> [1]                                    |
    | [1]        | 1   | 1   | i=1 (1): i == ind, allowed -> [1,1]               |
    | [1,1]      | 2   | 2   | i=2 (2) -> [1,1,2]; i=3 (5) -> [1,1,5];           |
    |            |     |     | i=4 (6): 2+6 = 8 -> [1,1,6]; i=5 (7): 9 -> BREAK  |
    | [1,1,2]    | 4   | 3   | i=3 (5): 4+5 = 9 > 8 -> BREAK                     |
    | [1,1,5]    | 7   | 4   | i=4 (6): 7+6 = 13 > 8 -> BREAK                    |
    | [1,1,6]    | 8   | 5   | sum == 8 -> SAVE [1, 1, 6]                        |
    | [1]        | 1   | 1   | i=2 (2) -> [1,2]; i=3 (5) -> [1,5]; i=4 (6) ->    |
    |            |     |     | [1,6]; i=5 (7): 1+7 = 8 -> [1,7]; i=6: BREAK      |
    | [1,2]      | 3   | 3   | i=3 (5): 3+5 = 8 -> [1,2,5]; i=4 (6): 9 -> BREAK  |
    | [1,2,5]    | 8   | 4   | sum == 8 -> SAVE [1, 2, 5]                        |
    | [1,5],[1,6]| 6,7 | -   | next candidate overshoots -> BREAK, nothing saved |
    | [1,7]      | 8   | 6   | sum == 8 -> SAVE [1, 7]                           |
    | []         | 0   | 0   | i=1 (1): i > ind and arr[1] == arr[0] -> SKIP     |
    |            |     |     | (starting with the second 1 repeats the subtree   |
    |            |     |     | of the first 1)                                   |
    |            |     |     | i=2 (2) -> [2]                                    |
    | [2]        | 2   | 3   | i=3 (5) -> [2,5]; i=4 (6): 2+6 = 8 -> [2,6];      |
    |            |     |     | i=5 (7): 9 -> BREAK                               |
    | [2,6]      | 8   | 5   | sum == 8 -> SAVE [2, 6]                           |
    | []         | 0   | 0   | i=3 (5), i=4 (6), i=5 (7) give no solution;       |
    |            |     |     | i=6 (10): 0+10 > 8 -> BREAK                       |

    RETURN  ->  [[1,1,6], [1,2,5], [1,7], [2,6]]

    Why the skip is correct: at the root, i=0 already explored every
    combination that starts with a 1 - including ones that use BOTH 1s. Starting
    at the second 1 could only rebuild a subset of those, so it is dropped.

    ==========================================================================
    Edge cases
    ==========================================================================

      all equal values : [2, 2, 2], target 4 -> [2] taken at i=0, then at the
                         next level i == ind takes the second 2 -> [2, 2] saved;
                         the third 2 at that level has i > ind and equals
                         arr[i - 1], so it is skipped. Result: [[2, 2]]
      no combination   : every path overshoots or runs out of elements, so the
                         result stays empty
      each element once: the recursion uses i + 1, so [1, 7] cannot reuse the 7
      target = 0       : sum == 0 on the first call, so [[]] is returned; the
                         problem guarantees target >= 1
*/
