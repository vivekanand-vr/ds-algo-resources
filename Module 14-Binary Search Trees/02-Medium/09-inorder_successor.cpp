#include <bits/stdc++.h>
using namespace std;

// Q: Given a binary search tree and a node k that is in the tree, return the
//    inorder successor of k: the node with the smallest value that is
//    greater than k's value. If k is the largest node and has no successor,
//    return -1. Return the successor's value.
//
// Example:
//            20
//          /    \  //
//         8      22
//        / \  //
//       4   12
//          /  \  //
//         10   14
// root = [20, 8, 22, 4, 12, null, null, null, null, 10, 14]
// k = 8   ->  10   (8 has a right subtree: its smallest node is 10)
// k = 14  ->  20   (14 has no right child: the answer is the nearest ancestor
//                   that is larger than 14, which is 20)
// k = 22  ->  -1   (22 is the largest value)

/*
    Approach: Search for k while remembering the last ancestor where we turned left

    - The inorder successor is the next value in sorted order. There are two
      cases, depending on whether k has a right subtree:
        1. k HAS a right subtree: every value there is larger than k, and the
           smallest of them - the leftmost node of that subtree - is the
           next value in sorted order. Walk right once, then left as far as
           possible.
        2. k has NO right subtree: the successor is above k. It is the
           nearest ancestor whose LEFT subtree contains k - the one we went
           left from when searching down to k. Going left from an ancestor
           means k is smaller than it, so that ancestor is larger than k;
           the last such ancestor on the path is the smallest of them.
    - Both cases come out of one search from the root. Compare k with the
      current node:
        - node is larger than k: it is a candidate successor, so remember it
          (`successor`), and go left;
        - node is smaller than k: go right (it can't be the successor, so
          the candidate is not updated);
        - node equals k: stop - k is found.
      Each time the search goes left, `successor` is overwritten with a node
      closer to k, so when the search ends it holds the LAST (lowest) one.
    - After the loop: if k has a right child, answer case 1 (the leftmost node
      of the right subtree). Otherwise answer case 2 (the remembered
      ancestor, or -1 if the search never went left - then k is the largest
      value).
    - No parent pointers and no recursion are needed: the search itself
      reconstructs the ancestors that matter.
    - The problem guarantees k is in the tree; if it were not, the loop would
      run off the tree, so the code returns -1 in that case instead of
      dereferencing null.
    - Alternative (not applied here): run a full inorder traversal and return
      the value after k. Correct, but O(n) time and extra space.

    Algorithm Steps
    ----------------
    1. successor = null, curr = root.
    2. While curr is not null:
         a. If curr->data > k->data: successor = curr, curr = curr->left.
         b. Else if curr->data < k->data: curr = curr->right.
         c. Else stop (curr is k).
    3. If curr is null (k not found), return -1.
    4. If curr has a right child: go to it, then left as far as possible,
       and return that node's value.
    5. Otherwise return successor->data, or -1 if successor is null.

    Time Complexity: O(h) - one step per level to find k, plus at most one
                     walk down a left edge, where h is the height: O(log n)
                     for a balanced tree, O(n) for a chain
    Space Complexity: O(1) - a few pointers, no recursion
*/
struct Node {
  int data;
  Node* left;
  Node* right;

  Node(int x) {
    data = x;
    left = nullptr;
    right = nullptr;
  }
};

int inOrderSuccessor(Node* root, Node* k) {
  Node* successor = nullptr;  // last ancestor we went left from
  Node* curr = root;

  while (curr) {
    if (curr->data > k->data) {
      successor = curr;  // larger than k, and closer to k than the previous candidate
      curr = curr->left;
    } else if (curr->data < k->data) {
      curr = curr->right;
    } else {
      break;  // found k
    }
  }

  if (!curr) return -1;  // k is not in the tree

  // case 1: k has a right subtree - its leftmost node is the next larger value
  if (curr->right) {
    curr = curr->right;
    while (curr->left) curr = curr->left;
    return curr->data;
  }

  // case 2: no right subtree - the answer is the last ancestor we turned left at
  return successor ? successor->data : -1;
}

void freeTree(Node* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [20, 8, 22, 4, 12, null, null, null, null, 10, 14]
  Node* root = new Node(20);
  Node* n8 = new Node(8);
  Node* n22 = new Node(22);
  Node* n4 = new Node(4);
  Node* n12 = new Node(12);
  Node* n10 = new Node(10);
  Node* n14 = new Node(14);
  root->left = n8;
  root->right = n22;
  n8->left = n4;
  n8->right = n12;
  n12->left = n10;
  n12->right = n14;

  cout << "root = [20, 8, 22, 4, 12, null, null, null, null, 10, 14]" << endl;
  cout << "successor of 8  : " << inOrderSuccessor(root, n8) << endl;   // 10
  cout << "successor of 14 : " << inOrderSuccessor(root, n14) << endl;  // 20
  cout << "successor of 22 : " << inOrderSuccessor(root, n22) << endl;  // -1
  cout << "successor of 4  : " << inOrderSuccessor(root, n4) << endl;   // 8
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: k = 14   (answer = 20)
    ==========================================================================

              20
            /    \
           8      22
          / \
         4   12
            /  \
           10   14

    Sorted order: 4, 8, 10, 12, 14, 20, 22 - after 14 comes 20.

    Tracked state:
      curr      - the node the search is on
      successor - last ancestor we turned left at (null = never turned left)

    Initial state: curr = 20, successor = null

    --------------------------------------------------------------------------
    curr = 20    20 > 14 -> candidate: successor = 20, go left
    curr = 8     8 < 14  -> go right (successor stays 20)
    curr = 12    12 < 14 -> go right
    curr = 14    14 == 14 -> found, stop
    --------------------------------------------------------------------------
    14 has no right child -> case 2: return successor = 20

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | compare with 14 | action                | successor after |
    |------|-----------------|-----------------------|-----------------|
    |  20  |   20 > 14       | remember, go left     |       20        |
    |  8   |    8 < 14       | go right              |       20        |
    |  12  |   12 < 14       | go right              |       20        |
    |  14  |   equal         | stop                  |       20        |

    Why 20 and not 12: 12 is smaller than 14, so we went RIGHT past it and
    never recorded it. Only nodes larger than k are ever recorded.

    The first main() case, k = 8 (case 1):
      the search reaches 8 after one step left from 20 (successor = 20).
      8 has a right child 12, so ignore successor: go to 12, then left to 10
      (10 has no left child) -> 10.

    The third case, k = 22: the search from 20 goes right (20 < 22) and finds
    22. successor is still null, and 22 has no right child -> -1.

    The fourth case, k = 4: 20 > 4 (successor = 20), 8 > 4 (successor = 8),
    then 4 is found. It has no right child, so the answer is the last
    candidate, 8 - not 20: the later candidate is the lower ancestor.

    Step count backing O(h):
      the search takes at most one step per level; the walk down the left
      edge of the right subtree covers at most the remaining levels below k.
*/
