#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given the head of a doubly linked list and an integer x,
// delete every node whose value equals x and return the head of the modified
// list. Both the next and the prev links of the remaining nodes must stay
// correct.
//
// Example:
// list = 2 <-> 2 <-> 10 <-> 8 <-> 4 <-> 2 <-> 5 <-> 2, x = 2
//     ->  10 <-> 8 <-> 4 <-> 5
// list = 1 <-> 2 <-> 1 <-> 3 <-> 1, x = 1   ->  2 <-> 3
// list = 4 <-> 5 <-> 6,             x = 9   ->  4 <-> 5 <-> 6   (no match)
// list = 7 <-> 7,                   x = 7   ->  (empty list)

struct Node {
  int data;
  Node* next;
  Node* prev;
  Node(int x) : data(x), next(nullptr), prev(nullptr) {}
};

/*
    Approach: One pass; unlink every matching node, handling head / tail /
              middle separately

    - Walk the list once with curr. Before touching a node, save its successor
      in nextNode: a deleted node cannot be used to move forward.
    - A matching node is in one of three places, and each needs its own
      relinking:
        head   (prev == null) : the next node (if any) becomes the new head, so
                                its prev is set to null and head moves forward
        tail   (next == null) : the previous node's next becomes null
        middle                : join the neighbours to each other:
                                prev->next = next and next->prev = prev
    - Then delete the node so it does not leak, and continue from nextNode.
    - The head must be returned because it can change (the head itself may be
      deleted, even several times in a row: x, x, 5 -> the head becomes 5).
    - Alternative: the three cases can be merged into two tests - if (prev)
      prev->next = next, else head = next; and if (next) next->prev = prev - the
      same pass with less branching. The three explicit cases are kept here
      because each pointer change is easier to see.

    Algorithm Steps
    ----------------
    1. If head is null, return it.
    2. Set curr = head. While curr is not null:
         a. nextNode = curr->next.
         b. If curr->data == x:
              - head node : if curr->next, set curr->next->prev = null;
                            head = curr->next.
              - tail node : curr->prev->next = null.
              - middle    : curr->prev->next = curr->next and
                            curr->next->prev = curr->prev.
              - delete curr.
         c. curr = nextNode.
    3. Return head.

    Time Complexity: O(n) - every node is visited once and each unlink is O(1).
    Space Complexity: O(1) - only a few pointers.
*/
Node* deleteAllOccurOfX(Node* head, int x) {
  if (!head) {
    return head;
  }

  Node* curr = head;
  while (curr) {
    Node* nextNode = curr->next;  // save it: curr may be deleted below
    if (curr->data == x) {
      // deleting head
      if (curr->prev == nullptr) {
        if (curr->next) curr->next->prev = nullptr;
        head = curr->next;
      }

      // deleting tail
      else if (curr->next == nullptr) {
        curr->prev->next = nullptr;
      }

      // deleting middle
      else {
        curr->prev->next = curr->next;
        curr->next->prev = curr->prev;
      }

      delete curr;
    }

    curr = nextNode;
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
  vector<pair<vector<int>, int>> tests = {{{2, 2, 10, 8, 4, 2, 5, 2}, 2},
                                          {{1, 2, 1, 3, 1}, 1},
                                          {{4, 5, 6}, 9},
                                          {{7, 7}, 7}};

  for (auto& [values, x] : tests) {
    Node* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << "   (x = " << x << ")" << endl;

    head = deleteAllOccurOfX(head, x);

    cout << "Result: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 <-> 2 <-> 1 <-> 3 <-> 1, x = 1   (answer = 2 <-> 3)
    ==========================================================================

          A       B       C       D       E
         [1] <-> [2] <-> [1] <-> [3] <-> [1]
         head

    | curr | data | == 1? | nextNode | case   | action                          |
    |------|------|-------|----------|--------|---------------------------------|
    | A    | 1    | yes   | B        | head   | B->prev = null, head = B, delete A |
    | B    | 2    | no    | C        | -      | -                               |
    | C    | 1    | yes   | D        | middle | B->next = D, D->prev = B, delete C |
    | D    | 3    | no    | E        | -      | -                               |
    | E    | 1    | yes   | null     | tail   | D->next = null, delete E        |

          B       D
         [2] <-> [3]
         head

    RETURN head = B  ->  2 <-> 3   (backward: 3 <-> 2, so the prev links are
    correct too)

    ==========================================================================
    Edge cases
    ==========================================================================

      head deleted repeatedly : 7 <-> 7, x = 7 -> A is deleted and head = B; B
                                is then also the head case (its prev was set
                                to null), head = null  ->  (empty list)
      no match                : nothing is unlinked, the list is returned as is
      single matching node    : head case with curr->next == null, head = null
      empty list              : returned immediately
      why nextNode is saved   : curr is deleted, so curr->next cannot be read
                                afterwards
*/
