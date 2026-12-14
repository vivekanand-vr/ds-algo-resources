#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 103) Given the root of a binary tree, return the zigzag level
//    order traversal of its nodes' values: left to right on the first
//    level, then right to left on the next level, and alternate between
//    the two.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// root = [3, 9, 20, null, null, 15, 7]  ->  [[3], [20, 9], [15, 7]]
//
// root = [1]  ->  [[1]]
// root = []   ->  []

/*
    Approach: Level order BFS, writing each level in alternating directions

    - Zigzag is ordinary level order with every second level reversed. The
      queue still processes each level left to right - only the ORDER IN
      WHICH THE VALUES ARE STORED flips. Changing the order in which nodes
      are popped (or pushed) would break the traversal of the next level.
    - As in plain level order, read levelSize = q.size() before the inner
      loop: the queue then holds exactly one level.
    - Instead of building the level and reversing it afterwards, size the
      level up front and write each value straight into its final slot:
          left-to-right level  -> index i
          right-to-left level  -> index levelSize - 1 - i
      Flip the direction flag after every level. The node popped first (the
      leftmost) lands at the far end of a right-to-left level.
    - The levels are independent, so each is finished before the next
      starts, and children are pushed left then right as usual.
    - Alternative (not applied here): collect every level normally and call
      reverse() on the odd-numbered ones at the end - the same O(n) time, one
      extra pass.
    - Alternative (not applied here): two stacks, one per direction, where
      the push order of the children flips between levels. Correct, but
      harder to get right than the index trick.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push root onto the queue; leftToRight = true.
    3. While the queue is not empty:
         a. levelSize = q.size(); level = vector of levelSize zeros.
         b. For i from 0 to levelSize - 1:
              - pop the front node
              - index = leftToRight ? i : levelSize - 1 - i; level[index] = value
              - push its left child, then its right child, if they exist
         c. Append level to the result and flip leftToRight.
    4. Return the result.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(w) - the queue holds at most one level plus the
                      children being added, where w is the maximum width of
                      the tree (the O(n) output is not counted)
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

vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
  vector<vector<int>> result;
  if (!root) return result;

  queue<TreeNode*> q;
  q.push(root);
  bool leftToRight = true;

  while (!q.empty()) {
    int levelSize = q.size();  // nodes in this level - read BEFORE pushing children
    vector<int> level(levelSize);

    for (int i = 0; i < levelSize; ++i) {
      TreeNode* node = q.front();
      q.pop();

      int index = leftToRight ? i : levelSize - 1 - i;  // only the write position flips
      level[index] = node->val;

      if (node->left) q.push(node->left);  // the queue itself always runs left to right
      if (node->right) q.push(node->right);
    }

    result.push_back(level);
    leftToRight = !leftToRight;
  }

  return result;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

void printLevels(const vector<vector<int>>& levels) {
  cout << "[";
  for (int i = 0; i < (int)levels.size(); ++i) {
    cout << "[";
    for (int j = 0; j < (int)levels[i].size(); ++j) {
      cout << levels[i][j] << (j + 1 < (int)levels[i].size() ? ", " : "");
    }
    cout << "]" << (i + 1 < (int)levels.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // root = [3, 9, 20, null, null, 15, 7]
  TreeNode* root = new TreeNode(3);
  root->left = new TreeNode(9);
  root->right = new TreeNode(20);
  root->right->left = new TreeNode(15);
  root->right->right = new TreeNode(7);
  cout << "root = [3, 9, 20, null, null, 15, 7]" << endl;
  cout << "zigzag: ";
  printLevels(zigzagLevelOrder(root));  // [[3], [20, 9], [15, 7]]
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "zigzag: ";
  printLevels(zigzagLevelOrder(root));  // [[1]]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "zigzag: ";
  printLevels(zigzagLevelOrder(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [3, 9, 20, null, null, 15, 7]   (n = 5, answer = [[3], [20, 9], [15, 7]])
    ==========================================================================

             3
            / \
           9  20
             /  \
            15   7

    Tracked state:
      q            - nodes waiting to be visited; written front -> back
      leftToRight  - direction of the level being written
      levelSize    - number of nodes in the level being processed
      level        - the level being filled, by position
      result       - finished levels

    Initial state: q = [3], leftToRight = true, result = []

    --------------------------------------------------------------------------
    LEVEL 0      levelSize = 1, leftToRight = true       level = [_]
      pop 3      index = 0 -> level[0] = 3                level = [3]
                 push left 9, push right 20               q = [9, 20]
      -> result = [[3]]            flip: leftToRight = false

    LEVEL 1      levelSize = 2, leftToRight = false      level = [_, _]
      pop 9      index = 2 - 1 - 0 = 1 -> level[1] = 9    level = [_, 9]
                 no children                              q = [20]
      pop 20     index = 2 - 1 - 1 = 0 -> level[0] = 20   level = [20, 9]
                 push left 15, push right 7               q = [15, 7]
      -> result = [[3], [20, 9]]   flip: leftToRight = true

    LEVEL 2      levelSize = 2, leftToRight = true       level = [_, _]
      pop 15     index = 0 -> level[0] = 15               level = [15, _]
                 no children                              q = [7]
      pop 7      index = 1 -> level[1] = 7                level = [15, 7]
                 no children                              q = []
      -> result = [[3], [20, 9], [15, 7]]
    --------------------------------------------------------------------------
    Queue empty -> RETURN [[3], [20, 9], [15, 7]]

    ==========================================================================
    Summary table
    ==========================================================================

    | level | direction | pops (left -> right) | written as | level      |
    |-------|-----------|----------------------|------------|------------|
    |   0   |    L->R   | 3                    | 3          | [3]        |
    |   1   |    R->L   | 9, 20                | 20, 9      | [20, 9]    |
    |   2   |    L->R   | 15, 7                | 15, 7      | [15, 7]    |

    On level 1 the queue still hands out 9 before 20 - the same order as a
    plain level order traversal. Only the slot each value is written to
    changes, so the next level's nodes are still pushed in left-to-right
    order and level 2 comes out correctly.

    Step count backing O(n):
      every node is pushed once and popped once; the index arithmetic and
      the direction flip are constant work per node and per level.
*/
