#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 144) Given the root of a binary tree, return the preorder
//    traversal of its nodes' values: visit the node, then its left subtree,
//    then its right subtree.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 2, 3]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [1, 2, 4, 5, 3, 6]
//
// root = []  ->  []

/*
    Approach: Recursion - Root, Left, Right

    - Preorder is defined recursively: the traversal of a tree is its root
      value, followed by the traversal of its left subtree, followed by the
      traversal of its right subtree. Each subtree is itself a tree, so the
      same rule applies to it. The code is that sentence.
    - The root is recorded BEFORE the two recursive calls - that placement
      is the whole difference between preorder, inorder (record between the
      calls) and postorder (record after them).
    - Base case: a nullptr node is an empty tree and contributes nothing, so
      the function just returns. This also handles leaves (both children
      null) and an empty input tree with no extra code.
    - The result is built in one vector passed by reference, so every
      recursive call appends to the same vector instead of creating and
      merging a new one per call.
    - The call stack is the "to do" list: while the left subtree is being
      processed, the right subtree waits in a pending frame.
    - Alternative (not applied here): iterative with an explicit stack -
      pop a node, record it, push its RIGHT child, then its LEFT child (so
      the left one is popped first). Same O(n) time, no recursion limit.
    - Alternative (not applied here): Morris traversal threads the tree
      temporarily and needs only O(1) extra space.

    Algorithm Steps
    ----------------
    1. preorderTraversal(root): create an empty result and call
       collect(root, result).
    2. collect(node, result):
         a. If node is null, return.
         b. Append node->val.
         c. collect(node->left, result).
         d. collect(node->right, result).
    3. Return the result.

    Time Complexity: O(n) - every node is visited exactly once, and every
                     null child costs one extra constant-time call
    Space Complexity: O(h) - the recursion depth equals the height h of the
                      tree: O(log n) for a balanced tree, O(n) for a chain
                      (the O(n) output vector is not counted)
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

void collect(TreeNode* node, vector<int>& result) {
  if (!node) return;

  result.push_back(node->val);  // root BEFORE the subtrees: that is what makes it preorder
  collect(node->left, result);
  collect(node->right, result);
}

vector<int> preorderTraversal(TreeNode* root) {
  vector<int> result;
  collect(root, result);
  return result;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

void printVector(const vector<int>& values) {
  cout << "[";
  for (int i = 0; i < (int)values.size(); ++i) {
    cout << values[i] << (i + 1 < (int)values.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // root = [1, null, 2, 3]
  TreeNode* root = new TreeNode(1);
  root->right = new TreeNode(2);
  root->right->left = new TreeNode(3);
  cout << "root = [1, null, 2, 3]" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(root));  // [1, 2, 3]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(root));  // [1, 2, 4, 5, 3, 6]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [1, 2, 4, 5, 3, 6])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      collect(x) - the recursive call on node x (indent = recursion depth)
      result     - values recorded so far

    Initial state: result = []

    --------------------------------------------------------------------------
    collect(1)
      record 1                                   result = [1]
      collect(2)                                 <- left subtree of 1
        record 2                                 result = [1, 2]
        collect(4)
          record 4                               result = [1, 2, 4]
          collect(null) -> return                (4 has no left child)
          collect(null) -> return                (4 has no right child)
        collect(5)
          record 5                               result = [1, 2, 4, 5]
          collect(null) -> return
          collect(null) -> return
      collect(3)                                 <- right subtree of 1
        record 3                                 result = [1, 2, 4, 5, 3]
        collect(null) -> return                  (3 has no left child)
        collect(6)
          record 6                               result = [1, 2, 4, 5, 3, 6]
          collect(null) -> return
          collect(null) -> return
    --------------------------------------------------------------------------
    RETURN [1, 2, 4, 5, 3, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | call        | recorded | result after          | depth |
    |-------------|----------|-----------------------|-------|
    | collect(1)  |    1     | [1]                   |   0   |
    | collect(2)  |    2     | [1, 2]                |   1   |
    | collect(4)  |    4     | [1, 2, 4]             |   2   |
    | collect(5)  |    5     | [1, 2, 4, 5]          |   2   |
    | collect(3)  |    3     | [1, 2, 4, 5, 3]       |   1   |
    | collect(6)  |    6     | [1, 2, 4, 5, 3, 6]    |   2   |

    Each node is recorded the moment its call begins, before either child is
    explored - which is why a parent always appears before its children in
    the output, and the whole left subtree (2, 4, 5) comes before the right
    subtree (3, 6).

    The first main() case, root = [1, null, 2, 3], is a lopsided tree:
      collect(1) records 1; its left child is null, so it returns at once;
      collect(2) records 2, then collect(3) records 3  ->  [1, 2, 3].
      Here the recursion depth reaches 2 for just 3 nodes - on a chain of
      n nodes it reaches n, which is why the space bound is O(h), not
      O(log n).

    Step count backing O(n):
      every node is recorded exactly once, and each of its two child slots
      costs one call (to a real node or to null). That is n + (n + 1) calls
      in total, each doing constant work.
*/
