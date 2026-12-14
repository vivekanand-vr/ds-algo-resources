#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 257) Given the root of a binary tree, return all root-to-leaf
//    paths in any order. A leaf is a node with no children. Write each path
//    as its node values joined by "->".
//
// Example:
//          1
//         / \  //
//        2   3
//         \  //
//          5
// root = [1, 2, 3, null, 5]  ->  ["1->2->5", "1->3"]
//
// root = [1]   ->  ["1"]
// root = []    ->  []

/*
    Approach: DFS passing the path-so-far down as a string

    - A root-to-leaf path is built by walking down from the root, so a
      depth-first traversal that carries "the path so far" visits every
      root-to-leaf path exactly once. When a node has no children, the path
      so far is complete: record it.
    - Each call receives its OWN copy of the path (the string is passed by
      value). A child call extends its copy with "->" and its value, and the
      parent's copy is untouched, so the sibling subtree starts from the
      right prefix without anything having to be undone.
    - Only a leaf records a path. A node with one child is NOT a leaf - the
      path continues through its single child - so the leaf test needs both
      children to be null.
    - Children are only visited if they exist, so the function never
      dereferences a null node. The root is checked once in the wrapper, so
      an empty tree returns an empty list.
    - Alternative (not applied here): keep one shared string passed by
      reference, append before the recursive calls and cut it back to its
      old length afterwards (backtracking). It avoids the copies, but needs
      that extra undo step for little gain on interview-sized trees.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Start with the path = the root's value, and call collect(root, path).
    3. collect(node, path):
         a. If node has no left and no right child, record path.
         b. If node has a left child, call collect(left, path + "->" + left value).
         c. If node has a right child, call collect(right, path + "->" + right value).
    4. Return the result.

    Time Complexity: O(n * h) - every node makes one call, and building each
                     child's string copies a path of up to h nodes (h is the
                     height of the tree)
    Space Complexity: O(h^2) - the recursion is h calls deep, and each call
                      holds its own string of up to h nodes (the output is
                      not counted)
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

void collect(TreeNode* node, string path, vector<string>& result) {
  if (!node->left && !node->right) {
    result.push_back(path);  // a leaf: the path is complete
  }

  if (node->left) collect(node->left, path + "->" + to_string(node->left->val), result);
  if (node->right) collect(node->right, path + "->" + to_string(node->right->val), result);
}

vector<string> binaryTreePaths(TreeNode* root) {
  vector<string> result;
  if (!root) return result;

  collect(root, to_string(root->val), result);
  return result;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

void printPaths(const vector<string>& paths) {
  cout << "[";
  for (int i = 0; i < (int)paths.size(); ++i) {
    cout << "\"" << paths[i] << "\"" << (i + 1 < (int)paths.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // root = [1, 2, 3, null, 5]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->right = new TreeNode(5);
  cout << "root = [1, 2, 3, null, 5]" << endl;
  cout << "paths: ";
  printPaths(binaryTreePaths(root));  // ["1->2->5", "1->3"]
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "paths: ";
  printPaths(binaryTreePaths(root));  // ["1"]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "paths: ";
  printPaths(binaryTreePaths(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, null, 5]   (n = 4, answer = ["1->2->5", "1->3"])
    ==========================================================================

             1
            / \
           2   3
            \
             5

    Tracked state:
      collect(x, path) - the recursive call on node x with its own copy of
                         the path (indent = recursion depth)
      result           - paths recorded so far

    Initial state: result = []

    --------------------------------------------------------------------------
    collect(1, "1")
      1 has children -> not a leaf
      left child 2   -> collect(2, "1" + "->2" = "1->2")
        collect(2, "1->2")
          2 has a right child -> not a leaf
          no left child
          right child 5 -> collect(5, "1->2" + "->5" = "1->2->5")
            collect(5, "1->2->5")
              5 has no children -> leaf -> record      result = ["1->2->5"]
      right child 3  -> collect(3, "1" + "->3" = "1->3")
        collect(3, "1->3")
          3 has no children -> leaf -> record          result = ["1->2->5", "1->3"]
    --------------------------------------------------------------------------
    RETURN ["1->2->5", "1->3"]

    ==========================================================================
    Summary table
    ==========================================================================

    | call             | leaf? | action                         | result after          |
    |------------------|-------|--------------------------------|-----------------------|
    | collect(1, "1")  |  no   | go left, then right            | []                    |
    | collect(2, "1->2")|  no  | go right only                  | []                    |
    | collect(5, "1->2->5")| yes | record "1->2->5"             | ["1->2->5"]           |
    | collect(3, "1->3")|  yes | record "1->3"                  | ["1->2->5", "1->3"]   |

    The root made two child calls from the same path "1": one got "1->2",
    the other "1->3". Because each call holds its own copy, the second call
    was not affected by the first - nothing needed to be undone.

    Why node 2 is not recorded although it is missing its left child: it
    still has a right child, so the path continues. Only a node with BOTH
    children null ends a path.

    Step count backing the bound:
      each of the n nodes makes one call, and building the path string for
      that call copies up to h earlier nodes' worth of characters.
*/
