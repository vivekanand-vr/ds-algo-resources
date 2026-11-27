#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 25) Given the head of a singly linked list, reverse the nodes of
// the list k at a time and return the modified list. k is a positive integer
// no larger than the length of the list. If the number of nodes is not a
// multiple of k, the LEFT-OVER nodes at the end stay in their original order.
// You may not change the values in the nodes - only the nodes themselves may
// be rearranged.
//
// Example:
// list = 1 -> 2 -> 3 -> 4 -> 5,        k = 2  ->  2 -> 1 -> 4 -> 3 -> 5
// list = 1 -> 2 -> 3 -> 4 -> 5,        k = 3  ->  3 -> 2 -> 1 -> 4 -> 5
// list = 1 -> 2 -> 3 -> 4 -> 5 -> 6,   k = 3  ->  3 -> 2 -> 1 -> 6 -> 5 -> 4
// list = 1 -> 2 -> 3,                  k = 1  ->  1 -> 2 -> 3   (nothing moves)

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Reverse the first k nodes, then let recursion handle the rest

    - Split the list into blocks of k nodes. Each full block is reversed in
      place; a final block shorter than k is left alone. So the answer is
          reverse(first block)  +  reverseKGroup(everything after it)
      and the second part is the SAME problem on a shorter list - recursion.
    - Before touching anything, check that k nodes really exist. A partial
      block must NOT be reversed, and finding that out AFTER reversing would
      mean reversing it back. hasKNodes walks at most k nodes and answers
      true as soon as the k-th is seen. If it answers false there is nothing
      left to do on this list: return head unchanged. This is the base case.
    - Remember where the next block begins BEFORE reversing: nextHead is the
      node k steps from head. After reversal the links inside the block point
      backwards, so the old "next" is no longer reachable from head.
    - reverse(head, k) is the usual prev / curr / next reversal, but it stops
      after exactly k nodes instead of running to null. Afterwards the old
      head is the TAIL of the reversed block, and its `next` is null (it
      points at prev = null from the first step).
    - Joining: head is still a pointer to the old first node, which is now the
      block's tail. So `head->next = reverseKGroup(nextHead, k)` glues the
      reversed block to the already-processed rest with no extra walk. The
      new head of this block (reversedFirstHead, the old k-th node) is what
      the call returns.
    - Invariant: when reverseKGroup(h, k) returns, it returns the head of a
      list that contains every node of h's list, with each full block of k
      reversed and the leftover tail untouched.
    - The check in the base case also covers an empty list (the loop never
      runs, so the answer is false and null is returned).
    - Alternative with O(1) extra space: do the same block-by-block with a
      dummy node and a `groupPrev` pointer that always sits on the tail of the
      previous finished block - reverse the block, reattach it, move
      groupPrev to the block's old head, repeat. No recursion stack, but more
      pointers to keep straight.

    Algorithm Steps
    ----------------
    1. If fewer than k nodes remain from head (hasKNodes is false), return head.
    2. Walk k steps from head to find nextHead, the first node after the block.
    3. reversedFirstHead = reverse(head, k): reverse exactly k nodes.
    4. head is now the tail of the reversed block: set
       head->next = reverseKGroup(nextHead, k).
    5. Return reversedFirstHead.

    Time Complexity: O(n) - each block of k nodes is scanned three times (the
                      availability check, the walk to nextHead, and the
                      reversal) and the last partial block is scanned once, so
                      the total work is about 3n.
    Space Complexity: O(n / k) - one recursion frame per block; the nodes are
                      rewired in place with O(1) extra pointers per frame.
*/

// true if at least k nodes are available starting from head
bool hasKNodes(ListNode* head, int k) {
  int c = 0;
  ListNode* temp = head;
  while (temp) {
    c++;
    temp = temp->next;
    if (k == c) return true;  // the k-th node exists, no need to count further
  }
  return false;
}

// Reverses exactly the first k nodes and returns the new head of that block.
ListNode* reverse(ListNode* head, int k) {
  ListNode* prev = nullptr;
  ListNode* nextNode = nullptr;
  ListNode* curr = head;

  while (k--) {
    nextNode = curr->next;  // save the rest before cutting the link
    curr->next = prev;      // point this node backwards
    prev = curr;
    curr = nextNode;
  }

  return prev;
}

ListNode* reverseKGroup(ListNode* head, int k) {
  // fewer than k nodes left (or an empty list): leave them as they are
  if (!hasKNodes(head, k)) {
    return head;
  }

  // first node after this block - found now, because reversing hides it
  ListNode* nextHead = head;
  for (int i = 0; i < k; ++i) {
    nextHead = nextHead->next;
  }

  ListNode* reversedFirstHead = reverse(head, k);
  head->next = reverseKGroup(nextHead, k);  // old head is now the block's tail

  return reversedFirstHead;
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
  vector<pair<vector<int>, int>> tests = {{{1, 2, 3, 4, 5}, 2},
                                          {{1, 2, 3, 4, 5}, 3},
                                          {{1, 2, 3, 4, 5, 6}, 3},
                                          {{1, 2, 3}, 1},
                                          {{1, 2}, 3},
                                          {{}, 2}};

  for (auto& [values, k] : tests) {
    ListNode* head = buildList(values);

    cout << "List: ";
    printList(head);
    cout << "k = " << k << endl;

    head = reverseKGroup(head, k);
    cout << "Result: ";
    printList(head);
    cout << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 -> 2 -> 3 -> 4 -> 5, k = 2   (answer = 2 1 4 3 5)
    ==========================================================================

          A        B        C        D        E
         [1] ---> [2] ---> [3] ---> [4] ---> [5] ---> null
         head

    Tracked state:
      head          - first node of the block being handled in this call
      nextHead      - first node after that block
      prev/curr     - the two pointers inside reverse()

    --------------------------------------------------------------------------
    Call 1: reverseKGroup(A, 2)
      hasKNodes(A, 2)   c = 1 (temp = B), c = 2 (temp = C), k == c -> true
      nextHead          A -> B -> C after 2 steps          -> C (3)
      reverse(A, 2)     prev = null, curr = 1
        | iter | curr | nextNode | curr->next set to | prev after | curr after |
        |------|------|----------|-------------------|------------|------------|
        |  1   |  1   |    2     |       null        |     1      |     2      |
        |  2   |  2   |    3     |        1          |     2      |     3      |
        return prev                  -> reversedFirstHead = B,  2 -> 1 -> null
      head is still A (1), now the TAIL of this block
      head->next = reverseKGroup(C, 2)        ... wait for Call 2 ...
    --------------------------------------------------------------------------
    Call 2: reverseKGroup(C, 2)
      hasKNodes(C, 2)   c = 1 (temp = D), c = 2 (temp = E), k == c -> true
      nextHead          C -> D -> E after 2 steps          -> E (5)
      reverse(C, 2)     curr = 3
        |  1   |  3   |    4     |       null        |     3      |     4      |
        |  2   |  4   |    5     |        3          |     4      |     5      |
        return prev                  -> reversedFirstHead = D,  4 -> 3 -> null
      C->next = reverseKGroup(E, 2)           ... wait for Call 3 ...
    --------------------------------------------------------------------------
    Call 3: reverseKGroup(E, 2)
      hasKNodes(E, 2)   c = 1 (temp = null); loop ends, c never reached 2
                        -> false
      return E (5)      the leftover block is left alone
    --------------------------------------------------------------------------
    Unwinding
      Call 2:  C->next = E          4 -> 3 -> 5          return D (4)
      Call 1:  A->next = D          2 -> 1 -> 4 -> 3 -> 5   return B (2)
    --------------------------------------------------------------------------

    RETURN 2 -> 1 -> 4 -> 3 -> 5

    Summary table
    | call | head | block      | reversed block | next block starts at |
    |------|------|------------|----------------|----------------------|
    |  1   |  1   | 1 2        | 2 1            | 3                    |
    |  2   |  3   | 3 4        | 4 3            | 5                    |
    |  3   |  5   | 5 (short)  | unchanged      | -                    |

    Why the join needs no walk: reverse() only changes links, so `head` still
    points at node 1 - which the reversal made the LAST node of its block. That
    is exactly the node whose `next` must point at the processed rest.

    ==========================================================================
    Edge cases
    ==========================================================================
    - k = 1       : every block is a single node; reverse(head, 1) returns head
                    and the rest is processed the same way - the list is
                    unchanged, but the recursion is n frames deep.
    - k = n       : one block, the whole list is reversed; the recursive call
                    sees an empty list and returns null.
    - k > n       : hasKNodes is false at once and the list is returned as is
                    (the problem guarantees k <= n, but this is still safe).
    - n % k != 0  : the final short block fails hasKNodes and is not touched.
    - empty list  : hasKNodes is false, so null is returned.
    - depth       : n / k frames; k = 1 on a very long list is the worst case
                    for the call stack, which the iterative version avoids.
*/
