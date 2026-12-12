#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 102) Given the root of a binary tree, return the level order
//    traversal of its nodes' values: level by level, from left to right,
//    with one list per level.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// root = [3, 9, 20, null, null, 15, 7]  ->  [[3], [9, 20], [15, 7]]
//
// root = [1]  ->  [[1]]
// root = []   ->  []

/*
    Approach: BFS with a queue, one level per outer iteration

    - The three depth-first traversals go deep before going wide. Level
      order needs the opposite: every node of depth d before any node of
      depth d + 1. A queue gives exactly that - it hands back the OLDEST
      item first, and a node's children are always discovered (pushed)
      after the node itself, so shallower nodes always leave the queue
      before deeper ones.
    - Pop a node, record it, push its left child and then its right child
      (skipping nulls). Pushing left before right keeps every level in
      left-to-right order.
    - To split the output into levels, use the queue size as a boundary:
      at the start of each outer iteration the queue holds EXACTLY the nodes
      of the current level, so levelSize = q.size() is that level's width.
      Process exactly that many pops; everything pushed meanwhile belongs
      to the next level and waits behind them.
    - levelSize must be read BEFORE the inner loop. Reading q.size() in the
      loop condition would keep growing as children are pushed, and the
      levels would run together.
    - An empty tree returns an empty result before the loop starts.
    - Alternative (not applied here): DFS with a `depth` argument -
      result[depth].push_back(node->val), adding a new inner vector the
      first time a depth is reached. Visiting left before right still keeps
      each level in order. Same O(n) time, O(h) stack instead of O(w) queue.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push root onto the queue.
    3. While the queue is not empty:
         a. levelSize = q.size(); start an empty list `level`.
         b. Repeat levelSize times:
              - pop the front node and append its value to `level`
              - push its left child, then its right child, if they exist
         c. Append `level` to the result.
    4. Return the result.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(w) - the queue holds at most one level plus the
                      children being added, where w is the maximum width of
                      the tree: up to about n / 2 for a complete tree (the
                      O(n) output is not counted)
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

vector<vector<int>> levelOrder(TreeNode* root) {
  vector<vector<int>> result;
  if (!root) return result;

  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    int levelSize = q.size();  // nodes in this level - read BEFORE pushing children
    vector<int> level;

    for (int i = 0; i < levelSize; ++i) {
      TreeNode* node = q.front();
      q.pop();
      level.push_back(node->val);

      if (node->left) q.push(node->left);
      if (node->right) q.push(node->right);
    }

    result.push_back(level);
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
  cout << "level order: ";
  printLevels(levelOrder(root));  // [[3], [9, 20], [15, 7]]
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "level order: ";
  printLevels(levelOrder(root));  // [[1]]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "level order: ";
  printLevels(levelOrder(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [3, 9, 20, null, null, 15, 7]   (n = 5, answer = [[3], [9, 20], [15, 7]])
    ==========================================================================

             3
            / \
           9  20
             /  \
            15   7

    Tracked state:
      q          - nodes waiting to be visited; written front -> back
      levelSize  - number of nodes in the level being processed
      level      - values recorded for the current level
      result     - finished levels

    Initial state: q = [3], result = []

    --------------------------------------------------------------------------
    LEVEL 0      levelSize = 1
      pop 3      level = [3]
                 push left 9, push right 20          q = [9, 20]
      -> result = [[3]]

    LEVEL 1      levelSize = 2   (q.size() read before any push)
      pop 9      level = [9]
                 no children                         q = [20]
      pop 20     level = [9, 20]
                 push left 15, push right 7          q = [15, 7]
      -> result = [[3], [9, 20]]

    LEVEL 2      levelSize = 2
      pop 15     level = [15]
                 no children                         q = [7]
      pop 7      level = [15, 7]
                 no children                         q = []
      -> result = [[3], [9, 20], [15, 7]]
    --------------------------------------------------------------------------
    Queue empty -> RETURN [[3], [9, 20], [15, 7]]

    ==========================================================================
    Summary table
    ==========================================================================

    | level | levelSize | queue at start | nodes popped | queue at end |
    |-------|-----------|----------------|--------------|--------------|
    |   0   |     1     | [3]            | 3            | [9, 20]      |
    |   1   |     2     | [9, 20]        | 9, 20        | [15, 7]      |
    |   2   |     2     | [15, 7]        | 15, 7        | []           |

    While level 1 was being processed, 15 and 7 were pushed BEHIND the
    unprocessed nodes - the inner loop stopped after exactly levelSize = 2
    pops, so they were not mixed into level 1. That boundary is the whole
    reason levelSize is captured first.

    Step count backing O(n):
      every node is pushed exactly once (by its parent, or as the root) and
      popped exactly once, so the two loops together run n times in total
      with constant work each - the nested loops do not make it quadratic.
*/
