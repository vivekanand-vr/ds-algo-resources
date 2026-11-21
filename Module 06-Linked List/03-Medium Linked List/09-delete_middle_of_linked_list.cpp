#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2095) Given the head of a singly linked list, delete the middle
// node and return the head of the modified list. The middle node of a list of
// size n is the node at 0-indexed position floor(n / 2).
//
// Example:
// list = 1 -> 2 -> 3 -> 4 -> 5        ->  1 -> 2 -> 4 -> 5        (3 removed)
// list = 1 -> 2 -> 3 -> 4             ->  1 -> 2 -> 4             (3 removed)
// list = 2 -> 1                       ->  2                       (1 removed)
// list = 7                            ->  (empty list)

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Slow/fast pointers, with a `prev` pointer trailing slow

    - Slow moves 1 step, fast moves 2 steps. When fast runs off the end, slow
      is standing on the middle node (index floor(n / 2)).
    - To unlink the middle from a singly linked list we need the node BEFORE
      it, so `prev` is updated to slow just before slow advances.
    - After the loop: prev->next = slow->next skips over the middle node.
    - Edge cases: an empty list has nothing to delete, and a single node IS
      the middle with no node before it, so the answer is an empty list.
      From 2 nodes onward prev is always set, so prev->next is safe.
    - The removed node is deleted so it does not leak.
    - Alternative: count the nodes, then walk n/2 - 1 steps; it needs two
      passes, while this version needs one.

    Algorithm Steps
    ----------------
    1. If head is null return null; if head->next is null delete head and
       return null.
    2. Set slow = fast = head, prev = null.
    3. While fast and fast->next exist: prev = slow, slow = slow->next,
       fast = fast->next->next.
    4. Set prev->next = slow->next and delete slow.
    5. Return head.

    Time Complexity: O(n) - fast visits each node at most once, slow covers
                      half of them.
    Space Complexity: O(1) - only three pointers.
*/
ListNode* deleteMiddle(ListNode* head) {
  if (!head) {
    return head;
  }
  if (!head->next) {  // single node is the middle, nothing remains
    delete head;
    return nullptr;
  }

  ListNode *slow = head, *fast = head, *prev = nullptr;
  while (fast && fast->next != nullptr) {
    prev = slow;  // trail one step behind slow
    fast = fast->next->next;
    slow = slow->next;
  }

  prev->next = slow->next;  // skip over the middle node
  delete slow;
  return head;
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
  vector<vector<int>> tests = {{1, 2, 3, 4, 5}, {1, 2, 3, 4}, {2, 1}, {7}};

  for (auto& values : tests) {
    ListNode* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << endl;

    head = deleteMiddle(head);

    cout << "Result: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 -> 2 -> 3 -> 4 -> 5   (answer = 1 -> 2 -> 4 -> 5)
    ==========================================================================

          A        B        C        D        E
         [1] ---> [2] ---> [3] ---> [4] ---> [5] ---> /
         head

    slow = fast = A, prev = null

    | round | condition (fast && fast->next) | prev | slow | fast |
    |-------|--------------------------------|------|------|------|
    | start | -                              | null |  A   |  A   |
    | 1     | A, B exist -> run              |  A   |  B   |  C   |
    | 2     | C, D exist -> run              |  B   |  C   |  E   |
    | 3     | E exists but E->next is null   |  B   |  C   |  E   |   <- stop

      slow = C is the middle, prev = B is the node before it

    Unlink and free
    --------------------------------------------------------------------------
      B->next = C->next = D, then delete C

          A ---> B ---> D ---> E ---> /
         [1]    [2]    [4]    [5]

    RETURN head = A  ->  1 -> 2 -> 4 -> 5

    ==========================================================================
    Even length: list = 1 -> 2 -> 3 -> 4   (answer = 1 -> 2 -> 4)
    ==========================================================================

      round 1: prev = A, slow = B, fast = C
      round 2: prev = B, slow = C, fast = null  -> stop
      slow = C (index 2 = floor(4 / 2)), so the SECOND of the two middle
      nodes is removed. B->next = D, delete C  ->  1 -> 2 -> 4

    ==========================================================================
    Edge cases
    ==========================================================================

      list = 2 -> 1 : round 1 -> prev = A, slow = B, fast = null. A->next = /
                      and B is deleted  ->  2
      list = 7      : head->next is null, delete head, return nullptr
                      ->  (empty list)
      list = empty  : returned unchanged
*/
