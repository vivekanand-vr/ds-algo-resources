#include <bits/stdc++.h>
using namespace std;

// Q: Given an integer array nums and an integer k, return the kth SMALLEST
//    element in the array. It is the kth smallest in sorted order, not the
//    kth distinct element.
//
// Example:
// nums = {7, 10, 4, 3, 20, 15},       k = 3  ->  7
// nums = {3, 2, 3, 1, 2, 4, 5, 5, 6}, k = 4  ->  3
//   sorted ascending: 1, 2, 2, 3, 3, 4, 5, 5, 6 -> the 4th is 3 (duplicates count)

/*
    Approach: Max-heap that keeps only the k smallest elements

    - Mirror image of the kth LARGEST problem. The kth smallest is the
      LARGEST of the k smallest elements. So keep exactly the k smallest
      seen so far, and the largest of them - the heap's top - is the answer.
    - A MAX-heap is the right tool: when a new element arrives, the one to
      throw away is the largest of the k kept, and a max-heap gives that
      in O(log k).
    - For each number: push it, and if the heap now holds more than k
      elements, pop the top (the largest). Whatever is popped cannot be
      among the k smallest: k elements in the heap are at least as small.
    - After the scan the heap holds the k smallest elements and its top is
      the kth smallest. Duplicates are fine - they are separate elements.
    - Rule to remember: for the kth LARGEST use a MIN-heap, for the kth
      SMALLEST use a MAX-heap - the heap type is the opposite of the
      question, because the top is the element that gets evicted.
    - Alternative (not applied here): build a MIN-heap of all n elements
      (O(n)), pop k - 1 times and read the top: O(n + k log n) time, O(n)
      space. Or sort and take nums[k - 1]: O(n log n).
    - Alternative (not applied here): Quickselect gives O(n) on average,
      but O(n^2) worst case, and it rearranges the input.

    Algorithm Steps
    ----------------
    1. Create an empty max-heap.
    2. For each x in nums:
         a. Push x.
         b. If the heap size exceeds k, pop the top (the largest).
    3. Return the heap's top.

    Time Complexity: O(n log k) - every element does one push and at most
                     one pop on a heap of at most k + 1 elements
    Space Complexity: O(k) - the heap never holds more than k + 1 elements
*/
int findKthSmallest(vector<int>& nums, int k) {
  priority_queue<int> maxHeap;  // top = largest of the kept

  for (int x : nums) {
    maxHeap.push(x);
    if ((int)maxHeap.size() > k) maxHeap.pop();  // not among the k smallest
  }

  return maxHeap.top();
}

int main() {
  vector<int> nums = {7, 10, 4, 3, 20, 15};
  cout << "nums = {7, 10, 4, 3, 20, 15}, k = 3" << endl;
  cout << "kth smallest: " << findKthSmallest(nums, 3) << endl;  // 7

  nums = {3, 2, 3, 1, 2, 4, 5, 5, 6};
  cout << "\nnums = {3, 2, 3, 1, 2, 4, 5, 5, 6}, k = 4" << endl;
  cout << "kth smallest: " << findKthSmallest(nums, 4) << endl;  // 3

  return 0;
}

/*
    ==========================================================================
    DRY RUN: nums = {7, 10, 4, 3, 20, 15}, k = 3   (answer = 7)
    ==========================================================================

    Tracked state:
      x        - the number being read
      maxHeap  - the k smallest so far; written as a sorted list, largest
                 (the top) first

    Initial state: maxHeap = []

    --------------------------------------------------------------------------
    x = 7
      push         maxHeap = [7]
      size 1 > 3 ? no

    x = 10
      push         maxHeap = [10, 7]
      size 2 > 3 ? no

    x = 4
      push         maxHeap = [10, 7, 4]
      size 3 > 3 ? no

    x = 3
      push         maxHeap = [10, 7, 4, 3]
      size 4 > 3 ? yes -> pop 10         maxHeap = [7, 4, 3]
      note         10 is larger than the three smaller ones kept, so it
                   can't be among the 3 smallest.

    x = 20
      push         maxHeap = [20, 7, 4, 3]
      size 4 > 3 ? yes -> pop 20         maxHeap = [7, 4, 3]

    x = 15
      push         maxHeap = [15, 7, 4, 3]
      size 4 > 3 ? yes -> pop 15         maxHeap = [7, 4, 3]
    --------------------------------------------------------------------------
    RETURN maxHeap.top() = 7

    ==========================================================================
    Summary table
    ==========================================================================

    | x  | after push   | popped | heap (k = 3) |
    |----|--------------|--------|--------------|
    |  7 | [7]          |   -    | [7]          |
    | 10 | [10, 7]      |   -    | [10, 7]      |
    |  4 | [10, 7, 4]   |   -    | [10, 7, 4]   |
    |  3 | [10, 7, 4, 3]|  10    | [7, 4, 3]    |
    | 20 | [20, 7, 4, 3]|  20    | [7, 4, 3]    |
    | 15 | [15, 7, 4, 3]|  15    | [7, 4, 3]    |

    The heap ends as the 3 smallest numbers {3, 4, 7}; the largest of them,
    7, is the 3rd smallest.

    Step count backing O(n log k):
      n elements are read; each does one push and at most one pop, both
      O(log (k + 1)) on a heap of at most k + 1 elements.
*/
