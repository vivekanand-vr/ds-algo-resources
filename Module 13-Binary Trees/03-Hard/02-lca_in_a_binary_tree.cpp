#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 236) Given a binary tree, find the lowest common ancestor
//    (LCA) of two given nodes p and q in the tree. The LCA is the lowest
//    node that has both p and q as descendants, where a node is allowed to
//    be a descendant of itself. Both p and q exist in the tree and are
//    different nodes.
//
// Example:
//            3
//          /   \  //
//         5     1
//        / \   / \  //
//       6   2 0   8
//          / \  //
//         7   4
// p = 5, q = 1  ->  3   (they are in different subtrees of 3)
// p = 5, q = 4  ->  5   (4 is below 5, and a node may be its own descendant)
// p = 6, q = 4  ->  5
//
// root = [1, 2], p = 1, q = 2  ->  1

/*
    Approach: One DFS - each call reports "where did I find p or q below me?"

    - Define lca(node) to return one of three things for the subtree at node:
        - nullptr   if neither p nor q is in the subtree,
        - p or q    if exactly one of them is found (the first one reached),
        - the LCA   if both are in the subtree.
      The recursion then only has to combine what the two children report.
    - Base cases:
        - a null node contains nothing: return nullptr;
        - a node that IS p or q returns itself immediately, without searching
          below it.
    - Combine the two children's answers at a node:
        - both non-null: p was found on one side and q on the other, so this
          node is the lowest point that sees both -> it is the LCA;
        - only one non-null: pass it up unchanged (it is either the single
          node found, or an LCA that was already found below);
        - both null: nothing found here, pass nullptr up.
    - Why stopping early at a match is correct: if p is found, then either q
      lies below p - and p is the LCA, which is exactly what is returned - or
      q lies elsewhere, and the ancestor that sees p from one side and q from
      the other will combine them. Searching below p would add nothing.
    - Nodes are compared by POINTER, not by value: values may repeat, but a
      pointer identifies one node.
    - The code relies on the stated guarantee that both p and q are in the
      tree. If one were missing, a lone found node would be returned as if it
      were the LCA.
    - Alternative (not applied here): record the root-to-p and root-to-q
      paths and return the last common node. Same O(n) time, but it needs two
      lists of O(h) nodes and two passes.

    Algorithm Steps
    ----------------
    1. If root is null, return nullptr.
    2. If root is p or q, return root.
    3. leftResult = lca(root->left, p, q); rightResult = lca(root->right, p, q).
    4. If both are non-null, return root.
    5. Otherwise return whichever is non-null (nullptr if neither).

    Time Complexity: O(n) - every node is visited at most once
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

TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
  if (!root) return nullptr;
  if (root == p || root == q) return root;  // found one: no need to look below it

  TreeNode* leftResult = lowestCommonAncestor(root->left, p, q);
  TreeNode* rightResult = lowestCommonAncestor(root->right, p, q);

  if (leftResult && rightResult) return root;  // p and q are on different sides of root

  return leftResult ? leftResult : rightResult;  // pass up the one found (or nullptr)
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]
  TreeNode* root = new TreeNode(3);
  TreeNode* n5 = new TreeNode(5);
  TreeNode* n1 = new TreeNode(1);
  TreeNode* n6 = new TreeNode(6);
  TreeNode* n2 = new TreeNode(2);
  TreeNode* n0 = new TreeNode(0);
  TreeNode* n8 = new TreeNode(8);
  TreeNode* n7 = new TreeNode(7);
  TreeNode* n4 = new TreeNode(4);
  root->left = n5;
  root->right = n1;
  n5->left = n6;
  n5->right = n2;
  n1->left = n0;
  n1->right = n8;
  n2->left = n7;
  n2->right = n4;

  cout << "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]" << endl;
  cout << "p = 5, q = 1  ->  LCA " << lowestCommonAncestor(root, n5, n1)->val << endl;  // 3
  cout << "p = 5, q = 4  ->  LCA " << lowestCommonAncestor(root, n5, n4)->val << endl;  // 5
  cout << "p = 6, q = 4  ->  LCA " << lowestCommonAncestor(root, n6, n4)->val << endl;  // 5
  freeTree(root);

  // root = [1, 2], p = 1, q = 2
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  cout << "\nroot = [1, 2]" << endl;
  cout << "p = 1, q = 2  ->  LCA " << lowestCommonAncestor(root, root, root->left)->val << endl;  // 1
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: p = 6, q = 4   (answer = 5)
    ==========================================================================

              3
            /   \
           5     1
          / \   / \
         6   2 0   8
            / \
           7   4

    Tracked state:
      lca(x) - the recursive call on node x (indent = recursion depth)
      -> r   - what it returns: nullptr, p or q, or the LCA

    --------------------------------------------------------------------------
    lca(3)                                  3 is neither 6 nor 4 -> recurse
      lca(5)                                5 is neither -> recurse
        lca(6)  -> 6 is p -> return 6       (does not look below 6)
        lca(2)                              2 is neither -> recurse
          lca(7)                            7 is neither -> recurse
            lca(null) -> nullptr
            lca(null) -> nullptr
            -> both nullptr -> return nullptr
          lca(4)  -> 4 is q -> return 4
          -> left nullptr, right 4 -> return 4
        left = 6, right = 4 -> both non-null -> return 5     <- the LCA
      lca(1)                                1 is neither -> recurse
        lca(0) -> nullptr                   (its children are null)
        lca(8) -> nullptr
        -> both nullptr -> return nullptr
      left = 5, right = nullptr -> return 5
    --------------------------------------------------------------------------
    RETURN 5

    ==========================================================================
    Summary table
    ==========================================================================

    | node | left result | right result | returns | why                       |
    |------|-------------|--------------|---------|---------------------------|
    |  6   |      -      |      -       |    6    | is p                      |
    |  7   |   nullptr   |   nullptr    | nullptr | nothing found below       |
    |  4   |      -      |      -       |    4    | is q                      |
    |  2   |   nullptr   |      4       |    4    | one result: pass it up    |
    |  5   |      6      |      4       |    5    | both found: 5 is the LCA  |
    |  0   |   nullptr   |   nullptr    | nullptr |                           |
    |  8   |   nullptr   |   nullptr    | nullptr |                           |
    |  1   |   nullptr   |   nullptr    | nullptr |                           |
    |  3   |      5      |   nullptr    |    5    | one result: pass it up    |

    Once node 5 returned itself as the LCA, the root only saw one non-null
    answer and forwarded it unchanged - the "pass the single result up" rule
    is what carries the LCA from node 5 to the top.

    The first main() case, p = 5, q = 1:
      lca(5) returns 5 immediately (it is p); lca(1) returns 1 immediately
      (it is q). At the root both results are non-null -> return 3.

    The second case, p = 5, q = 4: lca(5) returns 5 on the spot and never
    looks at 4 below it. The right side of the root finds nothing (nullptr),
    so the root forwards 5 - correct, because 5 is an ancestor of 4.

    Step count backing O(n):
      every node makes at most one call, and each call does constant work
      beyond its two recursive calls. In the worst case (p and q deep, or
      absent from some subtrees) every node is visited once.
*/
