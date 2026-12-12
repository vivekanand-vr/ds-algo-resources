#include <bits/stdc++.h>
using namespace std;

// Q: Represent a binary tree in C++: define a node type, build a small tree
//    by hand, and print every node together with its children. Free the tree
//    when done.
//
// Example:
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
//
// LeetCode-style level-order array: [1, 2, 3, 4, 5, null, 6]
// Output:
//   node 1: left = 2, right = 3
//   node 2: left = 4, right = 5
//   node 4: left = -, right = -
//   node 5: left = -, right = -
//   node 3: left = -, right = 6
//   node 6: left = -, right = -

/*
    Approach: A node with two child pointers; the root pointer IS the tree

    - A binary tree is a recursive structure: every node holds a value and
      at most two children, and each child is itself the root of a smaller
      binary tree. So one node type with `left` and `right` pointers is
      enough - there is no separate "tree" type.
    - A missing child is nullptr. A leaf is a node whose two pointers are
      both nullptr, and the empty tree is just a nullptr root. Every
      recursive function on trees stops at nullptr, so the empty tree and
      the leaves need no special code.
    - The whole tree is held by a pointer to its root. Holding the root is
      enough to reach every node by following left / right pointers; losing
      it (without freeing the nodes first) leaks the entire tree.
    - The constructor sets both pointers to nullptr, so a freshly created
      node is a valid one-node tree and children are attached afterwards.
    - Every node comes from `new`, so the tree must be freed. Deleting a
      node before its children would lose the only pointers to them, so
      freeTree deletes the children FIRST and the node last (post-order).
    - printNodes visits a node, then its left subtree, then its right
      subtree - the same recursion that every traversal in this folder is
      built on.
    - Alternative (not applied here): store the tree in an array where the
      node at index i has children at 2i + 1 and 2i + 2 (the layout a heap
      uses). It needs no pointers, but wastes slots for sparse trees.

    Algorithm Steps
    ----------------
    1. Node: val, left = nullptr, right = nullptr.
    2. Build: create the root, then attach children with
       node->left = new TreeNode(v) / node->right = new TreeNode(v).
    3. printNodes(node): if node is null return; print the node with its
       children ("-" for a missing one); recurse into left, then right.
    4. freeTree(node): if node is null return; free left, free right, then
       delete node.

    Time Complexity: O(n) - building, printing and freeing each touch every
                     node once
    Space Complexity: O(n) - one node per value; the recursion adds O(h) stack
                      frames, where h is the height (O(n) for a tree that is
                      one long chain)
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

void printNodes(TreeNode* node) {
  if (!node) return;

  cout << "node " << node->val << ": left = ";
  if (node->left) cout << node->left->val; else cout << "-";
  cout << ", right = ";
  if (node->right) cout << node->right->val; else cout << "-";
  cout << endl;

  printNodes(node->left);
  printNodes(node->right);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);   // children first: they are only reachable through node
  freeTree(node->right);
  delete node;
}

int main() {
  //           1
  //          / \  //
  //         2   3
  //        / \   \  //
  //       4   5   6
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);

  printNodes(root);

  freeTree(root);
  return 0;
}

/*
    ==========================================================================
    DRY RUN: the tree [1, 2, 3, 4, 5, null, 6]   (n = 6, height = 3 levels)
    ==========================================================================

    Tracked state:
      node - the node printNodes / freeTree is currently visiting
      out  - what has been printed so far

    BUILD (each line is one statement in main):
    --------------------------------------------------------------------------
      root = new TreeNode(1)               1
      root->left = new TreeNode(2)         1 -> left 2
      root->right = new TreeNode(3)        1 -> left 2, right 3
      root->left->left = new TreeNode(4)   2 -> left 4
      root->left->right = new TreeNode(5)  2 -> left 4, right 5
      root->right->right = new TreeNode(6) 3 -> right 6   (3 has no left child)

    printNodes(root)   (indent = recursion depth)
    --------------------------------------------------------------------------
    printNodes(1)
      print        node 1: left = 2, right = 3
      printNodes(2)
        print      node 2: left = 4, right = 5
        printNodes(4)
          print    node 4: left = -, right = -
          printNodes(nullptr) -> returns
          printNodes(nullptr) -> returns
        printNodes(5)
          print    node 5: left = -, right = -
          printNodes(nullptr) -> returns
          printNodes(nullptr) -> returns
      printNodes(3)
        print      node 3: left = -, right = 6
        printNodes(nullptr) -> returns
        printNodes(6)
          print    node 6: left = -, right = -
          printNodes(nullptr) -> returns
          printNodes(nullptr) -> returns

    freeTree(root)   (a node is deleted only after both of its subtrees)
    --------------------------------------------------------------------------
      delete order: 4, 5, 2, 6, 3, 1

    ==========================================================================
    Summary table
    ==========================================================================

    | node | left | right | printed (order) | deleted (order) |
    |------|------|-------|-----------------|-----------------|
    |  1   |  2   |   3   |        1st      |       6th       |
    |  2   |  4   |   5   |        2nd      |       3rd       |
    |  4   |  -   |   -   |        3rd      |       1st       |
    |  5   |  -   |   -   |        4th      |       2nd       |
    |  3   |  -   |   6   |        5th      |       5th       |
    |  6   |  -   |   -   |        6th      |       4th       |

    Printing visits a node BEFORE its children; freeing visits it AFTER
    them. The two orders differ only in where the work sits relative to the
    two recursive calls - the same fact that separates preorder from
    postorder traversal.

    Step count backing O(n):
      every node is visited exactly once by each function, and each visit
      does a constant amount of work. Every nullptr child costs one extra
      call that returns immediately, and there are n + 1 of them, so the
      total is still linear.
*/
