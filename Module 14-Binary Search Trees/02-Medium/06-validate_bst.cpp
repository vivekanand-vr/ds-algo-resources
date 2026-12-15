#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 98) Given the root of a binary tree, determine if it is a
//    valid binary search tree (BST). A valid BST satisfies:
//      - the left subtree of a node contains only nodes with values LESS
//        than the node's value,
//      - the right subtree of a node contains only nodes with values
//        GREATER than the node's value,
//      - both the left and right subtrees are themselves valid BSTs.
//
// Example:
//        2
//       / \  //
//      1   3
// root = [2, 1, 3]  ->  true
//
//        5
//       / \  //
//      1   4
//         / \  //
//        3   6
// root = [5, 1, 4, null, null, 3, 6]  ->  false   (4 is smaller than the root 5 but sits in its right subtree)
//
//        5
//       / \  //
//      4   6
//         / \  //
//        3   7
// root = [5, 4, 6, null, null, 3, 7]  ->  false
//   (every parent/child pair looks fine, but 3 is in the right subtree of 5)
//
// root = [2147483647]  ->  true

/*
    Approach: Pass down the open range (low, high) that each value must fall in

    - Checking only "left child < node < right child" is NOT enough: in the
      third example every parent-child pair is ordered correctly, yet 3 lies
      in the right subtree of 5 and is smaller than 5. The rule applies to
      the WHOLE subtree, so each node must be compared against every
      ancestor, not just its parent.
    - Carry that information down as a range. Each node must satisfy
          low < node->val < high
      The root may be anything: the range starts as (-infinity, +infinity).
    - Going to the LEFT child tightens the upper bound to the current value
      (everything on the left must be smaller than this node); going to the
      RIGHT child tightens the lower bound to the current value. A bound set
      higher up stays in force deeper down, which is how a node is compared
      with all its ancestors.
    - The bounds are strict, so a value equal to an ancestor is rejected -
      a BST here has no duplicates.
    - The bounds are long long, not int: a node may legitimately hold INT_MIN
      or INT_MAX, and an int bound could not sit strictly outside those. (The
      type `long` is only 32 bits on some compilers, such as on Windows, so
      long long is the safe choice.)
    - A null node has no value to violate anything, so it is valid; that is
      the base case and it also handles the empty tree.
    - Alternative (not applied here): inorder traversal of a BST is strictly
      increasing, so run an inorder walk and check that each value is larger
      than the previous one. Same O(n) time.

    Algorithm Steps
    ----------------
    1. isValid(node, low, high): if node is null, return true.
    2. If node->val <= low or node->val >= high, return false.
    3. Return isValid(node->left, low, node->val) &&
              isValid(node->right, node->val, high).
    4. isValidBST(root): return isValid(root, LLONG_MIN, LLONG_MAX).

    Time Complexity: O(n) - every node is visited at most once, with constant
                     work, and the walk stops at the first violation
    Space Complexity: O(h) - the recursion depth equals the height h of the
                      tree: O(log n) for a balanced tree, O(n) for a chain
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;

  TreeNode(int x) {
    val = x;
    left = nullptr;
    right = nullptr;
  }
};

bool isValid(TreeNode* node, long long low, long long high) {
  if (!node) return true;
  if (node->val <= low || node->val >= high) return false;  // outside the allowed open range

  return isValid(node->left, low, node->val) && isValid(node->right, node->val, high);
}

bool isValidBST(TreeNode* root) { return isValid(root, LLONG_MIN, LLONG_MAX); }

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [2, 1, 3]
  TreeNode* root = new TreeNode(2);
  root->left = new TreeNode(1);
  root->right = new TreeNode(3);
  cout << "root = [2, 1, 3]" << endl;
  cout << "valid BST: " << (isValidBST(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  // root = [5, 1, 4, null, null, 3, 6]
  root = new TreeNode(5);
  root->left = new TreeNode(1);
  root->right = new TreeNode(4);
  root->right->left = new TreeNode(3);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [5, 1, 4, null, null, 3, 6]" << endl;
  cout << "valid BST: " << (isValidBST(root) ? "true" : "false") << endl;  // false
  freeTree(root);

  // root = [5, 4, 6, null, null, 3, 7]
  root = new TreeNode(5);
  root->left = new TreeNode(4);
  root->right = new TreeNode(6);
  root->right->left = new TreeNode(3);
  root->right->right = new TreeNode(7);
  cout << "\nroot = [5, 4, 6, null, null, 3, 7]" << endl;
  cout << "valid BST: " << (isValidBST(root) ? "true" : "false") << endl;  // false
  freeTree(root);

  // root = [2147483647]
  root = new TreeNode(INT_MAX);
  cout << "\nroot = [2147483647]" << endl;
  cout << "valid BST: " << (isValidBST(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 4, 6, null, null, 3, 7]   (answer = false)
    ==========================================================================

          5
         / \
        4   6
           / \
          3   7

    Tracked state:
      isValid(x, low, high) - the recursive call on node x with its allowed
                              open range (indent = recursion depth)
      -> r                  - the result it returns

    --------------------------------------------------------------------------
    isValid(5, -inf, +inf)
      5 is inside (-inf, +inf) ok
      left:  isValid(4, -inf, 5)          <- left child: upper bound becomes 5
        4 is inside (-inf, 5) ok
        isValid(null, ...) -> true
        isValid(null, ...) -> true
        -> true
      right: isValid(6, 5, +inf)          <- right child: lower bound becomes 5
        6 is inside (5, +inf) ok
        left:  isValid(3, 5, 6)           <- 3 inherits the lower bound 5 from the root
          3 <= 5  -> outside (5, 6)
          -> false
        false && ... -> the right child 7 is NOT visited (short-circuit)
        -> false
      true && false = false
    --------------------------------------------------------------------------
    RETURN false

    ==========================================================================
    Summary table
    ==========================================================================

    | node | low  | high | inside (low, high)? | result |
    |------|------|------|---------------------|--------|
    |  5   | -inf | +inf |         yes         |   -    |
    |  4   | -inf |  5   |         yes         |  true  |
    |  6   |  5   | +inf |         yes         |   -    |
    |  3   |  5   |  6   |   no (3 <= 5)       | false  |

    Node 3 is a left child of 6, and 3 < 6 is fine - the violation shows up
    only because the range (5, 6) passed down from the ancestors rules out
    anything not larger than 5.

    The second main() case, root = [5, 1, 4, null, null, 3, 6]: the right
    child 4 is checked against the range (5, +inf) and fails on the spot
    (4 <= 5), before its children are looked at.

    The fourth case, root = [2147483647]: the range is (LLONG_MIN, LLONG_MAX)
    and INT_MAX is strictly inside it. An int-typed upper bound could not
    hold a value strictly above INT_MAX, and a valid tree would be rejected.

    Step count backing O(n):
      each node makes one call and does two comparisons, and any violation
      stops the walk early through the short-circuiting &&.
*/
