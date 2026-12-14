#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 543) Given the root of a binary tree, return the length of
//    its diameter: the length of the longest path between any two nodes in
//    the tree. The path may or may not pass through the root. The length of
//    a path is the number of EDGES on it.
//
// Example:
//            1
//           / \  //
//          2   3
//         / \  //
//        4   5
// root = [1, 2, 3, 4, 5]  ->  3   (path 4 -> 2 -> 1 -> 3, or 5 -> 2 -> 1 -> 3)
//
// root = [1, 2]  ->  1
// root = [1]     ->  0

/*
    Approach: Height recursion that also records the best path through each node

    - Every path has a highest node - the one where it turns around. So the
      diameter is the best, over all nodes, of the longest path that has that
      node as its top. For a node, that path goes down its left side and down
      its right side:
          path through node = leftHeight + rightHeight      (in edges)
      where a child's height is the number of nodes on its longest downward
      path - which is also the number of edges from this node down to the
      deepest leaf on that side.
    - Heights are computed by the same recursion as max depth, so one
      postorder pass gets everything: each call computes both children's
      heights, updates the running best with leftHeight + rightHeight, and
      returns its own height.
    - The best path does NOT have to pass through the root - a deep, bushy
      subtree can hold a longer path than anything through the root - which
      is why the maximum is kept across all nodes, not read at the top.
    - Heights are counted in NODES (a leaf returns 1, null returns 0), so the
      sum needs no adjustment: a path with L nodes below on the left, the top
      node, and R nodes below on the right has L + 1 + R nodes, i.e. L + R
      edges.
    - The running best lives in `diameter`, passed by reference, so every
      call updates the same variable. The recursion RETURNS a height, which
      is a different quantity from what is being maximised - that is the
      trick of this whole family of problems.

    Algorithm Steps
    ----------------
    1. height(node, diameter): if node is null, return 0.
    2. leftHeight = height(node->left), rightHeight = height(node->right).
    3. diameter = max(diameter, leftHeight + rightHeight).
    4. Return max(leftHeight, rightHeight) + 1.
    5. diameterOfBinaryTree(root): diameter = 0; call height; return diameter.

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

int height(TreeNode* node, int& diameter) {
  if (!node) return 0;

  int leftHeight = height(node->left, diameter);
  int rightHeight = height(node->right, diameter);

  diameter = max(diameter, leftHeight + rightHeight);  // longest path turning at this node
  return max(leftHeight, rightHeight) + 1;             // but only ONE side continues upward
}

int diameterOfBinaryTree(TreeNode* root) {
  int diameter = 0;
  height(root, diameter);
  return diameter;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 2, 3, 4, 5]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  cout << "root = [1, 2, 3, 4, 5]" << endl;
  cout << "diameter: " << diameterOfBinaryTree(root) << endl;  // 3
  freeTree(root);

  // root = [1, 2]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  cout << "\nroot = [1, 2]" << endl;
  cout << "diameter: " << diameterOfBinaryTree(root) << endl;  // 1
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "diameter: " << diameterOfBinaryTree(root) << endl;  // 0
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5]   (n = 5, answer = 3)
    ==========================================================================

              1
             / \
            2   3
           / \
          4   5

    Tracked state:
      height(x)  - the recursive call on node x (indent = recursion depth)
      diameter   - best path length (edges) seen so far
      -> h       - the height (in nodes) that call returns

    Initial state: diameter = 0

    --------------------------------------------------------------------------
    height(1)
      height(2)
        height(4)
          children heights 0, 0 -> candidate 0 + 0 = 0   diameter = 0
          -> returns 1
        height(5)
          children heights 0, 0 -> candidate 0               diameter = 0
          -> returns 1
        children heights 1, 1 -> candidate 1 + 1 = 2         diameter = 2
        -> returns max(1, 1) + 1 = 2
      height(3)
        children heights 0, 0 -> candidate 0                 diameter = 2
        -> returns 1
      children heights 2, 1 -> candidate 2 + 1 = 3           diameter = 3
      -> returns max(2, 1) + 1 = 3
    --------------------------------------------------------------------------
    RETURN diameter = 3

    ==========================================================================
    Summary table
    ==========================================================================

    | node | leftHeight | rightHeight | candidate | diameter after | returns |
    |------|------------|-------------|-----------|----------------|---------|
    |  4   |     0      |      0      |     0     |       0        |    1    |
    |  5   |     0      |      0      |     0     |       0        |    1    |
    |  2   |     1      |      1      |     2     |       2        |    2    |
    |  3   |     0      |      0      |     0     |       2        |    1    |
    |  1   |     2      |      1      |     3     |       3        |    3    |

    The winning path 4 -> 2 -> 1 -> 3 turns at node 1: it goes 2 edges down
    the left side (1 -> 2 -> 4) and 1 edge down the right (1 -> 3). At node
    2 the best turning path was 4 -> 2 -> 5 (length 2), which lost.

    Why the return value is not the diameter: a node returns only its
    deeper side (max + 1), because a path that continues UPWARD through the
    parent can use just one child. The both-sides sum is used only to update
    the answer.

    Step count backing O(n):
      each node is visited exactly once and does constant work (one sum, one
      max for the answer, one max for the return value).
*/
