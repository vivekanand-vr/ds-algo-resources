#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 199) Given the root of a binary tree, imagine yourself
//    standing on the RIGHT side of it. Return the values of the nodes you
//    can see, ordered from top to bottom.
//
// Example:
//          1
//         / \  //
//        2   3
//         \   \  //
//          5   4
// root = [1, 2, 3, null, 5, null, 4]  ->  [1, 3, 4]
//
//          1
//         / \  //
//        2   3
//       /  //
//      4
// root = [1, 2, 3, 4]  ->  [1, 3, 4]
//   (4 is visible: nothing on its level is further to the right)
//
// root = []  ->  []

/*
    Approach: Level order BFS - keep only the LAST node of each level

    - Standing on the right, at every depth you see the rightmost node of
      that level; everything to its left is hidden behind it. So the answer
      is "the last node of each level", from the top level down.
    - Level order gives exactly that. Read levelSize = q.size() before the
      inner loop (the queue then holds one level, left to right), and record
      the node popped when i == levelSize - 1 - the last one of the level.
    - The rightmost node of a level is NOT always a right child: in the
      second example, 4 is a left child, yet it is the only node on its
      level and therefore visible. Looking only along the right spine of the
      tree misses such nodes.
    - Nothing but the visible value is stored per level, so the queue is the
      only extra memory. Building the full list of levels first and taking
      the back of each (the straightforward version) works, but allocates a
      vector for every level that is then thrown away.
    - Alternative (not applied here): DFS visiting RIGHT before LEFT with a
      `depth` argument. The first node reached at each depth is the rightmost
      one, so record it exactly when result.size() == depth. O(h) stack
      instead of an O(w) queue.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push root onto the queue.
    3. While the queue is not empty:
         a. levelSize = q.size().
         b. For i from 0 to levelSize - 1:
              - pop the front node
              - if i == levelSize - 1, append its value (last of the level)
              - push its left child, then its right child, if they exist
    4. Return the result.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(w) - the queue holds at most one level plus the
                      children being added, where w is the maximum width of
                      the tree (the output has one value per level)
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

vector<int> rightSideView(TreeNode* root) {
  vector<int> result;
  if (!root) return result;

  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    int levelSize = q.size();  // nodes in this level - read BEFORE pushing children

    for (int i = 0; i < levelSize; ++i) {
      TreeNode* node = q.front();
      q.pop();

      if (i == levelSize - 1) result.push_back(node->val);  // last of the level = rightmost

      if (node->left) q.push(node->left);
      if (node->right) q.push(node->right);
    }
  }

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
  // root = [1, 2, 3, null, 5, null, 4]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(4);
  cout << "root = [1, 2, 3, null, 5, null, 4]" << endl;
  cout << "right side view: ";
  printVector(rightSideView(root));  // [1, 3, 4]
  freeTree(root);

  // root = [1, 2, 3, 4]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  cout << "\nroot = [1, 2, 3, 4]" << endl;
  cout << "right side view: ";
  printVector(rightSideView(root));  // [1, 3, 4]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "right side view: ";
  printVector(rightSideView(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, null, 5, null, 4]   (n = 5, answer = [1, 3, 4])
    ==========================================================================

              1
             / \
            2   3
             \   \
              5   4

    Tracked state:
      q          - nodes waiting to be visited; written front -> back
      levelSize  - number of nodes in the level being processed
      result     - visible values so far

    Initial state: q = [1], result = []

    --------------------------------------------------------------------------
    LEVEL 0      levelSize = 1
      pop 1      i = 0 == levelSize - 1 -> last -> record 1    result = [1]
                 push left 2, push right 3                     q = [2, 3]

    LEVEL 1      levelSize = 2
      pop 2      i = 0, not last -> hidden behind 3
                 no left child; push right 5                   q = [3, 5]
      pop 3      i = 1 == levelSize - 1 -> last -> record 3    result = [1, 3]
                 no left child; push right 4                   q = [5, 4]

    LEVEL 2      levelSize = 2
      pop 5      i = 0, not last -> hidden behind 4
                 no children                                   q = [4]
      pop 4      i = 1 == levelSize - 1 -> last -> record 4    result = [1, 3, 4]
                 no children                                   q = []
    --------------------------------------------------------------------------
    Queue empty -> RETURN [1, 3, 4]

    ==========================================================================
    Summary table
    ==========================================================================

    | level | nodes (left -> right) | visible (last) | hidden |
    |-------|-----------------------|----------------|--------|
    |   0   | 1                     |       1        |   -    |
    |   1   | 2, 3                  |       3        |   2    |
    |   2   | 5, 4                  |       4        |   5    |

    Node 5 is hidden even though it is a right child: it sits to the LEFT of
    4 on its level, and 4 blocks the view.

    The second main() case, root = [1, 2, 3, 4]:
      level 0: 1 is the last -> record 1
      level 1: 2, 3 -> 3 is the last -> record 3
      level 2: only 4 (a LEFT child of 2) -> it is the last -> record 4
      -> [1, 3, 4]. Following only right children would stop at 3 and miss 4.

    Step count backing O(n):
      every node is pushed once and popped once, so the two loops together
      run n times in total with constant work each (the last-of-level test
      is one comparison).
*/
