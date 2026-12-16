#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 222) Given the root of a COMPLETE binary tree, return the
//    number of nodes in the tree. In a complete binary tree every level,
//    except possibly the last, is completely filled, and all nodes in the
//    last level are as far left as possible. The last level can hold between
//    1 and 2^h nodes (h is the height of the tree).
//
//    Design an algorithm that runs in less than O(n) time.
//
// Example:
//          1
//         / \  //
//        2   3
//       / \ /
//      4  5 6
// root = [1, 2, 3, 4, 5, 6]  ->  6
//
//          1
//         / \  //
//        2   3
//       / \ / \  //
//      4  5 6  7
// root = [1, 2, 3, 4, 5, 6, 7]  ->  7   (a perfect tree: no recursion needed)
//
// root = [1]  ->  1
// root = []   ->  0

/*
    Approach: Use the completeness - a perfect subtree's size is a formula

    - Counting by visiting every node is O(n). A complete tree has structure
      that avoids it: at any node, AT LEAST ONE of its two subtrees is a
      perfect tree (completely filled), and a perfect tree of h levels has
      exactly 2^h - 1 nodes, which needs no traversal.
    - How to recognise a perfect tree cheaply: in a complete tree the leftmost
      path is the longest, and the rightmost path is the shortest. If the two
      have the same length, every level is full, so the tree is perfect.
          leftHeight  = number of nodes going left, left, left ... to the end
          rightHeight = number of nodes going right, right, right ... to the end
          leftHeight == rightHeight  ->  perfect: size = 2^h - 1
    - If they differ, the last level is only partly filled. Count the two
      subtrees recursively and add the root:
          size = 1 + countNodes(left) + countNodes(right)
      One of these two calls hits a perfect subtree and returns immediately
      from the formula; only the other keeps recursing. So the recursion goes
      down a single path, one level at a time.
    - 2^h is computed as 1 << h. It cannot overflow an int: the tree has at
      most about 5 * 10^4 nodes in the usual limits, so h <= ~16.
    - Alternative (not applied here): plain recursion
      countNodes(left) + countNodes(right) + 1 is O(n), and ignores the
      structure. Another O(log^2 n) approach binary-searches the index of the
      last node in the bottom level.

    Algorithm Steps
    ----------------
    1. If root is null, return 0.
    2. leftHeight = nodes on the path root -> left -> left ... ;
       rightHeight = nodes on the path root -> right -> right ... .
    3. If leftHeight == rightHeight, return (1 << leftHeight) - 1.
    4. Otherwise return 1 + countNodes(root->left) + countNodes(root->right).

    Time Complexity: O(log^2 n) - the recursion goes down at most h = O(log n)
                     levels (one non-perfect subtree per level), and each level
                     measures two heights in O(log n)
    Space Complexity: O(log n) - the recursion depth is the height of the tree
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

int leftHeight(TreeNode* node) {
  int height = 0;
  while (node) {
    height++;
    node = node->left;
  }
  return height;
}

int rightHeight(TreeNode* node) {
  int height = 0;
  while (node) {
    height++;
    node = node->right;
  }
  return height;
}

int countNodes(TreeNode* root) {
  if (!root) return 0;

  int lh = leftHeight(root);
  int rh = rightHeight(root);

  if (lh == rh) return (1 << lh) - 1;  // perfect tree: 2^h - 1 nodes, no need to look inside

  return 1 + countNodes(root->left) + countNodes(root->right);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 2, 3, 4, 5, 6]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->left = new TreeNode(6);
  cout << "root = [1, 2, 3, 4, 5, 6]" << endl;
  cout << "nodes: " << countNodes(root) << endl;  // 6
  freeTree(root);

  // root = [1, 2, 3, 4, 5, 6, 7]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->left = new TreeNode(6);
  root->right->right = new TreeNode(7);
  cout << "\nroot = [1, 2, 3, 4, 5, 6, 7]" << endl;
  cout << "nodes: " << countNodes(root) << endl;  // 7
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "nodes: " << countNodes(root) << endl;  // 1
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "nodes: " << countNodes(nullptr) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, 6]   (n = 6, answer = 6)
    ==========================================================================

            1
           / \
          2   3
         / \ /
        4  5 6

    Tracked state:
      countNodes(x) - the recursive call on node x (indent = recursion depth)
      lh, rh        - leftHeight / rightHeight measured from x, in nodes

    --------------------------------------------------------------------------
    countNodes(1)
      lh: 1 -> 2 -> 4            = 3 nodes
      rh: 1 -> 3                 = 2 nodes   (3 has no right child)
      3 != 2 -> the last level is partial -> 1 + count(2) + count(3)
      countNodes(2)
        lh: 2 -> 4               = 2
        rh: 2 -> 5               = 2
        equal -> perfect: (1 << 2) - 1 = 3        <- no recursion into 4 and 5
      countNodes(3)
        lh: 3 -> 6               = 2
        rh: 3                    = 1
        2 != 1 -> 1 + count(6) + count(null)
        countNodes(6)
          lh = 1, rh = 1 -> equal -> (1 << 1) - 1 = 1
        countNodes(null) = 0
        -> 1 + 1 + 0 = 2
      -> 1 + 3 + 2 = 6
    --------------------------------------------------------------------------
    RETURN 6

    ==========================================================================
    Summary table
    ==========================================================================

    | node | lh | rh | perfect? | returns                     |
    |------|----|----|----------|-----------------------------|
    |  1   | 3  | 2  |    no    | 1 + count(2) + count(3) = 6 |
    |  2   | 2  | 2  |   yes    | 2^2 - 1 = 3                 |
    |  3   | 2  | 1  |    no    | 1 + count(6) + count(null) = 2 |
    |  6   | 1  | 1  |   yes    | 2^1 - 1 = 1                 |

    The left subtree (2, 4, 5) was counted with one formula and never
    walked. Only the path 1 -> 3 -> 6, along the unfilled edge of the last
    level, needed recursion.

    The second main() case, [1, 2, 3, 4, 5, 6, 7], is perfect:
      lh = rh = 3 at the root -> (1 << 3) - 1 = 7 immediately, without
      visiting a single child.

    Step count backing O(log^2 n):
      a complete tree has height h = O(log n). At each level of the
      recursion, one of the two subtrees is perfect and returns at once, so
      there are at most h levels of recursion; each level measures two
      heights, each O(h). Total O(h * h) = O(log^2 n).
*/
