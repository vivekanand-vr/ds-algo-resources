#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 104) Given the root of a binary tree, return its maximum
//    depth: the number of nodes along the longest path from the root down
//    to the farthest leaf.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// root = [3, 9, 20, null, null, 15, 7]  ->  3   (path 3 -> 20 -> 15)
//
// root = [1, null, 2]  ->  2
// root = []            ->  0

/*
    Approach: Recursion - a tree is as deep as its deeper subtree, plus one

    - The depth of a tree is defined in terms of the depth of its subtrees:
      the root adds one level on top of whichever child subtree is deeper.
          depth(node) = 1 + max(depth(left), depth(right))
    - Base case: an empty tree (nullptr) has depth 0. That single case also
      covers leaves: a leaf is 1 + max(0, 0) = 1, and an empty input tree
      returns 0 with no special code.
    - The answer is built on the way BACK UP the recursion: a node can only
      report its depth after both children have reported theirs. This
      "children first, then combine" shape is postorder, and it is the
      pattern behind every problem in this folder (balanced tree, diameter,
      path sum).
    - Alternative (not applied here): level order with a queue - count how
      many levels the BFS goes through. Same O(n) time, but O(w) queue space
      instead of O(h) stack space.

    Algorithm Steps
    ----------------
    1. If node is null, return 0.
    2. leftDepth = maxDepth(node->left), rightDepth = maxDepth(node->right).
    3. Return max(leftDepth, rightDepth) + 1.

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

int maxDepth(TreeNode* root) {
  if (!root) return 0;

  int leftDepth = maxDepth(root->left);
  int rightDepth = maxDepth(root->right);
  return max(leftDepth, rightDepth) + 1;  // this node adds one level
}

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
  cout << "max depth: " << maxDepth(root) << endl;  // 3
  freeTree(root);

  // root = [1, null, 2]
  root = new TreeNode(1);
  root->right = new TreeNode(2);
  cout << "\nroot = [1, null, 2]" << endl;
  cout << "max depth: " << maxDepth(root) << endl;  // 2
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "max depth: " << maxDepth(nullptr) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [3, 9, 20, null, null, 15, 7]   (n = 5, answer = 3)
    ==========================================================================

             3
            / \
           9  20
             /  \
            15   7

    Tracked state:
      maxDepth(x) - the recursive call on node x (indent = recursion depth)
      -> d        - the depth that call returns

    --------------------------------------------------------------------------
    maxDepth(3)
      maxDepth(9)
        maxDepth(null) -> 0
        maxDepth(null) -> 0
        -> max(0, 0) + 1 = 1
      maxDepth(20)
        maxDepth(15)
          maxDepth(null) -> 0
          maxDepth(null) -> 0
          -> max(0, 0) + 1 = 1
        maxDepth(7)
          maxDepth(null) -> 0
          maxDepth(null) -> 0
          -> max(0, 0) + 1 = 1
        -> max(1, 1) + 1 = 2
      -> max(1, 2) + 1 = 3
    --------------------------------------------------------------------------
    RETURN 3

    ==========================================================================
    Summary table
    ==========================================================================

    | node | leftDepth | rightDepth | returns |
    |------|-----------|------------|---------|
    |  9   |     0     |     0      |    1    |
    |  15  |     0     |     0      |    1    |
    |  7   |     0     |     0      |    1    |
    |  20  |     1     |     1      |    2    |
    |  3   |     1     |     2      |    3    |

    Values come back in postorder (9, 15, 7, 20, 3): each node waits for its
    children. The deeper side wins at every node - at the root, the right
    subtree (depth 2) beats the left (depth 1), so the answer follows the
    path 3 -> 20 -> 15.

    Step count backing O(n):
      every node makes exactly one call, plus one cheap call per null child
      slot (n + 1 of them), each doing constant work.
*/
