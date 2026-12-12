#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 907) Given an array of integers arr, find the sum of min(b)
// over every contiguous subarray b of arr. Since the answer can be large,
// return it modulo 1e9 + 7.
//
// Example:
// arr = {3, 1, 2, 4}  ->  17
//   subarrays and their minimums:
//   [3]=3  [1]=1  [2]=2  [4]=4  [3,1]=1  [1,2]=1  [2,4]=2
//   [3,1,2]=1  [1,2,4]=1  [3,1,2,4]=1          sum = 17
// arr = {11, 81, 94, 43, 3}  ->  444

/*
    Approach: Count the subarrays each element is the minimum of
    (monotonic stack)

    - The brute force enumerates all O(n^2) subarrays and finds each minimum.
      Flip the question: for each element arr[i], in HOW MANY subarrays is it
      the minimum? Its contribution to the answer is then
      arr[i] * (number of such subarrays).
    - arr[i] is the minimum of a subarray exactly when the subarray stays
      inside the stretch of elements that are not smaller than arr[i]. That
      stretch is bounded by:
        - prevSmaller[i]: index of the nearest element to the LEFT that is
          smaller (or equal), or -1 if there is none
        - nextSmaller[i]: index of the nearest element to the RIGHT that is
          strictly smaller, or n if there is none
    - A subarray owned by i picks its start from the leftSpan = i - prev
      positions (prev + 1 ... i) and its end from the rightSpan = next - i
      positions (i ... next - 1), independently, so there are
      leftSpan * rightSpan of them.
    - Ties need a rule, or equal elements would each claim the same subarray
      and it would be counted twice (or never). The two sides use DIFFERENT
      comparisons: the left bound stops at an equal element (<=), the right
      bound does not (<). So in a subarray holding several equal minimums,
      only the LEFTMOST one owns it: for it nothing equal lies to the left
      inside the subarray, while an equal element further right is allowed.
      Using the same strict comparison on both sides would count the subarray
      once per equal minimum.
    - Both bounds come from a monotonic stack of indices, in O(n) each (every
      index is pushed and popped at most once).
    - The count can reach about n^2 / 4 and is multiplied by arr[i], so the
      product is done in long long and reduced modulo 1e9 + 7 at each step.
      Multiplying two ints first (leftSpan * rightSpan) would be an int
      multiplication, so one factor is cast to long long before multiplying.

    Algorithm Steps
    ----------------
    1. Compute prevSmallerOrEqual[i] for every i with a left-to-right stack:
       pop while arr[top] > arr[i]; the answer is the new top, or -1 if the
       stack is empty. Then push i.
    2. Compute nextSmaller[i] for every i with a right-to-left stack:
       pop while arr[top] >= arr[i]; the answer is the new top, or n if the
       stack is empty. Then push i.
    3. For each i: leftSpan = i - prevSmallerOrEqual[i],
       rightSpan = nextSmaller[i] - i, and add
       arr[i] * leftSpan * rightSpan to the total, modulo 1e9 + 7.
    4. Return the total.

    Time Complexity: O(n) - two stack passes and one summing pass, each
                     index pushed and popped at most once
    Space Complexity: O(n) - the two bound arrays and the stack
*/
vector<int> prevSmallerOrEqual(vector<int>& arr) {
  int n = arr.size();
  vector<int> prevIndex(n);
  stack<int> stk;  // indices; values arr[stk] increase from bottom to top

  for (int i = 0; i < n; ++i) {
    // strictly greater elements cannot bound i from the left; an equal one can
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
    // equal elements are popped too: only a STRICTLY smaller one bounds i
    while (!stk.empty() && arr[stk.top()] >= arr[i]) stk.pop();

    nextIndex[i] = stk.empty() ? n : stk.top();
    stk.push(i);
  }
  return nextIndex;
}

int sumSubarrayMins(vector<int>& arr) {
  int n = arr.size();
  const int MOD = 1e9 + 7;
  long long total = 0;

  vector<int> prevIndex = prevSmallerOrEqual(arr);
  vector<int> nextIndex = nextSmaller(arr);

  for (int i = 0; i < n; ++i) {
    long long leftSpan = i - prevIndex[i];   // choices for the subarray start
    long long rightSpan = nextIndex[i] - i;  // choices for the subarray end

    long long subarrayCount = leftSpan * rightSpan;  // subarrays where arr[i] is the minimum
    total = (total + subarrayCount % MOD * arr[i]) % MOD;
  }
  return (int)total;
}

int main() {
  vector<int> arr = {3, 1, 2, 4};
  cout << "arr = {3, 1, 2, 4}" << endl;
  cout << "Sum of subarray minimums: " << sumSubarrayMins(arr) << endl;

  arr = {11, 81, 94, 43, 3};
  cout << "\narr = {11, 81, 94, 43, 3}" << endl;
  cout << "Sum of subarray minimums: " << sumSubarrayMins(arr) << endl;

  arr = {2, 2};
  cout << "\narr = {2, 2}" << endl;
  cout << "Sum of subarray minimums: " << sumSubarrayMins(arr) << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = {3, 1, 2, 4}   (n = 4, answer = 17)
    ==========================================================================

      index:   0  1  2  3
      value:   3  1  2  4

    Tracked state:
      stk       - stack of indices, written bottom -> top
      prevIndex - nearest index to the left with value <= arr[i], else -1
      nextIndex - nearest index to the right with value <  arr[i], else n

    --------------------------------------------------------------------------
    PHASE 1: prevSmallerOrEqual, left to right
    --------------------------------------------------------------------------

    i = 0, arr[0] = 3    stack empty            -> prevIndex[0] = -1
                         push                      stk = [0]
    i = 1, arr[1] = 1    arr[0]=3 > 1 -> pop       stk = []
                         stack empty            -> prevIndex[1] = -1
                         push                      stk = [1]
    i = 2, arr[2] = 2    arr[1]=1 > 2 ? no      -> prevIndex[2] = 1
                         push                      stk = [1, 2]
    i = 3, arr[3] = 4    arr[2]=2 > 4 ? no      -> prevIndex[3] = 2
                         push                      stk = [1, 2, 3]

    prevIndex = {-1, -1, 1, 2}

    --------------------------------------------------------------------------
    PHASE 2: nextSmaller, right to left
    --------------------------------------------------------------------------

    i = 3, arr[3] = 4    stack empty            -> nextIndex[3] = 4 (= n)
                         push                      stk = [3]
    i = 2, arr[2] = 2    arr[3]=4 >= 2 -> pop      stk = []
                         stack empty            -> nextIndex[2] = 4
                         push                      stk = [2]
    i = 1, arr[1] = 1    arr[2]=2 >= 1 -> pop      stk = []
                         stack empty            -> nextIndex[1] = 4
                         push                      stk = [1]
    i = 0, arr[0] = 3    arr[1]=1 >= 3 ? no     -> nextIndex[0] = 1
                         push                      stk = [1, 0]

    nextIndex = {1, 4, 4, 4}

    --------------------------------------------------------------------------
    PHASE 3: contributions
    --------------------------------------------------------------------------

    | i | arr[i] | leftSpan = i - prev | rightSpan = next - i | count | arr[i] * count | running total |
    |---|--------|---------------------|----------------------|-------|-----------------|---------------|
    | 0 |   3    |    0 - (-1) = 1     |       1 - 0 = 1      |   1   |        3        |       3       |
    | 1 |   1    |    1 - (-1) = 2     |       4 - 1 = 3      |   6   |        6        |       9       |
    | 2 |   2    |       2 - 1 = 1     |       4 - 2 = 2      |   2   |        4        |      13       |
    | 3 |   4    |       3 - 2 = 1     |       4 - 3 = 1      |   1   |        4        |      17       |

    RETURN 17

    Check on i = 1 (value 1, count 6): it is the minimum of every subarray
    that contains it, since nothing smaller exists anywhere:
      starts {0, 1} x ends {1, 2, 3} = [3,1] [3,1,2] [3,1,2,4] [1] [1,2] [1,2,4]
      -> 6 subarrays, each with minimum 1 -> contributes 6.

    ==========================================================================
    DRY RUN 2: arr = {2, 2}   (duplicates, answer = 6)
    ==========================================================================

    prevIndex: i=0 -> -1 ; i=1 -> arr[0]=2 > 2 ? no, so prevIndex[1] = 0
    nextIndex: i=1 -> n = 2 ; i=0 -> arr[1]=2 >= 2 pop, stack empty -> 2

    i = 0: leftSpan = 1, rightSpan = 2 -> 2 subarrays ([2], [2,2]) -> 2 * 2 = 4
    i = 1: leftSpan = 1, rightSpan = 1 -> 1 subarray  ([2])        -> 1 * 2 = 2

    RETURN 6        subarrays [2] [2] [2,2] each have minimum 2 -> 3 * 2 = 6

    The subarray [2,2] is claimed ONLY by the left 2. Index 1 cannot
    reach back to index 0 because the left bound stops at an equal element.

    Why the tie-break matters:
      with strict comparisons on both sides, prevIndex[1] would be -1 and
      the right 2 would also claim [2,2], giving 4 + 4 = 8 instead of 6.

    Step count backing O(n):
      each of the two passes pushes every index once and pops it at most
      once, so all the while loops together do at most n pops per pass -
      not n per iteration.
*/
