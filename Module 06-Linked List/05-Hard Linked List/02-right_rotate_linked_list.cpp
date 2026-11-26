#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 61) Given the head of a singly linked list, rotate the list
// to the right by k places. One rotation moves the last node to the front.
// k can be larger than the length of the list.
//
// Example:
// list = 1 -> 2 -> 3 -> 4 -> 5,  k = 2   ->  4 -> 5 -> 1 -> 2 -> 3
// list = 0 -> 1 -> 2,            k = 4   ->  2 -> 0 -> 1
// list = 1 -> 2,                 k = 0   ->  1 -> 2
// list = (empty),                k = 1   ->  (empty)

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Split, then reverse twice (the array-rotation reversal trick)

    - Rotating right by k is the same as taking the LAST k nodes and moving
      them, in order, to the front. Call the first n - k nodes A and the
      last k nodes B: the list is A B and the answer is B A.
    - Rotating n times brings the list back to where it started, so only
      k % n matters. Without this, k = 2 * 10^9 would be hopeless - and
      after it, k == 0 means "nothing moves", so return head as-is.
    - The reversal identity used for rotating arrays works on lists too:
          reverse( reverse(A) + reverse(B) ) = B A
      Reversing the whole thing flips the order of the two blocks AND
      undoes the reversal inside each block.
    - Linked lists make the "+" free: after reversing A, its old first node
      (the original head) is now its LAST node, so head->next = reverse(B)
      glues the two reversed blocks together with no extra walk.
    - Finding the cut: the last node of A is node number n - k (1-based),
      reached from head in n - k - 1 steps. Its next is the head of B, and
      setting its next to nullptr separates the two blocks so each can be
      reversed on its own.
    - Alternative with fewer passes: join the tail to head to make a ring,
      walk n - k steps, and break the ring there - the node after the break
      is the new head. Same O(n), but it skips the three reversals.

    Algorithm Steps
    ----------------
    1. If the list is empty, return nullptr. If k == 0, return head.
    2. Count the nodes: n. Set k = k % n; if k == 0, return head.
    3. Walk firstTail from head for n - k - 1 steps (the last node of A).
    4. secondHead = firstTail->next; cut with firstTail->next = nullptr.
    5. revFirst = reverse(A starting at head),
       revSec   = reverse(B starting at secondHead).
    6. head is now the tail of reversed A: set head->next = revSec.
    7. Return reverse(revFirst) - the whole joined list reversed is B A.

    Time Complexity: O(n) - one pass to count, at most one to find the cut,
                      and the reversals touch every node twice in total.
    Space Complexity: O(1) - only pointers; the list is rewired in place.
*/

// Number of nodes in the list.
int count(ListNode* head) {
  ListNode* temp = head;
  int n = 0;
  while (temp) {
    n++;
    temp = temp->next;
  }
  return n;
}

// Reverses the list in place and returns the new head (the old tail).
ListNode* reverse(ListNode* head) {
  ListNode* prev = nullptr;
  ListNode* curr = head;
  ListNode* nextNode = nullptr;
  while (curr) {
    nextNode = curr->next;  // save the rest before cutting the link
    curr->next = prev;      // point this node backwards
    prev = curr;
    curr = nextNode;
  }
  return prev;
}

ListNode* rotateRight(ListNode* head, int k) {
  if (!head) return nullptr;
  if (k == 0) return head;

  int n = count(head);
  k %= n;                     // every n rotations is a full circle
  if (k == 0) return head;

  // last node of the first block A (node number n - k)
  ListNode* firstTail = head;
  for (int i = 1; i < (n - k); ++i) {
    firstTail = firstTail->next;
  }

  ListNode* secondHead = firstTail->next;
  firstTail->next = nullptr;  // split into A and B

  ListNode* revFirst = reverse(head);
  ListNode* revSec = reverse(secondHead);

  head->next = revSec;        // old head is now the tail of reversed A

  return reverse(revFirst);   // reverse(rev(A) + rev(B)) = B A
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
  }
  while (head) {
    cout << head->val << (head->next ? " -> " : "");
    head = head->next;
  }
  cout << endl;
}

void freeList(ListNode* head) {
  while (head) {
    ListNode* nextNode = head->next;
    delete head;
    head = nextNode;
  }
}

int main() {
  vector<pair<vector<int>, int>> tests = {
      {{1, 2, 3, 4, 5}, 2}, {{0, 1, 2}, 4}, {{1, 2}, 0}, {{}, 1}};

  for (auto& [values, k] : tests) {
    ListNode* head = buildList(values);

    cout << "List: ";
    printList(head);
    cout << "k = " << k << endl;

    head = rotateRight(head, k);
    cout << "Rotated: ";
    printList(head);
    cout << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 -> 2 -> 3 -> 4 -> 5, k = 2   (answer = 4 5 1 2 3)
    ==========================================================================

          A        B        C        D        E
         [1] ---> [2] ---> [3] ---> [4] ---> [5] ---> null
         head

    Tracked state:
      n          - number of nodes
      firstTail  - last node of block A (the part that moves right)
      secondHead - first node of block B (the last k nodes, moving to front)
      prev/curr  - the two pointers inside reverse()

    Guards: head exists, k = 2 != 0 -> continue

    --------------------------------------------------------------------------
    Step 1: count and reduce k
      count     visits A B C D E           -> n = 5
      k %= n    2 % 5                      -> k = 2   (not 0, continue)
      cut at    n - k = 3                  -> A = [1 2 3], B = [4 5]
    --------------------------------------------------------------------------
    Step 2: find firstTail (loop runs while i < n - k = 3)
      start     firstTail = A (1)
      i = 1     1 < 3, move                -> firstTail = B (2)
      i = 2     2 < 3, move                -> firstTail = C (3)
      i = 3     3 < 3 fails, stop          -> firstTail = C (3)
    --------------------------------------------------------------------------
    Step 3: split
      secondHead = C->next                 -> D (4)
      C->next    = null
        block A:  1 -> 2 -> 3 -> null      (head = A)
        block B:  4 -> 5 -> null           (secondHead = D)
    --------------------------------------------------------------------------
    Step 4: revFirst = reverse(A)          prev = null, curr = 1
      | iter | curr | nextNode | curr->next set to | prev after | curr after |
      |------|------|----------|-------------------|------------|------------|
      |  1   |  1   |    2     |       null        |     1      |     2      |
      |  2   |  2   |    3     |        1          |     2      |     3      |
      |  3   |  3   |   null   |        2          |     3      |    null    |
      curr = null, return prev               -> revFirst = 3 -> 2 -> 1 -> null
      note: head still points at node 1, which is now the TAIL of this block
    --------------------------------------------------------------------------
    Step 5: revSec = reverse(B)            prev = null, curr = 4
      | iter | curr | nextNode | curr->next set to | prev after | curr after |
      |------|------|----------|-------------------|------------|------------|
      |  1   |  4   |    5     |       null        |     4      |     5      |
      |  2   |  5   |   null   |        4          |     5      |    null    |
      return prev                            -> revSec = 5 -> 4 -> null
    --------------------------------------------------------------------------
    Step 6: join
      head->next = revSec    (node 1 -> node 5)
        3 -> 2 -> 1 -> 5 -> 4 -> null        = rev(A) + rev(B)
    --------------------------------------------------------------------------
    Step 7: reverse(revFirst)              prev = null, curr = 3
      | iter | curr | nextNode | curr->next set to | prev after |
      |------|------|----------|-------------------|------------|
      |  1   |  3   |    2     |       null        |     3      |
      |  2   |  2   |    1     |        3          |     2      |
      |  3   |  1   |    5     |        2          |     1      |
      |  4   |  5   |    4     |        1          |     5      |
      |  5   |  4   |   null   |        5          |     4      |
      return prev = 4                        -> 4 -> 5 -> 1 -> 2 -> 3 -> null
    --------------------------------------------------------------------------

    RETURN 4 -> 5 -> 1 -> 2 -> 3

    Summary table
    | stage         | list(s)                         |
    |---------------|---------------------------------|
    | input         | 1 2 3 4 5                       |
    | split         | A = 1 2 3      B = 4 5          |
    | reverse each  | A' = 3 2 1     B' = 5 4         |
    | join          | 3 2 1 5 4                       |
    | reverse all   | 4 5 1 2 3                       |

    Why the join needs no walk: before step 4, head pointed at the FIRST
    node of A. Reversal does not move nodes, only links, so head still
    points at node 1 - which reversal made the LAST node of A'. That is
    exactly where B' has to be attached.

    ==========================================================================
    k larger than n: list = 0 -> 1 -> 2, k = 4   (answer = 2 0 1)
    ==========================================================================

    n = 3, k = 4 % 3 = 1, cut at n - k = 2 -> A = [0 1], B = [2]

    | stage         | list(s)                         |
    |---------------|---------------------------------|
    | split         | A = 0 1        B = 2            |
    | reverse each  | A' = 1 0       B' = 2           |
    | join (0->2)   | 1 0 2                           |
    | reverse all   | 2 0 1                           |

    Four rotations of a 3-node list = one full circle + one rotation, so
    the answer is the same as for k = 1.
*/
