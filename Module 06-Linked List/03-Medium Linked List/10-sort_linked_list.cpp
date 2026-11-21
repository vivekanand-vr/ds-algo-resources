#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 148) Given the head of a singly linked list, sort the list in
// ascending order and return its head.
//
// Example:
// list = 4 -> 2 -> 1 -> 3        ->  1 -> 2 -> 3 -> 4
// list = -1 -> 5 -> 3 -> 4 -> 0  ->  -1 -> 0 -> 3 -> 4 -> 5
// list = (empty)                 ->  (empty)

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Merge sort - split at the middle, sort each half, merge them

    - Merge sort suits linked lists: splitting needs only the middle node
      (slow/fast pointers) and merging relinks nodes in place, so no random
      access and no extra array are needed.
    - Base case: an empty list or a single node is already sorted.
    - Split: slow moves 1 step, fast moves 2. Fast STARTS at head->next so
      that for 2 nodes slow stays on the first one. If fast started at head,
      slow would land on the second node, the "first half" would keep both
      nodes and the recursion would never shrink (infinite recursion).
    - After the loop slow is the LAST node of the first half. Save
      secondList = slow->next, then cut with slow->next = null.
    - Recursively sort both halves, then merge(first, second).
    - merge walks both sorted lists with a dummy head node, always attaching
      the smaller front node, then appends whichever list still has nodes.
      The dummy avoids a special case for the first node.
    - Alternative: copy the values into an array, sort, and write them back -
      simpler, but O(n) extra space. Merge sort here uses only the
      O(log n) recursion stack.

    Algorithm Steps
    ----------------
    1. If head is null or head->next is null, return head.
    2. Set slow = head, fast = head->next; move slow 1 and fast 2 while fast
       and fast->next exist.
    3. secondList = slow->next; slow->next = null (splits the list in two).
    4. firstHalf = sortList(head), secondHalf = sortList(secondList).
    5. Return merge(firstHalf, secondHalf):
         a. temp = &dummy; while both lists have nodes, link the smaller one
            after temp and advance that list and temp.
         b. Link the remaining list after temp.
         c. Return dummy.next.

    Time Complexity: O(n log n) - log n levels of splitting, and each level
                      does O(n) work finding middles and merging.
    Space Complexity: O(log n) - recursion depth; merging reuses the nodes.
*/
ListNode* merge(ListNode* first, ListNode* second) {
  ListNode dummy(0);
  ListNode* temp = &dummy;
  while (first && second) {
    if (first->val < second->val) {
      temp->next = first;
      first = first->next;
    } else {
      temp->next = second;
      second = second->next;
    }
    temp = temp->next;
  }

  // at most one of the lists still has nodes - attach it as it is
  if (first) {
    temp->next = first;
  } else if (second) {
    temp->next = second;
  }

  return dummy.next;
}

ListNode* sortList(ListNode* head) {
  // Single node or null just return as it is
  if (!head || !head->next) return head;

  ListNode* slow = head;
  ListNode* fast = head->next;  // to avoid infinite recursion when only 2 nodes exist
  while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
  }

  ListNode* secondList = slow->next;
  slow->next = nullptr;  // cut the list into two halves

  ListNode* firstHalf = sortList(head);
  ListNode* secondHalf = sortList(secondList);

  return merge(firstHalf, secondHalf);
}

// ---------------- helpers for main() ----------------

ListNode* buildList(const vector<int>& values) {
  ListNode dummy(0);
  ListNode* curr = &dummy;
  for (int v : values) {
    curr->next = new ListNode(v);
    curr = curr->next;
  }
  return dummy.next;
}

void printList(ListNode* head) {
  if (!head) {
    cout << "(empty)";
    return;
  }
  for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
    cout << curr->val << (curr->next ? " -> " : "");
  }
}

void freeList(ListNode* head) {
  while (head) {
    ListNode* nextNode = head->next;
    delete head;
    head = nextNode;
  }
}

int main() {
  vector<vector<int>> tests = {{4, 2, 1, 3}, {-1, 5, 3, 4, 0}, {}};

  for (auto& values : tests) {
    ListNode* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << endl;

    head = sortList(head);

    cout << "Sorted: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 4 -> 2 -> 1 -> 3   (answer = 1 -> 2 -> 3 -> 4)
    ==========================================================================

    sortList(4 -> 2 -> 1 -> 3)
    --------------------------------------------------------------------------
      slow = 4, fast = 2
      fast and fast->next (2, 1) exist -> slow = 2, fast = 3
      fast->next is null               -> stop
      slow = 2 is the end of the first half

      secondList = 1 -> 3,  first half = 4 -> 2 (cut after 2)

    Recursion tree
    --------------------------------------------------------------------------
                         [4, 2, 1, 3]
                        /            \
                  [4, 2]              [1, 3]
                  /    \              /    \
                [4]    [2]          [1]    [3]      <- base cases, returned
                  \    /              \    /
              merge -> [2, 4]     merge -> [1, 3]
                        \            /
                      merge -> [1, 2, 3, 4]

    Why fast starts at head->next: for [4, 2], slow = 4, fast = 2 and the
    loop does not run, so the split is [4] | [2]. Starting fast at head would
    leave slow on 2 and the "first half" would still be [4, 2] - the list
    would never get smaller.

    Final merge: first = 2 -> 4, second = 1 -> 3
    --------------------------------------------------------------------------
    | first | second | smaller | result so far        |
    |-------|--------|---------|----------------------|
    | 2     | 1      | 1       | 1                    |
    | 2     | 3      | 2       | 1 -> 2               |
    | 4     | 3      | 3       | 1 -> 2 -> 3          |
    | 4     | null   | stop    | attach rest: ... -> 4|

    RETURN  ->  1 -> 2 -> 3 -> 4

    ==========================================================================
    Edge cases
    ==========================================================================

      empty list / single node : returned immediately by the base case
      equal values             : `first->val < second->val` is false, so the
                                 node from the second list goes first; the
                                 sorted order is still correct (use <= to keep
                                 equal values in their original order)
*/
