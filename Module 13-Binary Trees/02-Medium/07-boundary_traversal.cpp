#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary tree, perform the boundary traversal of the
//    tree. The boundary traversal visits the boundary nodes of the binary
//    tree in the anticlockwise direction, starting from the root.
//
//    The boundary of a binary tree is the concatenation of the root, the
//    left boundary, the leaves ordered from left to right, and the reverse
//    order of the right boundary.
//
//    The left boundary is the set of nodes defined by the following:
//      - The root node's left child is in the left boundary. If the root
//        does not have a left child, then the left boundary is empty.
//      - If a node is in the left boundary and has a left child, then the
//        left child is in the left boundary.
//      - If a node is in the left boundary, has no left child, but has a
//        right child, then the right child is in the left boundary.
//      - The leftmost leaf is not in the left boundary.
//    The right boundary is similar to the left boundary, except it is the
//    right side of the root's right subtree. Again, the leaf is not part of
//    the right boundary, and the right boundary is empty if the root does
//    not have a right child.
//
// Example:
//            1
//           / \  //
//          2   3
//         / \   \  //
//        4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [1, 2, 4, 5, 6, 3]
//   root 1 | left boundary 2 | leaves 4, 5, 6 | right boundary reversed: 3
//
// root = [1, null, 2, 3, 4]  ->  [1, 3, 4, 2]
//   (no left child, so the left boundary is empty; the right boundary is 2)
//
// root = [1]  ->  [1]

/*
    Approach: Three separate walks - left boundary, leaves, right boundary

    - The boundary is three disjoint pieces that are each easy to collect on
      their own, then joined in anticlockwise order:
          root  +  left boundary (top -> down)  +  leaves (left -> right)
                +  right boundary (bottom -> up)
    - Left boundary: start at root->left and walk DOWN, preferring the left
      child and falling back to the right child when there is no left one
      (that is rule 3 of the statement). Record each node on the way, but
      SKIP leaves - the leaves are collected in the next step, and recording
      a leaf here too would list it twice.
    - Leaves: a plain DFS (left before right) that records every node with
      no children. Going left before right yields them in left-to-right order
      for free, whatever their depth.
    - Right boundary: the mirror image - walk down from root->right,
      preferring the right child, skipping leaves. It is needed bottom-up, so
      collect it in a temporary list and append it REVERSED (or collect and
      reverse in place).
    - The root is added first by itself and is NOT passed to the boundary
      walks, which start at its children. This keeps the root out of both
      boundaries and handles a root with only one child for free (one of the
      two walks simply starts at null and adds nothing).
    - Special case - a root that is itself a leaf: the root is both "the
      root" and "a leaf", and listing it twice would be wrong. Return just
      [root->val] before doing anything else. For any other root the leaf
      walk cannot reach the root (it has a child), so no duplicate arises.
    - Why leaves are excluded from the boundaries but still appear once: the
      leftmost and rightmost leaves sit at the bottom of the two boundary
      walks. Skipping them there and letting the leaf DFS add them means
      every leaf is recorded exactly once, in the right place in the order.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. If root is a leaf, return [root->val].
    3. result = [root->val].
    4. Left boundary: curr = root->left; while curr is not null:
         - if curr is not a leaf, append curr->val
         - curr = curr->left if it exists, otherwise curr->right.
    5. Leaves: DFS over the whole tree (left before right); append every
       node with no children.
    6. Right boundary: curr = root->right; while curr is not null:
         - if curr is not a leaf, append curr->val to a temporary list
         - curr = curr->right if it exists, otherwise curr->left.
       Append the temporary list to the result in REVERSE order.
    7. Return the result.

    Time Complexity: O(n) - each walk touches every node at most once (the
                     two boundary walks are O(h), the leaf DFS is O(n))
    Space Complexity: O(h) - the leaf DFS recursion and the temporary
                      right-boundary list are both bounded by the height h
                      (the O(n) output is not counted)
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

bool isLeaf(TreeNode* node) { return !node->left && !node->right; }

// root->left downwards, preferring left; leaves are left for collectLeaves
void collectLeftBoundary(TreeNode* root, vector<int>& result) {
  TreeNode* curr = root->left;
  while (curr) {
    if (!isLeaf(curr)) result.push_back(curr->val);
    curr = curr->left ? curr->left : curr->right;
  }
}

// every leaf, left to right
void collectLeaves(TreeNode* node, vector<int>& result) {
  if (!node) return;

  if (isLeaf(node)) {
    result.push_back(node->val);
    return;
  }
  collectLeaves(node->left, result);
  collectLeaves(node->right, result);
}

// root->right downwards, preferring right; appended bottom-up
void collectRightBoundary(TreeNode* root, vector<int>& result) {
  vector<int> boundary;
  TreeNode* curr = root->right;
  while (curr) {
    if (!isLeaf(curr)) boundary.push_back(curr->val);
    curr = curr->right ? curr->right : curr->left;
  }
  result.insert(result.end(), boundary.rbegin(), boundary.rend());
}

vector<int> boundaryTraversal(TreeNode* root) {
  vector<int> result;
  if (!root) return result;

  if (isLeaf(root)) return {root->val};  // the root is its own leaf: list it once

  result.push_back(root->val);
  collectLeftBoundary(root, result);
  collectLeaves(root, result);
  collectRightBoundary(root, result);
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
  // root = [1, 2, 3, 4, 5, null, 6]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "root = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "boundary: ";
  printVector(boundaryTraversal(root));  // [1, 2, 4, 5, 6, 3]
  freeTree(root);

  // root = [1, null, 2, 3, 4]
  root = new TreeNode(1);
  root->right = new TreeNode(2);
  root->right->left = new TreeNode(3);
  root->right->right = new TreeNode(4);
  cout << "\nroot = [1, null, 2, 3, 4]" << endl;
  cout << "boundary: ";
  printVector(boundaryTraversal(root));  // [1, 3, 4, 2]
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "boundary: ";
  printVector(boundaryTraversal(root));  // [1]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [1, 2, 4, 5, 6, 3])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      curr   - the node a boundary walk is on
      result - the answer built so far

    Initial state: root 1 is not a leaf (it has children), so result = [1]

    LEFT BOUNDARY   (start at root->left, prefer left, skip leaves)
    --------------------------------------------------------------------------
      curr = 2    not a leaf -> record 2             result = [1, 2]
                  has a left child -> curr = 4
      curr = 4    a leaf -> skip (leaves are added below)
                  left is null, right is null -> curr = null, stop

    LEAVES   (DFS, left before right, record nodes with no children)
    --------------------------------------------------------------------------
      collectLeaves(1)  not a leaf
        collectLeaves(2)  not a leaf
          collectLeaves(4)  leaf -> record 4         result = [1, 2, 4]
          collectLeaves(5)  leaf -> record 5         result = [1, 2, 4, 5]
        collectLeaves(3)  not a leaf
          collectLeaves(null) -> return
          collectLeaves(6)  leaf -> record 6         result = [1, 2, 4, 5, 6]

    RIGHT BOUNDARY   (start at root->right, prefer right, skip leaves)
    --------------------------------------------------------------------------
      curr = 3    not a leaf -> boundary = [3]
                  has a right child -> curr = 6
      curr = 6    a leaf -> skip
                  no children -> curr = null, stop
      append boundary reversed: [3]                  result = [1, 2, 4, 5, 6, 3]
    --------------------------------------------------------------------------
    RETURN [1, 2, 4, 5, 6, 3]

    ==========================================================================
    Summary table
    ==========================================================================

    | part           | nodes found | appended as   | result after          |
    |----------------|-------------|---------------|-----------------------|
    | root           | 1           | 1             | [1]                   |
    | left boundary  | 2           | 2             | [1, 2]                |
    | leaves         | 4, 5, 6     | 4, 5, 6       | [1, 2, 4, 5, 6]       |
    | right boundary | 3           | 3 (reversed)  | [1, 2, 4, 5, 6, 3]    |

    Reading the output around the tree anticlockwise: down the left edge
    (1, 2), across the bottom (4, 5, 6), and back up the right edge (3).

    Why the right boundary is reversed: it is walked top-down but must be
    listed bottom-up. With two or more nodes it matters - a right boundary
    of 3 -> 7 -> 9 (non-leaves) is collected as [3, 7, 9] and appended as
    9, 7, 3.

    The second main() case, root = [1, null, 2, 3, 4]:
      result = [1]
      left boundary : root->left is null -> nothing
      leaves        : 3 and 4                        result = [1, 3, 4]
      right boundary: 2 is not a leaf -> [2]; its right child 4 is a leaf,
                      skipped                        result = [1, 3, 4, 2]

    The third case, root = [1]: the root is a leaf, so the early return
    gives [1]. Without it the leaf DFS would record 1 a second time.

    Step count backing O(n):
      the left and right walks each follow a single root-to-leaf path
      (at most h nodes), and the leaf DFS visits every node once; the
      reversed append copies at most h values.
*/
