#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 662) Given the root of a binary tree, return the maximum
//    width of the tree. The width of one level is the distance between its
//    leftmost and rightmost non-null nodes, counting the null positions
//    between them as if the tree were complete (every node having two
//    child slots). The maximum width is the largest width over all levels.
//
// Example:
//          1
//         / \  //
//        3   2
//       / \   \  //
//      5   3   9
// root = [1, 3, 2, 5, 3, null, 9]  ->  4
//   the last level has 5, 3, (null), 9 -> width 4
//
//          1
//         / \  //
//        3   2
//       /     \  //
//      5       9
//     /       /
//    6       7
// root = [1, 3, 2, 5, null, null, 9, 6, null, 7]  ->  7
//   the last level has 6 at position 0 and 7 at position 6 -> width 7
//
// root = [1, 3, 2, 5]  ->  2
// root = []            ->  0

/*
    Approach: Level order BFS, numbering each node by its position in the level

    - Number the nodes the way a complete binary tree is numbered: the root is
      0, and a node at index i has its left child at 2i + 1 and its right child
      at 2i + 2. Within one level the indices increase from left to right, and
      a gap in the indices is exactly a missing (null) node. So the width of
      a level is
          lastIndex - firstIndex + 1
      where those are the indices of the first and the last node still in the
      level.
    - Level order gives one level at a time: read levelSize = q.size() before
      the inner loop, and the queue then holds exactly that level, left to
      right. The first pair popped has firstIndex, the last pair popped has
      lastIndex.
    - The queue carries (node, index) pairs, so each node knows its position.
    - Overflow: indices double with every level, so in a deep, narrow tree
      they would exceed even a 64-bit integer after about 63 levels, although
      the actual width stays small. The fix is to re-base each level: subtract
      the level's firstIndex from every index before computing the children's
      indices. The distances inside the level are unchanged, but the numbers
      stay about as large as the width instead of growing as 2^depth.
    - long long is used for the indices because a level can be up to about
      2^31 wide, and doubling that overflows a 32-bit int.
    - Only non-null nodes are ever in the queue, so null positions cost
      nothing - they show up only as a gap between two indices.

    Algorithm Steps
    ----------------
    1. If root is null, return 0.
    2. Push (root, 0) onto the queue; maxWidth = 0.
    3. While the queue is not empty:
         a. levelSize = q.size(); firstIndex = index of the front pair.
         b. For each of the levelSize pairs:
              - pop it; lastIndex = its index
              - offset = index - firstIndex (re-based index)
              - push (left, 2 * offset + 1) and (right, 2 * offset + 2),
                if they exist
         c. maxWidth = max(maxWidth, lastIndex - firstIndex + 1).
    4. Return maxWidth.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(w) - the queue holds at most one level plus the
                      children being added, where w is the maximum number of
                      nodes in a level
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

int widthOfBinaryTree(TreeNode* root) {
  if (!root) return 0;

  long long maxWidth = 0;
  queue<pair<TreeNode*, long long>> q;  // node, and its index within its level
  q.push({root, 0});

  while (!q.empty()) {
    int levelSize = q.size();  // nodes in this level - read BEFORE pushing children
    long long firstIndex = q.front().second;
    long long lastIndex = firstIndex;

    for (int i = 0; i < levelSize; ++i) {
      TreeNode* node = q.front().first;
      lastIndex = q.front().second;
      long long offset = lastIndex - firstIndex;  // re-based so the numbers stay small
      q.pop();

      if (node->left) q.push({node->left, 2 * offset + 1});
      if (node->right) q.push({node->right, 2 * offset + 2});
    }

    maxWidth = max(maxWidth, lastIndex - firstIndex + 1);
  }

  return (int)maxWidth;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 3, 2, 5, 3, null, 9]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(3);
  root->right = new TreeNode(2);
  root->left->left = new TreeNode(5);
  root->left->right = new TreeNode(3);
  root->right->right = new TreeNode(9);
  cout << "root = [1, 3, 2, 5, 3, null, 9]" << endl;
  cout << "max width: " << widthOfBinaryTree(root) << endl;  // 4
  freeTree(root);

  // root = [1, 3, 2, 5, null, null, 9, 6, null, 7]
  root = new TreeNode(1);
  root->left = new TreeNode(3);
  root->right = new TreeNode(2);
  root->left->left = new TreeNode(5);
  root->right->right = new TreeNode(9);
  root->left->left->left = new TreeNode(6);
  root->right->right->left = new TreeNode(7);
  cout << "\nroot = [1, 3, 2, 5, null, null, 9, 6, null, 7]" << endl;
  cout << "max width: " << widthOfBinaryTree(root) << endl;  // 7
  freeTree(root);

  // root = [1, 3, 2, 5]
  root = new TreeNode(1);
  root->left = new TreeNode(3);
  root->right = new TreeNode(2);
  root->left->left = new TreeNode(5);
  cout << "\nroot = [1, 3, 2, 5]" << endl;
  cout << "max width: " << widthOfBinaryTree(root) << endl;  // 2
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "max width: " << widthOfBinaryTree(nullptr) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 3, 2, 5, 3, null, 9]   (n = 6, answer = 4)
    ==========================================================================

            1
           / \
          3   2
         / \   \
        5   3'  9

    (3' is the right child of the left 3; the two 3s are different nodes.)

    Tracked state:
      q          - (node, index) pairs; written front -> back
      firstIndex - index of the first node in the level
      lastIndex  - index of the last node in the level
      offset     - a node's index minus firstIndex (used for the children)
      maxWidth   - best width so far

    Initial state: q = [(1, 0)], maxWidth = 0

    --------------------------------------------------------------------------
    LEVEL 0      levelSize = 1, firstIndex = 0
      pop (1, 0)    lastIndex = 0, offset = 0
                    push left (3, 2*0+1 = 1), right (2, 2*0+2 = 2)
                    q = [(3,1), (2,2)]
      width = 0 - 0 + 1 = 1                                  maxWidth = 1

    LEVEL 1      levelSize = 2, firstIndex = 1
      pop (3, 1)    lastIndex = 1, offset = 1 - 1 = 0
                    push left (5, 1), right (3', 2)
      pop (2, 2)    lastIndex = 2, offset = 2 - 1 = 1
                    no left; push right (9, 2*1+2 = 4)
                    q = [(5,1), (3',2), (9,4)]
      width = 2 - 1 + 1 = 2                                  maxWidth = 2

    LEVEL 2      levelSize = 3, firstIndex = 1
      pop (5, 1)    lastIndex = 1       no children
      pop (3', 2)   lastIndex = 2       no children
      pop (9, 4)    lastIndex = 4       no children
      width = 4 - 1 + 1 = 4                                  maxWidth = 4
    --------------------------------------------------------------------------
    Queue empty -> RETURN 4

    ==========================================================================
    Summary table
    ==========================================================================

    | level | nodes (index)             | firstIndex | lastIndex | width | maxWidth |
    |-------|---------------------------|------------|-----------|-------|----------|
    |   0   | 1 (0)                     |     0      |     0     |   1   |    1     |
    |   1   | 3 (1), 2 (2)              |     1      |     2     |   2   |    2     |
    |   2   | 5 (1), 3' (2), 9 (4)      |     1      |     4     |   4   |    4     |

    On level 2 the indices are 1, 2, 4: the missing 3 is the null slot that
    would have been the left child of 2, and it is what makes the width 4
    instead of 3 (the number of nodes on the level).

    Why the re-basing helps: node (9, 4) has offset 4 - 1 = 3 on its level,
    so its children would be numbered 7 and 8 - small values. Without
    subtracting firstIndex the numbers would grow as 2^depth.

    The second main() case, root = [1, 3, 2, 5, null, null, 9, 6, null, 7]:
      level 3 holds 6 and 7. 6 is the left child of 5, so it sits at the far
      left of the level; 7 is the left child of 9, at the far right. Their
      stored indices are 1 and 7 (0 and 6 counted from the level's first
      index), so the width is 7 - 1 + 1 = 7 although the level has only 2
      nodes.

    Step count backing O(n):
      every node is pushed once and popped once, so the two loops together
      run n times in total with constant work each (a subtraction, a
      multiplication, and up to two pushes).
*/
