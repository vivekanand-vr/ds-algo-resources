#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 101) Given the root of a binary tree, check whether it is a
//    mirror of itself - that is, symmetric around its centre.
//
// Example:
//            1
//           / \  //
//          2   2
//         / \ / \  //
//        3  4 4  3
// root = [1, 2, 2, 3, 4, 4, 3]  ->  true
//
//            1
//           / \  //
//          2   2
//           \   \  //
//            3   3
// root = [1, 2, 2, null, 3, null, 3]  ->  false
//   (both 3s are right children - a mirror would put one on each side)
//
// root = []  ->  true

/*
    Approach: Recursively compare the left subtree with the MIRROR of the right

    - A tree is symmetric when its left subtree is the mirror image of its
      right subtree. So the question becomes: are two trees mirrors of each
      other? That is the "same tree" check with one twist - the left side of
      one is compared with the RIGHT side of the other.
    - Two trees a and b are mirrors when:
        - their roots hold the same value, AND
        - a's LEFT subtree mirrors b's RIGHT subtree, AND
        - a's RIGHT subtree mirrors b's LEFT subtree.
      The outer pair (a.left, b.right) and the inner pair (a.right, b.left)
      are the two checks. Comparing (a.left, b.left) would test for
      identical trees, not mirrored ones.
    - Cases for a pair of positions, in this order:
        1. both null  -> both ran out together: mirrored (true)
        2. only one null -> one side has a node where the other has none
           (false)
        3. values differ -> not mirrored (false)
        4. otherwise recurse on the two mirrored pairs
      Check the null cases before touching ->val, or a null dereference
      crashes.
    - Short-circuiting with && stops at the first mismatch instead of
      evaluating both recursive calls first and combining them afterwards.
    - The root itself is its own mirror, so the first call starts at its two
      children. An empty tree is trivially symmetric.
    - Alternative (not applied here): iterative BFS with a queue of node
      pairs - push (root->left, root->right), pop a pair, compare, and push
      the outer and inner child pairs. Same O(n) time, no recursion limit.

    Algorithm Steps
    ----------------
    1. If root is null, return true.
    2. Return isMirror(root->left, root->right).
    3. isMirror(a, b):
         a. If a and b are both null, return true.
         b. If exactly one is null, return false.
         c. If a->val != b->val, return false.
         d. Return isMirror(a->left, b->right) && isMirror(a->right, b->left).

    Time Complexity: O(n) - every node is visited at most once, and the walk
                     stops early at the first mismatch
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

bool isMirror(TreeNode* a, TreeNode* b) {
  if (!a && !b) return true;   // both ran out together
  if (!a || !b) return false;  // one side has a node the other lacks

  // outer pair (a.left, b.right) and inner pair (a.right, b.left)
  return a->val == b->val && isMirror(a->left, b->right) && isMirror(a->right, b->left);
}

bool isSymmetric(TreeNode* root) {
  if (!root) return true;
  return isMirror(root->left, root->right);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 2, 2, 3, 4, 4, 3]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(2);
  root->left->left = new TreeNode(3);
  root->left->right = new TreeNode(4);
  root->right->left = new TreeNode(4);
  root->right->right = new TreeNode(3);
  cout << "root = [1, 2, 2, 3, 4, 4, 3]" << endl;
  cout << "symmetric: " << (isSymmetric(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  // root = [1, 2, 2, null, 3, null, 3]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(2);
  root->left->right = new TreeNode(3);
  root->right->right = new TreeNode(3);
  cout << "\nroot = [1, 2, 2, null, 3, null, 3]" << endl;
  cout << "symmetric: " << (isSymmetric(root) ? "true" : "false") << endl;  // false
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "symmetric: " << (isSymmetric(nullptr) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 2, null, 3, null, 3]   (n = 5, answer = false)
    ==========================================================================

              1
             / \
            2   2
             \   \
              3   3

    Tracked state:
      isMirror(a, b) - the recursive call on the pair (a, b)
                       (indent = recursion depth)
      -> r           - the result it returns

    --------------------------------------------------------------------------
    isSymmetric(1)  ->  isMirror(2, 2)     <- left child vs right child of 1
      both non-null; 2 == 2 ok
      isMirror(2.left, 2.right)            <- outer pair: (null, 3)
        a is null, b is non-null -> exactly one is null
        -> false
      false && ... -> the inner pair is NOT evaluated (short-circuit)
      -> false
    --------------------------------------------------------------------------
    RETURN false

    ==========================================================================
    Summary table
    ==========================================================================

    | call                  | a    | b    | check that decides   | returns |
    |-----------------------|------|------|----------------------|---------|
    | isMirror(2, 2)        | 2    | 2    | values equal -> go on| false   |
    | isMirror(null, 3)     | null | 3    | exactly one is null  | false   |

    The left 2 has its child on the RIGHT, and so does the right 2. A
    mirror needs the children on opposite sides, so the outer pair
    (left's left, right's right) = (null, 3) already fails.

    The first main() case, root = [1, 2, 2, 3, 4, 4, 3]:
      isMirror(2, 2): equal
        outer (3, 3): equal, children (null, null) both ways -> true
        inner (4, 4): equal, children (null, null) both ways -> true
      -> true. Note the pairing: the left 2's LEFT child 3 meets the right
      2's RIGHT child 3, and the left 2's RIGHT child 4 meets the right 2's
      LEFT child 4.

    Step count backing O(n):
      each call compares one pair of positions and either decides the
      answer or recurses on two pairs; every node of the tree is part of
      exactly one pair, so there are at most n calls plus the cheap null
      cases.
*/
