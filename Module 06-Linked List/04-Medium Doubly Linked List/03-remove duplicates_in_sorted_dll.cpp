#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given the head of a SORTED doubly linked list, remove all
// duplicate nodes so that every value appears exactly once, and return the head
// of the modified list. Both the next and the prev links must stay correct.
//
// Example:
// list = 1 <-> 1 <-> 1 <-> 2 <-> 3 <-> 3  ->  1 <-> 2 <-> 3
// list = 1 <-> 2 <-> 3                    ->  1 <-> 2 <-> 3   (no duplicates)
// list = 5 <-> 5                          ->  5

struct Node {
  int data;
  Node* next;
  Node* prev;
  Node(int x) : data(x), next(nullptr), prev(nullptr) {}
};

/*
    Approach: One pass - while the next node repeats the current value, unlink
              it

    - The list is sorted, so equal values are always next to each other. A node
      is a duplicate exactly when it has the same value as the node before it.
    - Stand on temp and look at temp->next:
        same value : unlink that node: temp->next = temp->next->next, and, if
                     the new next exists, point its prev back to temp. Delete
                     the unlinked node. Do NOT move temp: the NEW next may be
                     yet another copy (1 <-> 1 <-> 1 needs two removals)
        different  : temp = temp->next
    - The head never changes: the first node of a run of equal values is the
      one that is kept, and the head is the first node of its own run. So the
      original head is returned.
    - A prev link needs fixing only when the new next exists. If the removed
      node was the tail, temp becomes the new tail and its next is null.
    - The removed nodes are deleted so they do not leak.
    - Alternative: the same walk for a SINGLY linked list is identical except
      for the prev fix, which is the part this problem adds.

    Algorithm Steps
    ----------------
    1. If the list has fewer than 2 nodes, return head.
    2. Set temp = head. While temp is not null:
         a. If temp->next exists and temp->next->data == temp->data:
              - dup = temp->next; temp->next = dup->next.
              - If temp->next exists, set temp->next->prev = temp.
              - delete dup.
         b. Otherwise temp = temp->next.
    3. Return head.

    Time Complexity: O(n) - every node is looked at once; each iteration either
                      removes a node or moves forward.
    Space Complexity: O(1) - only the temp and dup pointers.
*/
Node* removeDuplicates(Node* head) {
  if (!head || !head->next) return head;

  Node* temp = head;
  while (temp) {
    if (temp->next && temp->next->data == temp->data) {
      Node* dup = temp->next;  // the duplicate to unlink
      temp->next = dup->next;
      if (temp->next) temp->next->prev = temp;
      delete dup;
      // stay on temp: the new next may be another copy
    } else {
      temp = temp->next;
    }
  }

  return head;
}

// ---------------- helpers for main() ----------------

Node* buildList(const vector<int>& values) {
  Node* head = nullptr;
  Node* tail = nullptr;
  for (int v : values) {
    Node* node = new Node(v);
    if (!head) {
      head = tail = node;
    } else {
      tail->next = node;
      node->prev = tail;
      tail = node;
    }
  }
  return head;
}

// prints forward along next, then backward along prev, to check both links
void printList(Node* head) {
  if (!head) {
    cout << "(empty)";
    return;
  }
  Node* tail = head;
  for (Node* curr = head; curr != nullptr; curr = curr->next) {
    cout << curr->data << (curr->next ? " <-> " : "");
    tail = curr;
  }
  cout << "   | backward: ";
  for (Node* curr = tail; curr != nullptr; curr = curr->prev) {
    cout << curr->data << (curr->prev ? " <-> " : "");
  }
}

void freeList(Node* head) {
  while (head) {
    Node* nextNode = head->next;
    delete head;
    head = nextNode;
  }
}

int main() {
  vector<vector<int>> tests = {{1, 1, 1, 2, 3, 3}, {1, 2, 3}, {5, 5}};

  for (auto& values : tests) {
    Node* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << endl;

    head = removeDuplicates(head);

    cout << "Result: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 <-> 1 <-> 1 <-> 2 <-> 3 <-> 3   (answer = 1 <-> 2 <-> 3)
    ==========================================================================

          A       B       C       D       E       F
         [1] <-> [1] <-> [1] <-> [2] <-> [3] <-> [3]
         head

    | temp | temp->next | equal? | action                                      |
    |------|------------|--------|---------------------------------------------|
    | A    | B (1)      | yes    | A->next = C, C->prev = A, delete B; stay    |
    | A    | C (1)      | yes    | A->next = D, D->prev = A, delete C; stay    |
    | A    | D (2)      | no     | temp = D                                    |
    | D    | E (3)      | no     | temp = E                                    |
    | E    | F (3)      | yes    | E->next = null (no prev to fix), delete F   |
    | E    | null       | no     | temp = null -> the loop ends                |

          A       D       E
         [1] <-> [2] <-> [3]

    RETURN head = A  ->  1 <-> 2 <-> 3   (backward: 3 <-> 2 <-> 1)

    ==========================================================================
    Edge cases
    ==========================================================================

      no duplicates   : every iteration moves temp forward, nothing is unlinked
      all equal       : 5 <-> 5 -> the second node is unlinked, 5 is left
      duplicate tail  : the removed node had no next, so there is no prev fix;
                        temp->next becomes null
      empty / single  : returned immediately (fewer than 2 nodes)
      unsorted input  : not supported - equal values are only guaranteed to be
                        adjacent when the list is sorted
*/
