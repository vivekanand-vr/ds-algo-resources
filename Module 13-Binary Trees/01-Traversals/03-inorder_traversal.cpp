#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 94) Given the root of a binary tree, return the inorder
//    traversal of its nodes' values: visit the left subtree, then the node,
//    then the right subtree.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 3, 2]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [4, 2, 5, 1, 3, 6]
//
// root = []  ->  []

/*
    Approach: Recursion - Left, Root, Right

    - Inorder is defined recursively: the traversal of a tree is the
      traversal of its left subtree, followed by the root value, followed by
      the traversal of its right subtree. Each subtree is itself a tree, so
      the same rule applies to it. The code is that sentence.
    - The root is recorded BETWEEN the two recursive calls - that placement
      is the whole difference between inorder, preorder (record before the
      calls) and postorder (record after them).
    - Base case: a nullptr node is an empty tree and contributes nothing, so
      the function just returns. This also handles leaves (both children
      null) and an empty input tree with no extra code.
    - The result is built in one vector passed by reference, so every
      recursive call appends to the same vector instead of creating and
      merging a new one per call.
    - Why inorder matters: on a binary SEARCH tree, every value in the left
      subtree is smaller than the root and every value in the right subtree
      is larger, so inorder visits the values in sorted order.
    - Alternative (not applied here): iterative with an explicit stack -
      walk left as far as possible pushing nodes, pop one, record it, then
      move to its right child and repeat. Same O(n) time, no recursion limit.
    - Alternative (not applied here): Morris traversal threads the tree
      temporarily and needs only O(1) extra space.

    Algorithm Steps
    ----------------
    1. inorderTraversal(root): create an empty result and call
       collect(root, result).
    2. collect(node, result):
         a. If node is null, return.
         b. collect(node->left, result).
         c. Append node->val.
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

  collect(node->left, result);
  result.push_back(node->val);  // root BETWEEN the subtrees: that is what makes it inorder
  collect(node->right, result);
}

vector<int> inorderTraversal(TreeNode* root) {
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
  cout << "inorder: ";
  printVector(inorderTraversal(root));  // [1, 3, 2]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "inorder: ";
  printVector(inorderTraversal(root));  // [4, 2, 5, 1, 3, 6]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "inorder: ";
  printVector(inorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [4, 2, 5, 1, 3, 6])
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
      collect(2)                                 <- left subtree of 1
        collect(4)
          collect(null) -> return                (4 has no left child)
          record 4                               result = [4]
          collect(null) -> return                (4 has no right child)
        record 2                                 result = [4, 2]
        collect(5)
          collect(null) -> return
          record 5                               result = [4, 2, 5]
          collect(null) -> return
      record 1                                   result = [4, 2, 5, 1]
      collect(3)                                 <- right subtree of 1
        collect(null) -> return                  (3 has no left child)
        record 3                                 result = [4, 2, 5, 1, 3]
        collect(6)
          collect(null) -> return
          record 6                               result = [4, 2, 5, 1, 3, 6]
          collect(null) -> return
    --------------------------------------------------------------------------
    RETURN [4, 2, 5, 1, 3, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | call        | recorded | result after          | depth |
    |-------------|----------|-----------------------|-------|
    | collect(4)  |    4     | [4]                   |   2   |
    | collect(2)  |    2     | [4, 2]                |   1   |
    | collect(5)  |    5     | [4, 2, 5]             |   2   |
    | collect(1)  |    1     | [4, 2, 5, 1]          |   0   |
    | collect(3)  |    3     | [4, 2, 5, 1, 3]       |   1   |
    | collect(6)  |    6     | [4, 2, 5, 1, 3, 6]    |   2   |

    A node is recorded only after its whole left subtree is finished and
    before its right subtree starts - so 1 appears after 4, 2, 5 (its left
    subtree) and before 3, 6 (its right subtree). Reading the tree left to
    right, as if every node were flattened onto a line below it, gives the
    output.

    The first main() case, root = [1, null, 2, 3], is a lopsided tree:
      collect(1): left is null, so record 1 right away       -> [1]
      collect(2): its left child 3 comes first:
        collect(3) records 3, then 2 is recorded             -> [1, 3, 2]
      Node 2 is recorded AFTER its left child 3 even though 3 sits "below"
      it - that is the difference from preorder, which gives [1, 2, 3].

    Step count backing O(n):
      every node is recorded exactly once, and each of its two child slots
      costs one call (to a real node or to null). That is n + (n + 1) calls
      in total, each doing constant work.
*/
