#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 235) Given a binary search tree (BST), find the lowest common
//    ancestor (LCA) of two given nodes p and q in the tree. The LCA is the
//    lowest node that has both p and q as descendants, where a node is
//    allowed to be a descendant of itself. All node values are unique, and
//    both p and q exist in the tree.
//
// Example:
//            6
//          /   \  //
//         2     8
//        / \   / \  //
//       0   4 7   9
//          / \  //
//         3   5
// root = [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]
// p = 2, q = 8  ->  6   (they are in different subtrees of 6)
// p = 2, q = 4  ->  2   (4 is below 2, and a node may be its own descendant)
// p = 3, q = 5  ->  4

/*
    Approach: Walk down from the root - the first node that splits p and q is the LCA

    - In a general binary tree the LCA needs a search of the whole tree. A BST
      gives much more: at any node, every smaller value is in the left subtree
      and every larger value is in the right subtree. Comparing p and q with
      the current node therefore says exactly where they are, with no search.
    - At a node, there are three cases:
        - p and q are BOTH smaller than the node -> both are in the left
          subtree, so the LCA is in there too: go left;
        - p and q are BOTH larger than the node -> go right;
        - otherwise they are on different sides, or one of them IS this node
          -> this node is the lowest one that has both below it (or equal to
          it): it is the LCA.
    - The third case needs no separate check for "one of them is the node":
      if p equals the node's value, p is neither smaller nor larger than it,
      so neither of the first two cases applies and the node is returned. This
      is how "a node is its own descendant" is handled.
    - Since the tree only ever goes one way, no recursion is needed: a plain
      loop with a single pointer, and no extra memory.
    - The comparison uses the node VALUES, which is safe because a BST has
      unique values.
    - Alternative (not applied here): the generic binary-tree LCA (recurse
      into both subtrees, combine the two answers) also works on a BST, but it
      ignores the ordering and costs O(n) instead of O(h).

    Algorithm Steps
    ----------------
    1. curr = root.
    2. While curr is not null:
         a. If p->val < curr->val and q->val < curr->val, curr = curr->left.
         b. Else if p->val > curr->val and q->val > curr->val, curr = curr->right.
         c. Else return curr.
    3. Return nullptr (only reached for an empty tree).

    Time Complexity: O(h) - one step per level, where h is the height of the
                     tree: O(log n) for a balanced tree, O(n) for a chain
    Space Complexity: O(1) - a single pointer, no recursion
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
  TreeNode* curr = root;

  while (curr) {
    if (p->val < curr->val && q->val < curr->val) {
      curr = curr->left;  // both are smaller: the LCA is in the left subtree
    } else if (p->val > curr->val && q->val > curr->val) {
      curr = curr->right;  // both are larger: the LCA is in the right subtree
    } else {
      return curr;  // they split here, or one of them is this node
    }
  }

  return nullptr;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]
  TreeNode* root = new TreeNode(6);
  TreeNode* n2 = new TreeNode(2);
  TreeNode* n8 = new TreeNode(8);
  TreeNode* n0 = new TreeNode(0);
  TreeNode* n4 = new TreeNode(4);
  TreeNode* n7 = new TreeNode(7);
  TreeNode* n9 = new TreeNode(9);
  TreeNode* n3 = new TreeNode(3);
  TreeNode* n5 = new TreeNode(5);
  root->left = n2;
  root->right = n8;
  n2->left = n0;
  n2->right = n4;
  n8->left = n7;
  n8->right = n9;
  n4->left = n3;
  n4->right = n5;

  cout << "root = [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]" << endl;
  cout << "p = 2, q = 8  ->  LCA " << lowestCommonAncestor(root, n2, n8)->val << endl;  // 6
  cout << "p = 2, q = 4  ->  LCA " << lowestCommonAncestor(root, n2, n4)->val << endl;  // 2
  cout << "p = 3, q = 5  ->  LCA " << lowestCommonAncestor(root, n3, n5)->val << endl;  // 4
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: p = 3, q = 5   (answer = 4)
    ==========================================================================

              6
            /   \
           2     8
          / \   / \
         0   4 7   9
            / \
           3   5

    Tracked state:
      curr - the node the loop is on

    --------------------------------------------------------------------------
    curr = 6     p = 3 < 6 and q = 5 < 6   -> both smaller -> go left
    curr = 2     p = 3 > 2 and q = 5 > 2   -> both larger  -> go right
    curr = 4     p = 3 < 4 but q = 5 > 4   -> they split   -> return 4
    --------------------------------------------------------------------------
    RETURN 4

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | p vs curr | q vs curr | decision          |
    |------|-----------|-----------|-------------------|
    |  6   |    <      |    <      | go left           |
    |  2   |    >      |    >      | go right          |
    |  4   |    <      |    >      | split -> return 4 |

    Only three of the nine nodes were looked at, and the other six were never
    touched; the generic binary-tree solution would have searched them all.

    The second main() case, p = 2, q = 4:
      curr = 6: both smaller -> go left
      curr = 2: p = 2 is neither smaller nor larger than 2 (it IS this node),
                so neither "both" test holds -> return 2.
      The node is its own descendant's ancestor, as the problem allows.

    The first case, p = 2, q = 8: at curr = 6, 2 < 6 but 8 > 6 -> they split
    at the root -> return 6.

    Step count backing O(h):
      each loop iteration moves one level down the tree, and the loop ends
      at the latest when p and q split or at a leaf.
*/
