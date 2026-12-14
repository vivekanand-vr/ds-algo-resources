#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 110) Given the root of a binary tree, determine if it is
//    height-balanced: for EVERY node, the heights of its left and right
//    subtrees differ by at most 1.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// root = [3, 9, 20, null, null, 15, 7]  ->  true
//
//            1
//           / \  //
//          2   2
//         / \  //
//        3   3
//       / \  //
//      4   4
// root = [1, 2, 2, 3, 3, null, null, 4, 4]  ->  false
//   (at the root: left height 3, right height 1 -> differ by 2)
//
// root = []  ->  true

/*
    Approach: Bottom-up height with a -1 "unbalanced" sentinel

    - The obvious solution checks balance at every node by computing both
      subtree heights from scratch - but each height computation walks the
      whole subtree, so a skewed tree costs O(n^2).
    - Do both jobs in ONE postorder pass instead. height(node) returns the
      node's height when its subtree is balanced, and -1 when it is not. A
      node can only be judged after both children have reported, which is
      exactly the order recursion gives on the way back up.
    - At a node:
        - if either child already reported -1, the problem is below: this
          subtree is unbalanced too, so pass -1 up;
        - else if the two heights differ by more than 1, THIS node breaks
          the rule: return -1;
        - else the subtree is balanced: return its height, max + 1.
    - -1 is safe as a sentinel because a real height is never negative (the
      empty tree is 0). Once produced, it travels straight up to the root
      without being mistaken for a height, since every parent checks for it
      first.
    - The tree is balanced exactly when the root's result is not -1. An empty
      tree has height 0, so it needs no special case.
    - Alternative (not applied here): a plain height() function and an
      isBalanced() that calls it at every node - correct but O(n^2) in the
      worst case.

    Algorithm Steps
    ----------------
    1. height(node): if node is null, return 0.
    2. leftHeight = height(node->left), rightHeight = height(node->right).
    3. If leftHeight == -1, rightHeight == -1, or
       |leftHeight - rightHeight| > 1, return -1.
    4. Otherwise return max(leftHeight, rightHeight) + 1.
    5. isBalanced(root): return height(root) != -1.

    Time Complexity: O(n) - every node is visited exactly once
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

// height of the subtree, or -1 if any node inside it is unbalanced
int height(TreeNode* node) {
  if (!node) return 0;

  int leftHeight = height(node->left);
  int rightHeight = height(node->right);

  if (leftHeight == -1 || rightHeight == -1 || abs(leftHeight - rightHeight) > 1) return -1;
  return max(leftHeight, rightHeight) + 1;
}

bool isBalanced(TreeNode* root) { return height(root) != -1; }

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [3, 9, 20, null, null, 15, 7]
  TreeNode* root = new TreeNode(3);
  root->left = new TreeNode(9);
  root->right = new TreeNode(20);
  root->right->left = new TreeNode(15);
  root->right->right = new TreeNode(7);
  cout << "root = [3, 9, 20, null, null, 15, 7]" << endl;
  cout << "balanced: " << (isBalanced(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  // root = [1, 2, 2, 3, 3, null, null, 4, 4]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(2);
  root->left->left = new TreeNode(3);
  root->left->right = new TreeNode(3);
  root->left->left->left = new TreeNode(4);
  root->left->left->right = new TreeNode(4);
  cout << "\nroot = [1, 2, 2, 3, 3, null, null, 4, 4]" << endl;
  cout << "balanced: " << (isBalanced(root) ? "true" : "false") << endl;  // false
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "balanced: " << (isBalanced(nullptr) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 2, 3, 3, null, null, 4, 4]   (n = 7, answer = false)
    ==========================================================================

              1
             / \
            2   2
           / \
          3   3
         / \
        4   4

    Tracked state:
      height(x) - the recursive call on node x (indent = recursion depth)
      -> h      - the height it returns, or -1 if unbalanced

    --------------------------------------------------------------------------
    height(1)
      height(2)                                   <- left child
        height(3)                                 <- its left child
          height(4)  -> children 0, 0 -> 1
          height(4)  -> children 0, 0 -> 1
          -> |1 - 1| = 0 <= 1 ok -> max(1, 1) + 1 = 2
        height(3)    -> children 0, 0 -> 1
        -> |2 - 1| = 1 <= 1 ok -> max(2, 1) + 1 = 3
      height(2)                                   <- right child
        -> children 0, 0 -> 1
      -> |3 - 1| = 2 > 1  ->  return -1           <- the root is unbalanced
    --------------------------------------------------------------------------
    height(root) = -1  ->  RETURN false

    ==========================================================================
    Summary table
    ==========================================================================

    | node        | leftHeight | rightHeight | difference | returns |
    |-------------|------------|-------------|------------|---------|
    | 4 (left)    |     0      |      0      |     0      |    1    |
    | 4 (right)   |     0      |      0      |     0      |    1    |
    | 3 (with 4s) |     1      |      1      |     0      |    2    |
    | 3 (leaf)    |     0      |      0      |     0      |    1    |
    | 2 (left)    |     2      |      1      |     1      |    3    |
    | 2 (right)   |     0      |      0      |     0      |    1    |
    | 1 (root)    |     3      |      1      |     2      |   -1    |

    Every node below the root is balanced; only the root breaks the rule
    (left side 3 levels tall, right side 1). Had the violation been deeper,
    its -1 would have been passed up unchanged through every ancestor.

    The first main() case, [3, 9, 20, null, null, 15, 7]:
      height(9) = 1, height(15) = 1, height(7) = 1,
      height(20) = max(1, 1) + 1 = 2 (|1 - 1| = 0),
      height(3): |1 - 2| = 1 <= 1 -> 3, which is not -1 -> true.

    Step count backing O(n):
      each node is visited once and does constant work (two comparisons and
      a max). The top-down alternative recomputes subtree heights at every
      node and degrades to O(n^2) on a skewed tree.
*/
