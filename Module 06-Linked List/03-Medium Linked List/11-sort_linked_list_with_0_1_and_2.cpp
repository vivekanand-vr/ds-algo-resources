#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given the head of a singly linked list whose nodes hold
// only the values 0, 1 and 2, sort the list in ascending order by CHANGING
// LINKS (rearrange the nodes themselves, do not just overwrite their values).
//
// Example:
// list = 1 -> 2 -> 0 -> 1 -> 2 -> 0   ->  0 -> 0 -> 1 -> 1 -> 2 -> 2
// list = 2 -> 1 -> 0                  ->  0 -> 1 -> 2
// list = 1 -> 1 -> 1                  ->  1 -> 1 -> 1

struct Node {
  int data;
  Node* next;
  Node(int x) : data(x), next(nullptr) {}
};

/*
    Approach: Three dummy-headed lists (zeros, ones, twos), then join them

    - Keep one sub-list per value, each started by a dummy node so appending
      the first node needs no special case: zlist/olist/tlist are the dummies
      and t1/t2/t3 are the tails.
    - One pass over the original list: detach each node by appending it to the
      tail of the list matching its value. head is advanced right after the
      node is linked, so the original order inside each value is kept (stable).
    - Terminate all three tails with null, otherwise the last node of a
      sub-list would still point into the old list and form a cycle.
    - Join the non-empty lists in order 0 -> 1 -> 2. Any of them can be empty,
      so `result` (first node of the final list) and `tail` (its current end)
      are tracked, and each list is attached only if it has nodes.
    - The dummy nodes are deleted at the end so they do not leak.
    - Alternative: count the 0s, 1s and 2s and overwrite node values in a
      second pass - simpler, but it changes values instead of relinking, which
      the problem forbids. The version here is one pass over the list.

    Algorithm Steps
    ----------------
    1. Create dummies zlist, olist, tlist with tails t1, t2, t3.
    2. For each node: append it to the tail of the list of its value (0, 1,
       else 2) and move head forward.
    3. Set t1->next = t2->next = t3->next = null.
    4. result = null, tail = null. For each of zlist, olist, tlist in order:
       if it has nodes, set result to its first node when result is still
       null, otherwise tail->next = its first node; then tail = its tail.
    5. Delete the three dummies and return result.

    Time Complexity: O(n) - a single pass over the nodes, plus O(1) joining.
    Space Complexity: O(1) - only three dummy nodes; no list node is created
                      or copied.
*/
Node* segregate(Node* head) {
  Node* zlist = new Node(0);
  Node* olist = new Node(0);
  Node* tlist = new Node(0);

  Node* t1 = zlist;  // tails of the zeros / ones / twos lists
  Node* t2 = olist;
  Node* t3 = tlist;
  while (head) {
    if (head->data == 0) {
      t1->next = head;
      head = head->next;
      t1 = t1->next;
    } else if (head->data == 1) {
      t2->next = head;
      head = head->next;
      t2 = t2->next;
    } else {
      t3->next = head;
      head = head->next;
      t3 = t3->next;
    }
  }

  // cut each list off from the remainder of the original list
  t1->next = nullptr;
  t2->next = nullptr;
  t3->next = nullptr;

  // join the non-empty lists as 0s -> 1s -> 2s
  Node* result = nullptr;
  Node* tail = nullptr;
  if (zlist->next) {
    result = zlist->next;
    tail = t1;
  }

  if (olist->next) {
    if (result == nullptr) {
      result = olist->next;
      tail = t2;
    } else {
      tail->next = olist->next;
      tail = t2;
    }
  }

  if (tlist->next) {
    if (result == nullptr) {
      result = tlist->next;
      tail = t3;
    } else {
      tail->next = tlist->next;
      tail = t3;
    }
  }

  delete zlist;
  delete olist;
  delete tlist;

  return result;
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
  vector<vector<int>> tests = {{1, 2, 0, 1, 2, 0}, {2, 1, 0}, {1, 1, 1}};

  for (auto& values : tests) {
    Node* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << endl;

    head = segregate(head);

    cout << "Sorted: ";
    printList(head);
    cout << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 -> 2 -> 0 -> 1   (answer = 0 -> 1 -> 1 -> 2)
    ==========================================================================

          A        B        C        D
         [1] ---> [2] ---> [0] ---> [1] ---> /

    Step 1: distribute the nodes   (each list = dummy + nodes)
    --------------------------------------------------------------------------
    | node | data | goes to | zeros     | ones       | twos     |
    |------|------|---------|-----------|------------|----------|
    | A    | 1    | olist   | (dummy)   | A          | (dummy)  |
    | B    | 2    | tlist   | (dummy)   | A          | B        |
    | C    | 0    | zlist   | C         | A          | B        |
    | D    | 1    | olist   | C         | A -> D     | B        |

      t1 = C, t2 = D, t3 = B  ->  set each tail's next to null
      (the cut matters: B->next still pointed to C and C->next to D, which
       would make a cycle once the lists are joined)

    Step 2: join the non-empty lists in order
    --------------------------------------------------------------------------
      zlist->next = C   -> result = C, tail = t1 = C
      olist->next = A   -> C->next = A, tail = t2 = D
      tlist->next = B   -> D->next = B, tail = t3 = B

          C ---> A ---> D ---> B ---> /
         [0]    [1]    [1]    [2]

    Step 3: delete the three dummy nodes
    RETURN result = C  ->  0 -> 1 -> 1 -> 2

    ==========================================================================
    Edge cases
    ==========================================================================

      list = 1 -> 1 -> 1 : zlist and tlist stay empty. Their `if (x->next)`
                           checks are false, so only the ones list is used:
                           result = first 1, tail = t2  ->  1 -> 1 -> 1
      no zeros           : result is still null when the ones list is
                           checked, so result starts there instead of
                           dereferencing a null `tail`
      empty list         : all three lists empty, result stays nullptr
*/
