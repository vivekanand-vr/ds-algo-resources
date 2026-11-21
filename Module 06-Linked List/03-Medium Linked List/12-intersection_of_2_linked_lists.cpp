#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 160) Given the heads of two singly linked lists headA and headB,
// return the node at which the two lists intersect. If they do not intersect,
// return nullptr. Intersection means the SAME node (same address), not just
// equal values, and from that node on both lists share all remaining nodes.
// The lists must keep their original structure after the call.
//
// Example:
// A = 4 -> 1 -> 8 -> 4 -> 5
// B = 5 -> 6 -> 1 -> 8 -> 4 -> 5   (both join at the node 8)   ->  node 8
//
// A = 1 -> 9 -> 1 -> 2 -> 4
// B = 3 -> 2 -> 4                  (both join at the node 2)   ->  node 2
//
// A = 2 -> 6 -> 4,  B = 1 -> 5     (no shared node)            ->  nullptr

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

/*
    Approach: Cut the longer list's head so both have the same length

    - If the lists meet, everything from the meeting node onward is shared, so
      the shared tail has the same length in both. Only the part BEFORE the
      meeting node can differ in length.
    - Count both lengths (n for A, m for B). Move the head of the longer list
      forward by |n - m| nodes: now both pointers are the same distance from
      the end of their lists.
    - Walk both pointers one step at a time. The first time they point to the
      same node, that node is the intersection; if they reach the end without
      meeting, there is none.
    - Compare node ADDRESSES (headA == headB), never values: in example 1 both
      lists contain a 1, but they are different nodes.
    - Alternatives: store all nodes of A in a hash set and look up B's nodes
      (O(n) extra space), or the two-pointer swap trick where each pointer
      switches to the other list's head after reaching the end (O(1) space and
      no length counting). The length-difference version here is the easiest to
      reason about.

    Algorithm Steps
    ----------------
    1. If either head is null, return nullptr.
    2. n = getLength(headA), m = getLength(headB).
    3. While n > m, advance headA and decrement n; while m > n, advance headB
       and decrement m.
    4. While both pointers are non-null: if headA == headB return headA;
       otherwise advance both.
    5. Return nullptr (the lists never met).

    Time Complexity: O(n + m) - two passes to count, then at most
                      min(n, m) steps in the lockstep walk.
    Space Complexity: O(1) - only counters and pointers.
*/
int getLength(ListNode* head) {
  int cnt = 0;
  ListNode* temp = head;
  while (temp) {
    cnt++;
    temp = temp->next;
  }
  return cnt;
}

ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
  if (!headA || !headB) return nullptr;

  int n = getLength(headA);
  int m = getLength(headB);

  // skip the extra leading nodes of the longer list
  while (n > m) {
    headA = headA->next;
    n--;
  }
  while (m > n) {
    headB = headB->next;
    m--;
  }

  // now both are the same distance from the end: walk together
  while (headA && headB) {
    if (headA == headB) {  // same node (address), not just the same value
      return headA;
    }
    headA = headA->next;
    headB = headB->next;
  }

  return nullptr;  // reached the end without meeting
}

// ---------------- helpers for main() ----------------

// Builds A = prefixA + shared and B = prefixB + shared, where `shared` is ONE
// set of nodes used by both lists. Every created node is recorded in `all` so
// it can be freed exactly once (shared nodes would be double-deleted by
// walking both lists).
void buildLists(const vector<int>& prefixA, const vector<int>& prefixB,
                const vector<int>& shared, ListNode*& headA, ListNode*& headB,
                ListNode*& meet, vector<ListNode*>& all) {
  auto chain = [&](const vector<int>& values, ListNode* tail) {
    ListNode* head = tail;
    for (int i = (int)values.size() - 1; i >= 0; --i) {
      ListNode* node = new ListNode(values[i]);
      node->next = head;
      head = node;
      all.push_back(node);
    }
    return head;
  };

  meet = chain(shared, nullptr);  // nullptr if there is no shared part
  headA = chain(prefixA, meet);
  headB = chain(prefixB, meet);
}

void printList(ListNode* head) {
  for (ListNode* curr = head; curr != nullptr; curr = curr->next) {
    cout << curr->val << (curr->next ? " -> " : "");
  }
}

int main() {
  struct Test {
    vector<int> prefixA, prefixB, shared;
  };
  vector<Test> tests = {{{4, 1}, {5, 6, 1}, {8, 4, 5}},
                        {{1, 9, 1}, {3}, {2, 4}},
                        {{2, 6, 4}, {1, 5}, {}}};

  for (auto& t : tests) {
    ListNode *headA, *headB, *meet;
    vector<ListNode*> all;
    buildLists(t.prefixA, t.prefixB, t.shared, headA, headB, meet, all);

    cout << "A: ";
    printList(headA);
    cout << endl << "B: ";
    printList(headB);
    cout << endl;

    ListNode* ans = getIntersectionNode(headA, headB);

    if (ans) {
      cout << "Intersection at node " << ans->val << endl << endl;
    } else {
      cout << "No intersection" << endl << endl;
    }

    for (ListNode* node : all) delete node;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: A = 4 -> 1 -> 8 -> 4 -> 5,  B = 5 -> 6 -> 1 -> 8 -> 4 -> 5
             the lists share the nodes 8 -> 4 -> 5   (answer = node 8)
    ==========================================================================

      A:  [4] -> [1] ---\
                         [8] -> [4] -> [5] -> /      (shared tail)
      B:  [5] -> [6] -> [1] --/

    Step 1: lengths
    --------------------------------------------------------------------------
      n = 5 (A), m = 6 (B)

    Step 2: align - B is longer by 1, so move headB forward once
    --------------------------------------------------------------------------
      headB: 5 -> 6   (m = 5 = n)
      headA = [4], headB = [6]   (both are 5 nodes from the end)

    Step 3: walk together
    --------------------------------------------------------------------------
    | step | headA | headB | same node? |
    |------|-------|-------|------------|
    | 1    | 4     | 6     | no         |
    | 2    | 1     | 1     | no  (equal values, DIFFERENT nodes) |
    | 3    | 8     | 8     | yes -> return this node |

    RETURN the node 8   (both lists continue 8 -> 4 -> 5 from here)

    ==========================================================================
    No intersection: A = 2 -> 6 -> 4,  B = 1 -> 5
    ==========================================================================

      n = 3, m = 2 -> advance headA once -> headA = [6], headB = [1]
      step 1: 6 vs 1, different  -> advance both
      step 2: 4 vs 5, different  -> advance both
      both are now null -> the loop ends  ->  RETURN nullptr

    ==========================================================================
    Edge cases
    ==========================================================================

      either list empty      : returned nullptr immediately
      same list passed twice : lengths are equal, the first comparison
                               headA == headB succeeds -> returns the head
      lists meet at the tail : e.g. both end at the same last node - found at
                               the last step of the walk
*/
