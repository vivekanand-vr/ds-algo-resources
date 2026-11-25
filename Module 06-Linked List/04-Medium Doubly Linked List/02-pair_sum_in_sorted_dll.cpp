#include <bits/stdc++.h>
using namespace std;

// Q: (GeeksforGeeks) Given a SORTED doubly linked list of distinct positive
// integers and an integer target, find all pairs of nodes whose values add up
// to target. Return the pairs as [smaller, larger] in increasing order of the
// smaller value.
//
// Example:
// list = 1 <-> 2 <-> 4 <-> 5 <-> 6 <-> 8 <-> 9, target = 7  ->  [[1, 6], [2, 5]]
// list = 1 <-> 5 <-> 6,                         target = 6  ->  [[1, 5]]
// list = 1 <-> 2 <-> 3,                         target = 10 ->  []

struct Node {
  int data;
  Node* next;
  Node* prev;
  Node(int x) : data(x), next(nullptr), prev(nullptr) {}
};

/*
    Approach: Two pointers - one at the head, one at the tail - moving inwards

    - The list is sorted, so the head holds the smallest value and the tail the
      largest. A doubly linked list lets the second pointer walk BACKWARDS
      through prev, which a singly linked list could not.
    - Walk to the tail to place high; low starts at the head.
    - Compare sum = low->data + high->data with target:
        sum == target : record [low, high], then move BOTH inwards (the values
                        are distinct, so neither node can pair again)
        sum  > target : the sum is too large; the only way to shrink it is a
                        smaller high, so high = high->prev
        sum  < target : the sum is too small; low = low->next
    - Stop when the pointers meet or cross. low == high means the same node (a
      node cannot pair with itself). Crossing means low has moved past high,
      which in a doubly linked list shows up as low->prev == high.
      (low and high are also checked for null as a safety guard.)
    - Every step discards one node from consideration, so the whole list is
      scanned once.
    - Alternatives: a hash set of seen values (O(n) extra space), or fixing one
      node and scanning for its partner (O(n^2)). The two-pointer version needs
      the list to be sorted but uses O(1) extra space.
    - The distinct-values guarantee matters: with duplicates, moving both
      pointers after a match could skip valid pairs.

    Algorithm Steps
    ----------------
    1. If the list is empty, return an empty result.
    2. Set low = head and move high to the last node.
    3. While low and high are not null, low != high and low->prev != high:
         a. sum = low->data + high->data.
         b. sum == target: add [low->data, high->data]; high = high->prev;
            low = low->next.
         c. sum > target: high = high->prev.
         d. sum < target: low = low->next.
    4. Return the result.

    Time Complexity: O(n) - n steps to reach the tail, then low and high
                      together travel at most n nodes.
    Space Complexity: O(1) - two pointers (the output is not counted).
*/
vector<vector<int>> givenSumPairs(Node* head, int target) {
  vector<vector<int>> res;
  if (!head) return res;

  Node *low = head, *high = head;
  while (high->next != nullptr) {  // move high to the last node
    high = high->next;
  }

  // stop when the pointers meet (low == high) or cross (low->prev == high)
  while (low != nullptr && high != nullptr && low != high &&
         low->prev != high) {
    int sum = low->data + high->data;
    if (sum == target) {
      res.push_back({low->data, high->data});
      high = high->prev;
      low = low->next;
    } else if (sum > target) {
      high = high->prev;  // need a smaller sum: use a smaller high
    } else {
      low = low->next;  // need a bigger sum: use a bigger low
    }
  }

  return res;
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

void printList(Node* head) {
  if (!head) {
    cout << "(empty)";
    return;
  }
  for (Node* curr = head; curr != nullptr; curr = curr->next) {
    cout << curr->data << (curr->next ? " <-> " : "");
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
  vector<pair<vector<int>, int>> tests = {
      {{1, 2, 4, 5, 6, 8, 9}, 7}, {{1, 5, 6}, 6}, {{1, 2, 3}, 10}};

  for (auto& [values, target] : tests) {
    Node* head = buildList(values);

    cout << "List:   ";
    printList(head);
    cout << "   (target = " << target << ")" << endl;

    vector<vector<int>> res = givenSumPairs(head, target);

    cout << "Pairs:  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << "[" << res[i][0] << ", " << res[i][1] << "]"
           << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl << endl;

    freeList(head);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: list = 1 <-> 2 <-> 4 <-> 5 <-> 6 <-> 8 <-> 9, target = 7
             (answer = [[1, 6], [2, 5]])
    ==========================================================================

      1 <-> 2 <-> 4 <-> 5 <-> 6 <-> 8 <-> 9
      low                               high

    | low | high | sum        | vs 7 | action                         | result      |
    |-----|------|------------|------|--------------------------------|-------------|
    | 1   | 9    | 1 + 9 = 10 | >    | high = 8                       |             |
    | 1   | 8    | 1 + 8 = 9  | >    | high = 6                       |             |
    | 1   | 6    | 1 + 6 = 7  | ==   | add [1, 6]; low = 2, high = 5  | [1,6]       |
    | 2   | 5    | 2 + 5 = 7  | ==   | add [2, 5]; low = 4, high = 4  | [1,6],[2,5] |
    | 4   | 4    | low == high| stop | the same node cannot pair      |             |

    RETURN  ->  [[1, 6], [2, 5]]

    ==========================================================================
    Crossing pointers: list = 1 <-> 5 <-> 6, target = 6   (answer = [[1, 5]])
    ==========================================================================

    | low | high | sum        | vs 6 | action                         |
    |-----|------|------------|------|--------------------------------|
    | 1   | 6    | 1 + 6 = 7  | >    | high = 5                       |
    | 1   | 5    | 1 + 5 = 6  | ==   | add [1, 5]; low = 5, high = 1  |
    | 5   | 1    | low->prev == high (1) | stop - they crossed |

    RETURN  ->  [[1, 5]]

    ==========================================================================
    Edge cases
    ==========================================================================

      empty list      : returns an empty result
      single node     : low == high from the start, the loop does not run
      no pair         : [1, 2, 3], target 10 -> high and low keep moving until
                        they meet, the result stays empty
      null checks     : low and high are tested for null only as a guard. The
                        meet / cross tests (low == high, low->prev == high)
                        already end the loop before either pointer can step
                        off the list
*/
