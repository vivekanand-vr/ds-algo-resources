#include <bits/stdc++.h>
using namespace std;

// Q: (GfG - Flatten a Linked List) Given a linked list where every node has two
// pointers: `next` (to the next node in the top row) and `bottom` (to a
// sorted linked list hanging below it). Every bottom list is sorted, and the
// bottom lists themselves have no `next` links. Flatten the structure into
// ONE sorted list connected through `bottom` pointers.
//
// Example:
//   5 -> 10 -> 19 -> 28
//   |    |     |     |
//   7    20    22    35
//   |          |     |
//   8          50    40
//   |                |
//   30               45
//   ->  5 -> 7 -> 8 -> 10 -> 19 -> 20 -> 22 -> 28 -> 30 -> 35 -> 40 -> 45 -> 50
//
// columns = [1,5], [2], [3,4]   ->  1 -> 2 -> 3 -> 4 -> 5
// columns = [7]                 ->  7
// columns = (empty)             ->  (empty)

struct Node {
  int data;
  Node* next;
  Node* bottom;
  Node(int x) : data(x), next(nullptr), bottom(nullptr) {}
};

/*
    Approach: Divide the top row in half (merge-sort style), merge the bottoms

    - Every column is already a sorted list, so the whole problem is "merge
      N sorted lists". Merging two sorted lists is easy; the question is
      the order in which to combine the N columns.
    - Merging them one after another (column 1 + column 2, then + column 3,
      ...) works, but the accumulated list keeps growing and gets walked
      again on every merge - O(N * M) overall.
    - Instead, split the top row into two halves with slow/fast pointers,
      flatten each half recursively, then merge the two flat results once.
      This is exactly merge sort, where the "elements" are whole columns.
      A single column (one top node) is already flat - that is the base case.
    - Splitting: `fast` starts at head->next so that for two nodes the
      middle is the first one. If fast started at head, a 2-node row would
      give slow = second node, secondHalf = null, and flatten(head) would
      call itself on the same 2-node row forever.
    - Cutting `slow->next = nullptr` isolates the first half so that
      flatten(head) does not run on into the second half.
    - merge(a, b) is the standard sorted-merge written recursively but on
      the `bottom` pointer: the smaller head stays, and its `bottom` becomes
      the merge of the rest of its own list with the other list. Only
      `bottom` links are used, so the result is again a bottom-linked list.
    - Alternative: a min-heap holding the head of every column (pop the
      smallest, push its bottom) is O(M log N) too, but needs O(N) extra
      space. Merging columns pairwise one by one is the simple O(N * M)
      version described above.

    Algorithm Steps
    ----------------
    flatten(head):
    1. If head is null or head->next is null, it is a single column - return.
    2. Set slow = head, fast = head->next; move slow by 1 and fast by 2
       while fast and fast->next exist.
    3. secondHalf = slow->next; slow->next = nullptr (cut the top row).
    4. flatFirst  = flatten(head)        (first half),
       flatSecond = flatten(secondHalf)  (second half).
    5. Return merge(flatFirst, flatSecond).

    merge(a, b):
    1. If a is null return b; if b is null return a.
    2. If a->data <= b->data: a->bottom = merge(a->bottom, b); return a.
    3. Otherwise: b->bottom = merge(a, b->bottom); return b.

    Time Complexity: O(M log N) - M is the total number of nodes and N the
                      number of columns. There are log N levels of halving
                      and each level merges every node about once.
    Space Complexity: O(M) in the worst case for the recursive merge call
                      stack (one frame per node merged); O(log N) more for
                      the flatten recursion. The nodes are rewired in place.
*/

Node* merge(Node* a, Node* b) {
  if (a == nullptr) return b;
  if (b == nullptr) return a;

  if (a->data <= b->data) {
    // a stays first; its bottom is the merge of its own rest and b
    a->bottom = merge(a->bottom, b);
    return a;
  } else {
    // b stays first; its bottom is the merge of a and its own rest
    b->bottom = merge(a, b->bottom);
    return b;
  }
}

Node* flatten(Node* head) {
  if (!head || !head->next) {
    return head;
  }

  Node* slow = head;
  Node* fast = head->next;

  while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
  }

  Node* secondHalf = slow->next;
  slow->next = nullptr;  // cut the top row into two halves

  Node* flatFirst = flatten(head);
  Node* flatSecond = flatten(secondHalf);
  return merge(flatFirst, flatSecond);
}

// ---------------- helpers for main() ----------------

// Builds the top row with one bottom list per column.
Node* buildColumns(const vector<vector<int>>& columns) {
  Node dummy(0);
  Node* top = &dummy;
  for (const vector<int>& col : columns) {
    if (col.empty()) continue;
    Node* colHead = new Node(col[0]);
    Node* curr = colHead;
    for (size_t i = 1; i < col.size(); ++i) {
      curr->bottom = new Node(col[i]);
      curr = curr->bottom;
    }
    top->next = colHead;
    top = colHead;
  }
  return dummy.next;
}

void printColumns(Node* head) {
  if (!head) {
    cout << "(empty)";
  }
  for (Node* top = head; top; top = top->next) {
    cout << "[";
    for (Node* b = top; b; b = b->bottom) {
      cout << b->data << (b->bottom ? " " : "");
    }
    cout << "] ";
  }
  cout << endl;
}

// After flatten, everything hangs off one chain of bottom pointers.
void printFlat(Node* head) {
  if (!head) {
    cout << "(empty)";
  }
  while (head) {
    cout << head->data << (head->bottom ? " -> " : "");
    head = head->bottom;
  }
  cout << endl;
}

void freeFlat(Node* head) {
  while (head) {
    Node* nextNode = head->bottom;
    delete head;
    head = nextNode;
  }
}

int main() {
  vector<vector<vector<int>>> tests = {
      {{5, 7, 8, 30}, {10, 20}, {19, 22, 50}, {28, 35, 40, 45}},
      {{1, 5}, {2}, {3, 4}},
      {{7}},
      {}};

  for (auto& columns : tests) {
    Node* head = buildColumns(columns);

    cout << "Columns: ";
    printColumns(head);

    head = flatten(head);
    cout << "Flattened: ";
    printFlat(head);
    cout << endl;

    freeFlat(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: columns = [1,5], [2], [3,4]   (answer = 1 2 3 4 5)
    ==========================================================================

      A=[1,5]      B=[2]      C=[3,4]
       1 -------> 2 -------> 3 --> null        (top row, via next)
       |                     |
       5                     4                 (bottom lists)

    Tracked state:
      slow/fast  - the middle finder on the top row
      a / b      - the two sorted lists being merged

    --------------------------------------------------------------------------
    flatten(A -> B -> C)
      slow = A, fast = B
      fast && fast->next (C)        -> slow = B, fast = C->next = null
      secondHalf = B->next = C,  B->next = null
        first half  = A -> B       second half = C
    --------------------------------------------------------------------------
    flatten(A -> B)
      slow = A, fast = B, fast->next is null -> no loop
      secondHalf = B, A->next = null
      flatten(A) = A  (single column: 1 -> 5)
      flatten(B) = B  (single column: 2)
      merge(1->5, 2):
        1 <= 2      -> 1.bottom = merge(5, 2)
          5 <= 2 no -> 2.bottom = merge(5, null) = 5   return 2
        1.bottom = 2 -> 5                               return 1
      flatFirst = 1 -> 2 -> 5
    --------------------------------------------------------------------------
    flatten(C) = C  (single column: 3 -> 4)
    --------------------------------------------------------------------------
    merge(1 -> 2 -> 5,  3 -> 4)
      | call          | compare | action                               |
      |---------------|---------|--------------------------------------|
      | merge(1,3)    | 1 <= 3  | 1.bottom = merge(2,3)                |
      | merge(2,3)    | 2 <= 3  | 2.bottom = merge(5,3)                |
      | merge(5,3)    | 5 <= 3? | no: 3.bottom = merge(5,4)            |
      | merge(5,4)    | 5 <= 4? | no: 4.bottom = merge(5,null)         |
      | merge(5,null) | b null  | return 5                             |
      then the calls return upwards:
        merge(5,4)  returns 4  (4 -> 5)
        merge(5,3)  returns 3  (3 -> 4 -> 5)
        merge(2,3)  returns 2  (2 -> 3 -> 4 -> 5)
        merge(1,3)  returns 1  (1 -> 2 -> 3 -> 4 -> 5)
    --------------------------------------------------------------------------

    RETURN 1 -> 2 -> 3 -> 4 -> 5

    Why the cut at slow->next matters: without it, flatten(head) would see
    the whole top row again (its next pointers would still reach the second
    half), recurse on the same row and never finish.

    ==========================================================================
    Edge cases
    ==========================================================================
    - empty list         : head is null, returned as-is.
    - one column         : head->next is null, returned as-is (already sorted).
    - two columns        : fast = head->next, so the loop does not run and the
                           split is exactly 1 + 1 - no infinite recursion.
    - equal values       : a->data <= b->data takes from `a` first, so ties
                           keep the first half's node ahead.
    - long list          : merge recurses once per node, so a very large
                           input can overflow the call stack. An iterative
                           merge with a dummy node removes that limit.
*/
