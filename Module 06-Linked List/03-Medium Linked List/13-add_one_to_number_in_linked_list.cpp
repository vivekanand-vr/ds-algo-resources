#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given the head of a singly linked list representing a
// positive integer, where each node holds one digit and the FIRST node is the
// leftmost (most significant) digit, add one to the number and return the head
// of the resulting list. The number has no leading zeroes, except for 0 itself.
//
// Example:
// list = 1 -> 2 -> 3        ->  1 -> 2 -> 4          (123 + 1 = 124)
// list = 9 -> 9             ->  1 -> 0 -> 0          (99 + 1 = 100)
// list = 1 -> 9 -> 9        ->  2 -> 0 -> 0          (199 + 1 = 200)
// list = 0                  ->  1                    (0 + 1 = 1)

struct Node {
  int data;
  Node* next;
  Node(int x) : data(x), next(nullptr) {}
};

/*
    Approach: Find the last digit that is not 9 - it absorbs the carry

    - Adding 1 changes only a suffix of the number: the trailing run of 9s
      turns into 0s, and the digit just before that run goes up by 1.
        1 2 3     -> last digit 3 is not 9, so only it changes  -> 1 2 4
        1 9 9     -> trailing 9 9 become 0 0, the 1 becomes 2   -> 2 0 0
    - So one pass is enough: remember the LAST node whose digit is not 9
      (lastNotNine). Add 1 to it and set every node after it to 0.
    - If every digit is 9 (99 + 1) there is no such node and the number grows
      a digit. A dummy node with value 0 placed in front handles this: it is a
      non-9 digit by construction, so it becomes the new leading 1.
    - At the end, if the dummy became 1 it is the new head; otherwise it was
      unused and is deleted so it does not leak.
    - Alternatives: reverse the list, add with a carry, reverse back (3 passes,
      modifies the list twice), or recursion that returns the carry from the
      tail (O(n) stack). The approach here is one pass with O(1) space.

    Algorithm Steps
    ----------------
    1. Create dummy = Node(0) with dummy->next = head.
    2. Walk the list from dummy; whenever a node's data != 9, set
       lastNotNine to it.
    3. lastNotNine->data++.
    4. For every node after lastNotNine, set data = 0.
    5. If dummy->data == 1, return dummy (it is the new leading digit).
       Otherwise delete dummy and return head.

    Time Complexity: O(n) - one pass to find the node, plus at most one pass
                      over the trailing 9s to zero them.
    Space Complexity: O(1) - one dummy node and a couple of pointers.
*/
Node* addOne(Node* head) {
  Node* dummy = new Node(0);  // spare leading digit for the 99...9 case
  dummy->next = head;

  Node* lastNotNine = dummy;  // the dummy counts as a non-9 digit
  for (Node* curr = head; curr != nullptr; curr = curr->next) {
    if (curr->data != 9) {
      lastNotNine = curr;
    }
  }

  lastNotNine->data++;  // this digit absorbs the carry

  // every digit after it was a 9 and is now 9 + carry -> 0
  for (Node* curr = lastNotNine->next; curr != nullptr; curr = curr->next) {
    curr->data = 0;
  }

  if (dummy->data == 1) {  // all digits were 9: the number is one digit longer
    return dummy;
  }

  delete dummy;
  return head;
}

// ---------------- helpers for main() ----------------

Node* buildList(const vector<int>& values) {
  Node dummy(0);
  Node* curr = &dummy;
  for (int v : values) {
    curr->next = new Node(v);
    curr = curr->next;
  }
  return dummy.next;
}

void printList(Node* head) {
  if (!head) {
    cout << "(empty)";
    return;
  }
  for (Node* curr = head; curr != nullptr; curr = curr->next) {
    cout << curr->data << (curr->next ? " -> " : "");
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
  vector<vector<int>> tests = {{1, 2, 3}, {9, 9}, {1, 9, 9}, {0}};

  for (auto& values : tests) {
    Node* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << endl;

    head = addOne(head);

    cout << "Result: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 -> 9 -> 9   (answer = 2 -> 0 -> 0)
    ==========================================================================

      D        A        B        C
     [0] ---> [1] ---> [9] ---> [9] ---> /
     dummy    head

    Step 1: find the last node whose digit is not 9   (lastNotNine = D)
    --------------------------------------------------------------------------
    | curr | data | data != 9 | lastNotNine |
    |------|------|-----------|-------------|
    | A    | 1    | yes       | A           |
    | B    | 9    | no        | A           |
    | C    | 9    | no        | A           |

    Step 2: add the carry
    --------------------------------------------------------------------------
      lastNotNine = A  ->  A->data = 1 + 1 = 2

    Step 3: zero everything after it
    --------------------------------------------------------------------------
      B = 0, C = 0

      D        A        B        C
     [0] ---> [2] ---> [0] ---> [0] ---> /

    Step 4: dummy->data is still 0 -> not needed, delete D
    RETURN head = A  ->  2 -> 0 -> 0

    ==========================================================================
    All nines: list = 9 -> 9   (answer = 1 -> 0 -> 0)
    ==========================================================================

      D = 0, A = 9, B = 9. No node has data != 9, so lastNotNine stays D.
      D->data = 0 + 1 = 1, then A = 0, B = 0.
      dummy->data == 1 -> D is the new head  ->  1 -> 0 -> 0

    ==========================================================================
    Edge cases
    ==========================================================================

      list = 1 -> 2 -> 3 : lastNotNine = the node 3, which becomes 4; no nodes
                           after it, so nothing is zeroed  ->  1 -> 2 -> 4
      list = 0           : lastNotNine = the node 0 -> becomes 1  ->  1
      list = 9           : lastNotNine = dummy -> 1, then 9 -> 0  ->  1 -> 0

    Why the dummy is safe as a "non-9": its value 0 means incrementing it
    gives exactly the leading 1 needed when a carry runs off the front.
*/
