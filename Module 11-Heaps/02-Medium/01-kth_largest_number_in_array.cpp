#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 215) Given an integer array nums and an integer k, return the
//    kth LARGEST element in the array. It is the kth largest in sorted
//    order, not the kth distinct element.
//
// Example:
// nums = {3, 2, 1, 5, 6, 4},       k = 2  ->  5
// nums = {3, 2, 3, 1, 2, 4, 5, 5, 6}, k = 4  ->  4
//   sorted descending: 6, 5, 5, 4, 3, 3, 2, 2, 1 -> the 4th is 4 (duplicates count)

/*
    Approach: Min-heap that keeps only the k largest elements

    - The kth largest is the SMALLEST of the k largest elements. So keep
      exactly the k largest seen so far, and the smallest of them - the
      heap's top - is the answer.
    - A MIN-heap is the right tool, which feels backwards at first: the
      element that has to be thrown away when a new one arrives is the
      smallest of the k kept, and a min-heap gives that in O(log k).
    - For each number: push it, and if the heap now holds more than k
      elements, pop the top (the smallest). Whatever is popped cannot be
      among the k largest: k elements in the heap are at least as large.
    - After the scan the heap holds the k largest elements and its top is
      the kth largest. Duplicates are fine - they are separate elements.
    - Alternative (not applied here): build a MAX-heap of all n elements
      (priority_queue<int> pq(nums.begin(), nums.end()), O(n) to build),
      pop k - 1 times, and read the top: O(n + k log n) time, O(n) space.
      Fine when k is small, but it keeps all n elements in the heap.
    - Alternative (not applied here): Quickselect partitions around a pivot
      and only recurses into the side that holds the kth element: O(n) on
      average but O(n^2) worst case, and it rearranges the input.

    Algorithm Steps
    ----------------
    1. Create an empty min-heap.
    2. For each x in nums:
         a. Push x.
         b. If the heap size exceeds k, pop the top (the smallest).
    3. Return the heap's top.

    Time Complexity: O(n log k) - every element does one push and at most
                     one pop on a heap of at most k + 1 elements
    Space Complexity: O(k) - the heap never holds more than k + 1 elements
*/
int findKthLargest(vector<int>& nums, int k) {
  priority_queue<int, vector<int>, greater<int>> minHeap;  // top = smallest of the kept

  for (int x : nums) {
    minHeap.push(x);
    if ((int)minHeap.size() > k) minHeap.pop();  // not among the k largest
  }

  return minHeap.top();
}

int main() {
  vector<int> nums = {3, 2, 1, 5, 6, 4};
  cout << "nums = {3, 2, 1, 5, 6, 4}, k = 2" << endl;
  cout << "kth largest: " << findKthLargest(nums, 2) << endl;  // 5

  nums = {3, 2, 3, 1, 2, 4, 5, 5, 6};
  cout << "\nnums = {3, 2, 3, 1, 2, 4, 5, 5, 6}, k = 4" << endl;
  cout << "kth largest: " << findKthLargest(nums, 4) << endl;  // 4

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = {3, 2, 1, 5, 6, 4}, k = 2   (answer = 5)
    ==========================================================================

    Tracked state:
      x        - the number being read
      minHeap  - the k largest so far; written as a sorted list, smallest
                 (the top) first

    Initial state: minHeap = []

    --------------------------------------------------------------------------
    x = 3
      push         minHeap = [3]
      size 1 > 2 ? no

    x = 2
      push         minHeap = [2, 3]
      size 2 > 2 ? no

    x = 1
      push         minHeap = [1, 2, 3]
      size 3 > 2 ? yes -> pop 1          minHeap = [2, 3]
      note         1 is smaller than both kept elements: it can't be in
                   the top 2.

    x = 5
      push         minHeap = [2, 3, 5]
      size 3 > 2 ? yes -> pop 2          minHeap = [3, 5]

    x = 6
      push         minHeap = [3, 5, 6]
      size 3 > 2 ? yes -> pop 3          minHeap = [5, 6]

    x = 4
      push         minHeap = [4, 5, 6]
      size 3 > 2 ? yes -> pop 4          minHeap = [5, 6]
    --------------------------------------------------------------------------
    RETURN minHeap.top() = 5

    ==========================================================================
    Summary table
    ==========================================================================

    | x | after push | popped | heap (k = 2) |
    |---|------------|--------|--------------|
    | 3 | [3]        |   -    | [3]          |
    | 2 | [2, 3]     |   -    | [2, 3]       |
    | 1 | [1, 2, 3]  |   1    | [2, 3]       |
    | 5 | [2, 3, 5]  |   2    | [3, 5]       |
    | 6 | [3, 5, 6]  |   3    | [5, 6]       |
    | 4 | [4, 5, 6]  |   4    | [5, 6]       |

    The heap ends as the 2 largest numbers {5, 6}; the smaller of them, 5,
    is the 2nd largest.

    Step count backing O(n log k):
      n elements are read; each does one push and at most one pop, both
      O(log (k + 1)) on a heap of at most k + 1 elements.
*/
