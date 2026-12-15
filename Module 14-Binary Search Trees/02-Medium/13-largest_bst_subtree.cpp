#include <bits/stdc++.h>
using namespace std;

// Q: Given a binary tree, find the size (number of nodes) of the largest
//    subtree that is a valid binary search tree (BST). A subtree here is a
//    node together with ALL of its descendants. In a valid BST every node's
//    left subtree holds smaller values and its right subtree holds larger
//    values, and both subtrees are BSTs themselves.
//
// Example:
//         5
//        / \  //
//       2   4
//      / \  //
//     1   3
// root = [5, 2, 4, 1, 3]  ->  3   (the subtree rooted at 2: nodes 2, 1, 3)
//
//           50
//         /    \  //
//        30     60
//       /  \   /  \  //
//      5   20 45   70
//                 /  \  //
//                65   80
// root = [50, 30, 60, 5, 20, 45, 70, null, null, null, null, null, null, 65, 80]  ->  5
//   (the subtree rooted at 60: nodes 60, 45, 70, 65, 80; the root 50 is not
//    a BST because 20 sits in the right subtree of 30)
//
// root = [1]  ->  1

/*
    Approach: Postorder - each subtree reports (min, max, size of the largest BST in it)

    - Testing "is this subtree a BST?" from scratch at every node is O(n) per
      node, O(n^2) overall. Instead, let each node learn what it needs from
      its children, which are processed first (postorder).
    - Each call returns three numbers about its subtree:
        minValue - the smallest value in it, if it is a BST;
        maxValue - the largest value in it, if it is a BST;
        size     - the size of the largest BST found inside it.
      When the subtree IS a BST, `size` is simply its own number of nodes.
    - A node is the root of a BST exactly when:
          left.maxValue < node->data < right.minValue
      (and both children are BSTs, which the return values encode - see below).
      Then the combined subtree is a BST of size left.size + right.size + 1,
      with minValue = min(node->data, left.minValue) and maxValue =
      max(node->data, right.maxValue).
    - An empty subtree is a valid BST of size 0. It reports minValue = INT_MAX
      and maxValue = INT_MIN, so that the comparison above passes against it
      automatically: a missing left child has maxValue INT_MIN, which is
      below any node value, and a missing right child has minValue INT_MAX,
      which is above any node value. A missing child therefore never blocks
      its parent, and leaves and one-child nodes need no special case.
    - If the test fails, this subtree is NOT a BST. It must also make every
      ancestor fail, so it returns minValue = INT_MIN and maxValue = INT_MAX:
      the parent's comparisons (left.maxValue < node->data and node->data <
      right.minValue) are then false for any value. Its `size` field still
      carries the best BST found below, the maximum of the two children's
      sizes, so the answer is not lost.
    - The answer is the `size` field returned for the root.
    - Alternative (not applied here): at every node run validate-BST and a
      node count - correct but O(n^2) in the worst case.

    Algorithm Steps
    ----------------
    1. If node is null, return (min = INT_MAX, max = INT_MIN, size = 0).
    2. left = solve(node->left), right = solve(node->right).
    3. If left.maxValue < node->data and node->data < right.minValue:
         return (min(node->data, left.minValue), max(node->data, right.maxValue),
                 left.size + right.size + 1).
    4. Otherwise return (INT_MIN, INT_MAX, max(left.size, right.size)).
    5. largestBst(root) returns solve(root).size.

    Time Complexity: O(n) - every node is visited once, with constant work
    Space Complexity: O(h) - the recursion depth equals the height h of the
                      tree: O(log n) for a balanced tree, O(n) for a chain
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

struct SubtreeInfo {
  int minValue;  // smallest value in the subtree (meaningful only if it is a BST)
  int maxValue;  // largest value in the subtree (meaningful only if it is a BST)
  int size;      // size of the largest BST inside the subtree
};

SubtreeInfo solve(Node* node) {
  if (!node) return {INT_MAX, INT_MIN, 0};  // empty: a BST of size 0 that never blocks the parent

  SubtreeInfo left = solve(node->left);
  SubtreeInfo right = solve(node->right);

  if (left.maxValue < node->data && node->data < right.minValue) {
    // both sides are BSTs and node fits between them: the whole subtree is a BST
    return {min(node->data, left.minValue), max(node->data, right.maxValue),
            left.size + right.size + 1};
  }

  // not a BST: poison the range so every ancestor fails too, but keep the best size
  return {INT_MIN, INT_MAX, max(left.size, right.size)};
}

int largestBst(Node* root) { return solve(root).size; }

void freeTree(Node* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [5, 2, 4, 1, 3]
  Node* root = new Node(5);
  root->left = new Node(2);
  root->right = new Node(4);
  root->left->left = new Node(1);
  root->left->right = new Node(3);
  cout << "root = [5, 2, 4, 1, 3]" << endl;
  cout << "largest BST subtree size: " << largestBst(root) << endl;  // 3
  freeTree(root);

  // the 9-node tree from the header
  root = new Node(50);
  root->left = new Node(30);
  root->right = new Node(60);
  root->left->left = new Node(5);
  root->left->right = new Node(20);
  root->right->left = new Node(45);
  root->right->right = new Node(70);
  root->right->right->left = new Node(65);
  root->right->right->right = new Node(80);
  cout << "\nroot = [50, 30, 60, 5, 20, 45, 70, ..., 65, 80]" << endl;
  cout << "largest BST subtree size: " << largestBst(root) << endl;  // 5
  freeTree(root);

  // root = [1]
  root = new Node(1);
  cout << "\nroot = [1]" << endl;
  cout << "largest BST subtree size: " << largestBst(root) << endl;  // 1
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 2, 4, 1, 3]   (answer = 3)
    ==========================================================================

           5
          / \
         2   4
        / \
       1   3

    Notation: (min, max, size); INF = INT_MAX, -INF = INT_MIN

    Tracked state:
      solve(x) - the recursive call on node x (indent = recursion depth)
      -> r     - the (min, max, size) it returns

    --------------------------------------------------------------------------
    solve(5)
      solve(2)
        solve(1)
          left  = solve(null) = (INF, -INF, 0)
          right = solve(null) = (INF, -INF, 0)
          -INF < 1 < INF ok -> BST: (min(1, INF) = 1, max(1, -INF) = 1, 0 + 0 + 1 = 1)
          -> (1, 1, 1)
        solve(3)
          same as a leaf -> (3, 3, 1)
        left = (1, 1, 1), right = (3, 3, 1)
        left.max 1 < 2 and 2 < right.min 3 ok -> BST:
          (min(2, 1) = 1, max(2, 3) = 3, 1 + 1 + 1 = 3)
        -> (1, 3, 3)
      solve(4)
        a leaf -> (4, 4, 1)
      left = (1, 3, 3), right = (4, 4, 1)
      left.max 3 < 5 ok, but 5 < right.min 4 ? NO -> not a BST
        -> (-INF, INF, max(3, 1) = 3)
    --------------------------------------------------------------------------
    RETURN size = 3

    ==========================================================================
    Summary table
    ==========================================================================

    | node | left (min,max,size) | right (min,max,size) | BST?       | returns          |
    |------|---------------------|----------------------|------------|------------------|
    |  1   | (INF,-INF,0)        | (INF,-INF,0)         | yes        | (1, 1, 1)        |
    |  3   | (INF,-INF,0)        | (INF,-INF,0)         | yes        | (3, 3, 1)        |
    |  2   | (1, 1, 1)           | (3, 3, 1)            | yes        | (1, 3, 3)        |
    |  4   | (INF,-INF,0)        | (INF,-INF,0)         | yes        | (4, 4, 1)        |
    |  5   | (1, 3, 3)           | (4, 4, 1)            | no (5 > 4) | (-INF, INF, 3)   |

    At the root, the left subtree is a fine BST (largest value 3 < 5), but
    the right subtree contains 4, which is smaller than 5 yet sits on its
    right. The root therefore fails, and the best size found below (3, from
    the subtree at 2) is passed up as the answer.

    Why the failing return is (-INF, INF, ...): a parent checks
    left.max < node < right.min. With left.max = INF the first test is false
    and with right.min = -INF the second is false, whichever side the failed
    subtree is on - so a non-BST subtree can never be absorbed into a larger
    BST, while its `size` still reports the best BST found inside it.

    Step count backing O(n):
      each node makes one call and does two comparisons and a few min/max
      operations; no subtree is ever re-examined.
*/
