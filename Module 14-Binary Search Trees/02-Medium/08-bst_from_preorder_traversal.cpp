#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1008) Given an array of integers preorder, which represents
//    the preorder traversal of a binary search tree (BST), construct the
//    tree and return its root. All the values in preorder are distinct, and
//    it is guaranteed that a BST with this preorder always exists.
//
// Example:
//          8
//        /   \  //
//       5     10
//      / \     \  //
//     1   7     12
// preorder = [8, 5, 1, 7, 10, 12]  ->  [8, 5, 10, 1, 7, null, 12]
//
// preorder = [1, 3]  ->  [1, null, 3]
// preorder = [5]     ->  [5]

/*
    Approach: Build recursively, using an upper bound to know where the left subtree ends

    - Preorder is Root, then the whole LEFT subtree, then the whole RIGHT
      subtree. In a BST, every value in the left subtree is smaller than the
      root and every value in the right subtree is larger. So after the root
      comes a run of values smaller than it (the left subtree), and the first
      value that is not smaller starts the right subtree.
    - That gives a recursive builder that reads the array once, left to right,
      with a shared position `index`. A call builds "the subtree that uses the
      next values which are smaller than `bound`":
        - if the array is used up, or the next value is NOT smaller than
          bound, this subtree is empty: return null;
        - otherwise the next value is the root; consume it (index++), then
          build its LEFT subtree with bound = root's value (the left side must
          stay below the root), then its RIGHT subtree with the same bound
          this call was given (the right side must stay below whatever the
          root itself had to stay below).
    - The bound for the whole tree is "infinity". The left call is made
      first because preorder lists the left subtree first; by the time the
      right call runs, `index` has already moved past every left value.
    - Every value is consumed exactly once and becomes exactly one node, so
      the work is linear. Inserting the values one by one into an initially
      empty BST (the simple alternative) also gives the right tree, but each
      insertion walks down from the root: O(n * h), which is O(n^2) for a
      sorted preorder.
    - `index` is shared between all the calls by reference; passing it by
      value would restart each call at the wrong position.
    - Alternative (not applied here): repeated insertion with the standard BST
      insert. Shorter to remember, but O(n * h).

    Algorithm Steps
    ----------------
    1. index = 0.
    2. build(bound):
         a. If index == n, or preorder[index] >= bound, return null.
         b. node = new node holding preorder[index]; index = index + 1.
         c. node->left = build(node->val); node->right = build(bound).
         d. Return node.
    3. Return build(infinity).

    Time Complexity: O(n) - every value becomes one node, and every call
                     either creates a node or returns null; there are at most
                     2n + 1 calls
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

TreeNode* build(const vector<int>& preorder, int& index, long long bound) {
  if (index == (int)preorder.size() || preorder[index] >= bound) return nullptr;

  TreeNode* node = new TreeNode(preorder[index]);
  index++;  // this value is used up

  node->left = build(preorder, index, node->val);  // left side must stay below this node
  node->right = build(preorder, index, bound);     // right side only has to stay below the bound we were given
  return node;
}

TreeNode* bstFromPreorder(vector<int>& preorder) {
  int index = 0;
  return build(preorder, index, LLONG_MAX);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

// LeetCode-style level order with nulls, trailing nulls trimmed
void printTree(TreeNode* root) {
  vector<string> items;
  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    if (node) {
      items.push_back(to_string(node->val));
      q.push(node->left);
      q.push(node->right);
    } else {
      items.push_back("null");
    }
  }

  while (!items.empty() && items.back() == "null") items.pop_back();

  cout << "[";
  for (int i = 0; i < (int)items.size(); ++i) {
    cout << items[i] << (i + 1 < (int)items.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  vector<int> preorder = {8, 5, 1, 7, 10, 12};
  cout << "preorder = [8, 5, 1, 7, 10, 12]" << endl;
  TreeNode* root = bstFromPreorder(preorder);
  cout << "tree: ";
  printTree(root);  // [8, 5, 10, 1, 7, null, 12]
  freeTree(root);

  preorder = {1, 3};
  cout << "\npreorder = [1, 3]" << endl;
  root = bstFromPreorder(preorder);
  cout << "tree: ";
  printTree(root);  // [1, null, 3]
  freeTree(root);

  preorder = {5};
  cout << "\npreorder = [5]" << endl;
  root = bstFromPreorder(preorder);
  cout << "tree: ";
  printTree(root);  // [5]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: preorder = [8, 5, 1, 7, 10, 12]   (answer = [8, 5, 10, 1, 7, null, 12])
    ==========================================================================

      index:   0  1  2  3  4   5
      value:   8  5  1  7  10  12

    Tracked state:
      build(bound) - the recursive call (indent = recursion depth); it builds
                     the subtree from the next values that are < bound
      index        - the next unused position in preorder

    --------------------------------------------------------------------------
    build(inf)         preorder[0] = 8 < inf  -> node 8, index = 1
      left  = build(8)
        preorder[1] = 5 < 8   -> node 5, index = 2
        left  = build(5)
          preorder[2] = 1 < 5 -> node 1, index = 3
          left  = build(1)    preorder[3] = 7 >= 1 -> null
          right = build(5)    preorder[3] = 7 >= 5 -> null
          -> node 1
        right = build(8)
          preorder[3] = 7 < 8 -> node 7, index = 4
          left  = build(7)    preorder[4] = 10 >= 7 -> null
          right = build(8)    preorder[4] = 10 >= 8 -> null
          -> node 7
        -> node 5 (left 1, right 7)
      right = build(inf)
        preorder[4] = 10 < inf -> node 10, index = 5
        left  = build(10)     preorder[5] = 12 >= 10 -> null
        right = build(inf)
          preorder[5] = 12 < inf -> node 12, index = 6
          left  = build(12)   index == n -> null
          right = build(inf)  index == n -> null
          -> node 12
        -> node 10 (right 12)
      -> node 8 (left 5, right 10)
    --------------------------------------------------------------------------
    RETURN node 8

    ==========================================================================
    Summary table
    ==========================================================================

    | value | node created in    | bound given | index after | becomes          |
    |-------|--------------------|-------------|-------------|------------------|
    |   8   | build(inf)         | inf         |      1      | root             |
    |   5   | build(8)           | 8           |      2      | left of 8        |
    |   1   | build(5)           | 5           |      3      | left of 5        |
    |   7   | build(8)           | 8           |      4      | right of 5       |
    |  10   | build(inf)         | inf         |      5      | right of 8       |
    |  12   | build(inf)         | inf         |      6      | right of 10      |

    Why 7 is the RIGHT child of 5 and not the child of 1: after node 1 is
    built, its right call gets bound 5 (the bound 1 itself received), and 7
    is not below 5 - so that subtree is empty and control returns to node 5,
    whose right call has bound 8 and accepts 7.

    The second main() case, preorder = [1, 3]: build(inf) makes node 1;
    build(1) sees 3 >= 1 -> null (no left child); build(inf) makes node 3 as
    the right child -> [1, null, 3].

    Step count backing O(n):
      each of the n values is consumed by exactly one call that creates its
      node, and each node makes two child calls, so there are at most
      n + (n + 1) calls - each doing constant work.
*/
