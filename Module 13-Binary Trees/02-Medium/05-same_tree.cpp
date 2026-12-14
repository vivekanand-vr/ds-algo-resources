#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 100) Given the roots of two binary trees p and q, check if
//    they are the same. Two binary trees are the same if they are
//    structurally identical and the nodes have the same values.
//
// Example:
// p = [1, 2, 3]     q = [1, 2, 3]       ->  true
// p = [1, 2]        q = [1, null, 2]    ->  false   (2 is a left child in p, a right child in q)
// p = [1, 2, 1]     q = [1, 1, 2]       ->  false   (same shape, different values)
// p = []            q = []              ->  true

/*
    Approach: Walk both trees in lockstep with recursion

    - Two trees are the same exactly when their roots match AND their left
      subtrees are the same AND their right subtrees are the same. Each
      subtree comparison is the same question on smaller trees, so the
      recursion is that sentence.
    - Compare the two nodes at the current position, in this order:
        1. both null  -> the trees ran out together: the same (true)
        2. only one null -> one tree has a node where the other has none:
           different shape (false)
        3. values differ -> different (false)
        4. otherwise recurse on (left, left) and (right, right)
      Check 1 before check 2, and both before touching ->val: dereferencing
      a null node would crash.
    - Short-circuiting stops at the first difference: `&&` does not evaluate
      the right-hand side once the left is false, so a mismatch near the top
      avoids walking the rest of both trees. Comparing the values first also
      means a root mismatch costs O(1).
    - Order does not matter for correctness - the traversal only has to be
      the same for both trees, and recursing left-then-right on both is.
    - Alternative (not applied here): compare level order or preorder
      serialisations including null markers - correct, but it builds two
      extra lists for no gain.

    Algorithm Steps
    ----------------
    1. If p and q are both null, return true.
    2. If exactly one of them is null, return false.
    3. If p->val != q->val, return false.
    4. Return isSameTree(p->left, q->left) && isSameTree(p->right, q->right).

    Time Complexity: O(min(n, m)) - the walk stops at the first difference,
                     and otherwise visits every node of the (equal-sized)
                     trees once; O(n) in the worst case
    Space Complexity: O(h) - the recursion depth equals the smaller of the
                      two heights: O(log n) for balanced trees, O(n) for a
                      chain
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

bool isSameTree(TreeNode* p, TreeNode* q) {
  if (!p && !q) return true;   // both ran out together
  if (!p || !q) return false;  // shapes differ: one tree has a node, the other does not

  return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // p = [1, 2, 3], q = [1, 2, 3]
  TreeNode* p = new TreeNode(1);
  p->left = new TreeNode(2);
  p->right = new TreeNode(3);
  TreeNode* q = new TreeNode(1);
  q->left = new TreeNode(2);
  q->right = new TreeNode(3);
  cout << "p = [1, 2, 3], q = [1, 2, 3]" << endl;
  cout << "same: " << (isSameTree(p, q) ? "true" : "false") << endl;  // true
  freeTree(p);
  freeTree(q);

  // p = [1, 2], q = [1, null, 2]
  p = new TreeNode(1);
  p->left = new TreeNode(2);
  q = new TreeNode(1);
  q->right = new TreeNode(2);
  cout << "\np = [1, 2], q = [1, null, 2]" << endl;
  cout << "same: " << (isSameTree(p, q) ? "true" : "false") << endl;  // false
  freeTree(p);
  freeTree(q);

  // p = [1, 2, 1], q = [1, 1, 2]
  p = new TreeNode(1);
  p->left = new TreeNode(2);
  p->right = new TreeNode(1);
  q = new TreeNode(1);
  q->left = new TreeNode(1);
  q->right = new TreeNode(2);
  cout << "\np = [1, 2, 1], q = [1, 1, 2]" << endl;
  cout << "same: " << (isSameTree(p, q) ? "true" : "false") << endl;  // false
  freeTree(p);
  freeTree(q);

  // p = [], q = []
  cout << "\np = [], q = []" << endl;
  cout << "same: " << (isSameTree(nullptr, nullptr) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN: p = [1, 2], q = [1, null, 2]   (answer = false)
    ==========================================================================

        p:   1            q:   1
            /                   \
           2                     2

    Tracked state:
      isSameTree(a, b) - the recursive call on the pair (a, b)
                         (indent = recursion depth)
      -> r             - the result it returns

    --------------------------------------------------------------------------
    isSameTree(1, 1)
      both non-null; 1 == 1 ok
      isSameTree(2, null)               <- left child of p vs left child of q
        p is non-null, q is null -> shapes differ
        -> false
      false && ... -> the right-hand side is NOT evaluated (short-circuit)
      -> false
    --------------------------------------------------------------------------
    RETURN false

    ==========================================================================
    Summary table
    ==========================================================================

    | call                | p      | q      | check that decides  | returns |
    |---------------------|--------|--------|---------------------|---------|
    | isSameTree(1, 1)    | 1      | 1      | values equal -> go on| false   |
    | isSameTree(2, null) | 2      | null   | exactly one is null | false   |

    The right subtrees (null in p, 2 in q) were never compared: the left
    mismatch already settled the answer.

    The first main() case, p = q = [1, 2, 3]:
      (1, 1) equal -> (2, 2) equal, both children (null, null) -> true ;
      (3, 3) equal, both children (null, null) -> true  ->  true.

    The third case, p = [1, 2, 1] vs q = [1, 1, 2]: the shapes match, but
    the pair (2, 1) at the left child fails the value check -> false.

    Step count backing the bound:
      each call compares one pair of positions and either decides the
      answer or recurses; at most one call is made per node of the smaller
      tree (plus calls on null children), so the work is linear and stops
      early at the first mismatch.
*/
