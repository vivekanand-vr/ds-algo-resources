#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2) You are given two non-empty linked lists representing two
// non-negative integers. The digits are stored in REVERSE order (the head is
// the ones digit) and each node holds a single digit. Add the two numbers and
// return the sum as a linked list in the same reversed form. Neither number
// has leading zeros, except the number 0 itself.
//
// Example:
// l1 = 2 -> 4 -> 3, l2 = 5 -> 6 -> 4  ->  7 -> 0 -> 8        (342 + 465 = 807)
// l1 = 0,           l2 = 0            ->  0                  (0 + 0 = 0)
// l1 = 9 -> 9 -> 9, l2 = 1            ->  0 -> 0 -> 0 -> 1   (999 + 1 = 1000)

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Digit-by-digit addition with a carry (elementary school addition)

    - Because the digits are stored in reverse, the heads of both lists are the
      ones digits - exactly where manual addition starts. So a single walk from
      the heads, carrying left to right, adds the two numbers.
    - At each position: sum = digit1 + digit2 + carry. The new digit is
      sum % 10 and the new carry is sum / 10 (always 0 or 1, since the largest
      possible sum is 9 + 9 + 1 = 19).
    - The result is built by appending to a tail pointer. A dummy head node
      removes the special case of creating the first node.
    - Three phases, as in the original solution:
        1. while BOTH lists have digits: add both digits and the carry
        2. while only l1 has digits left: add l1's digit and the carry
        3. while only l2 has digits left: add l2's digit and the carry
      A carry can still ripple through the longer list (999 + 1), which is why
      phases 2 and 3 keep adding the carry instead of copying nodes.
    - If a carry is left once both lists end (99 + 1 = 100), it becomes one
      extra node at the end.
    - The dummy head lives on the stack, so nothing extra has to be freed.
    - Alternative: the three loops can be merged into one loop running while
      l1 || l2 || carry, treating a missing digit as 0 - shorter, same
      O(max(m, n)). This file keeps the three explicit phases because each case
      is easier to see.

    Algorithm Steps
    ----------------
    1. Set carry = 0, a dummy head node, and temp = &dummy.
    2. While l1 and l2 both exist: sum = l1->val + l2->val + carry; append a
       node sum % 10; carry = sum / 10; move l1, l2 and temp forward.
    3. While l1 exists: sum = l1->val + carry; append, update carry, advance.
    4. While l2 exists: same with l2.
    5. If carry > 0, append a node holding the carry.
    6. Return dummy.next.

    Time Complexity: O(max(m, n)) - each node of the longer list is visited
                      once (m, n = lengths of l1, l2).
    Space Complexity: O(1) extra - only the output list of max(m, n) + 1 nodes
                      is allocated, and it is required as the answer.
*/
ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
  int carry = 0;
  ListNode dummy(0);  // stack dummy: no leak, result starts at dummy.next
  ListNode* temp = &dummy;

  // Phase 1: both lists still have digits
  while (l1 && l2) {
    int sum = l1->val + l2->val + carry;
    temp->next = new ListNode(sum % 10);
    carry = sum / 10;
    l1 = l1->next;
    l2 = l2->next;
    temp = temp->next;
  }

  // Phase 2: only l1 has digits left
  while (l1) {
    int sum = l1->val + carry;
    temp->next = new ListNode(sum % 10);
    carry = sum / 10;
    l1 = l1->next;
    temp = temp->next;
  }

  // Phase 3: only l2 has digits left
  while (l2) {
    int sum = l2->val + carry;
    temp->next = new ListNode(sum % 10);
    carry = sum / 10;
    l2 = l2->next;
    temp = temp->next;
  }

  // a final carry becomes a new most-significant digit (99 + 1 = 100)
  if (carry > 0) {
    temp->next = new ListNode(carry);
  }

  return dummy.next;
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
  vector<pair<vector<int>, vector<int>>> tests = {
      {{2, 4, 3}, {5, 6, 4}}, {{0}, {0}}, {{9, 9, 9}, {1}}};

  for (auto& [a, b] : tests) {
    ListNode* l1 = buildList(a);
    ListNode* l2 = buildList(b);

    cout << "l1:     ";
    printList(l1);
    cout << endl << "l2:     ";
    printList(l2);
    cout << endl;

    ListNode* sum = addTwoNumbers(l1, l2);

    cout << "Result: ";
    printList(sum);
    cout << endl << endl;

    freeList(l1);
    freeList(l2);
    freeList(sum);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: l1 = 2 -> 4 -> 3, l2 = 5 -> 6 -> 4   (342 + 465 = 807)
    ==========================================================================

    Phase 1: both lists have digits   (carry = 0 at the start)
    --------------------------------------------------------------------------
    | step | l1 | l2 | carry in | sum = l1 + l2 + carry | digit (sum%10) | carry out (sum/10) |
    |------|----|----|----------|-----------------------|----------------|--------------------|
    | 1    | 2  | 5  | 0        | 7                     | 7              | 0                  |
    | 2    | 4  | 6  | 0        | 10                    | 0              | 1                  |
    | 3    | 3  | 4  | 1        | 8                     | 8              | 0                  |

    l1 and l2 are now both null -> phases 2 and 3 do not run, carry = 0 so no
    extra node is added.

    RETURN dummy.next  ->  7 -> 0 -> 8

    ==========================================================================
    Carry through the leftover digits: l1 = 9 -> 9 -> 9, l2 = 1   (999 + 1)
    ==========================================================================

    Phase 1: l1 = 9, l2 = 1, carry 0 -> sum = 10 -> digit 0, carry 1
             (l2 is now null, so phase 1 ends after ONE step)

    Phase 2: only l1 has digits left - the carry keeps rippling
    --------------------------------------------------------------------------
    | step | l1 | carry in | sum | digit | carry out |
    |------|----|----------|-----|-------|-----------|
    | 1    | 9  | 1        | 10  | 0     | 1         |
    | 2    | 9  | 1        | 10  | 0     | 1         |

    Final carry = 1 > 0 -> append a node 1

    RETURN  ->  0 -> 0 -> 0 -> 1   (1000)

    ==========================================================================
    Edge cases
    ==========================================================================

      l1 = 0, l2 = 0 : phase 1 -> sum = 0, digit 0, carry 0  ->  0
      different lengths : whichever list is longer is finished in phase 2 or
                          phase 3 (carry included)
      carry out of the last digit : the final `if (carry > 0)` adds the extra
                          most-significant node (99 + 1 -> 0 -> 0 -> 1)
*/
