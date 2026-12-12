#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 145) Given the root of a binary tree, return the postorder
//    traversal of its nodes' values: visit the left subtree, then the right
//    subtree, then the node.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [3, 2, 1]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [4, 5, 2, 6, 3, 1]
//
// root = []  ->  []

/*
    Approach: Recursion - Left, Right, Root

    - Postorder is defined recursively: the traversal of a tree is the
      traversal of its left subtree, followed by the traversal of its right
      subtree, followed by the root value. Each subtree is itself a tree, so
      the same rule applies to it. The code is that sentence.
    - The root is recorded AFTER the two recursive calls - that placement is
      the whole difference between postorder, preorder (record before the
      calls) and inorder (record between them).
    - Base case: a nullptr node is an empty tree and contributes nothing, so
      the function just returns. This also handles leaves (both children
      null) and an empty input tree with no extra code.
    - The result is built in one vector passed by reference, so every
      recursive call appends to the same vector instead of creating and
      merging a new one per call.
    - Why postorder matters: a node is handled only after everything below
      it is done, and the root always comes last. That is the order needed
      to delete a tree (children before parent - the freeTree helper in
      this folder is a postorder traversal) and to compute anything that
      depends on both subtrees, like a node's height or subtree size.
    - Alternative (not applied here): iterative with an explicit stack -
      run a preorder that visits Root, RIGHT, Left, then reverse the result
      to get Left, Right, Root. Same O(n) time, no recursion limit.
    - Alternative (not applied here): Morris traversal threads the tree
      temporarily and needs only O(1) extra space.

    Algorithm Steps
    ----------------
    1. postorderTraversal(root): create an empty result and call
       collect(root, result).
    2. collect(node, result):
         a. If node is null, return.
         b. collect(node->left, result).
         c. collect(node->right, result).
         d. Append node->val.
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
  collect(node->right, result);
  result.push_back(node->val);  // root AFTER the subtrees: that is what makes it postorder
}

vector<int> postorderTraversal(TreeNode* root) {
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
  cout << "postorder: ";
  printVector(postorderTraversal(root));  // [3, 2, 1]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "postorder: ";
  printVector(postorderTraversal(root));  // [4, 5, 2, 6, 3, 1]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "postorder: ";
  printVector(postorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [4, 5, 2, 6, 3, 1])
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
          collect(null) -> return                (4 has no right child)
          record 4                               result = [4]
        collect(5)
          collect(null) -> return
          collect(null) -> return
          record 5                               result = [4, 5]
        record 2                                 result = [4, 5, 2]
      collect(3)                                 <- right subtree of 1
        collect(null) -> return                  (3 has no left child)
        collect(6)
          collect(null) -> return
          collect(null) -> return
          record 6                               result = [4, 5, 2, 6]
        record 3                                 result = [4, 5, 2, 6, 3]
      record 1                                   result = [4, 5, 2, 6, 3, 1]
    --------------------------------------------------------------------------
    RETURN [4, 5, 2, 6, 3, 1]

    ==========================================================================
    Summary table
    ==========================================================================

    | call        | recorded | result after          | depth |
    |-------------|----------|-----------------------|-------|
    | collect(4)  |    4     | [4]                   |   2   |
    | collect(5)  |    5     | [4, 5]                |   2   |
    | collect(2)  |    2     | [4, 5, 2]             |   1   |
    | collect(6)  |    6     | [4, 5, 2, 6]          |   2   |
    | collect(3)  |    3     | [4, 5, 2, 6, 3]       |   1   |
    | collect(1)  |    1     | [4, 5, 2, 6, 3, 1]    |   0   |

    A node is recorded only when its call is about to return, after both of
    its subtrees are completely done - so a parent always appears AFTER its
    children, and the root is always the last element. Here 2 comes after 4
    and 5, 3 comes after 6, and 1 comes after everything.

    The first main() case, root = [1, null, 2, 3], is a lopsided tree:
      collect(1): left is null; go right
        collect(2): go left
          collect(3): no children, record 3                  -> [3]
        record 2                                             -> [3, 2]
      record 1                                               -> [3, 2, 1]
      The output is the chain read bottom-up: the deepest node first.

    Step count backing O(n):
      every node is recorded exactly once, and each of its two child slots
      costs one call (to a real node or to null). That is n + (n + 1) calls
      in total, each doing constant work.
*/
