#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 863) Given the root of a binary tree, a target node in the
//    tree, and an integer k, return the values of all nodes that are exactly
//    k edges away from the target node. The answer may be returned in any
//    order.
//
// Example:
//            3
//          /   \  //
//         5     1
//        / \   / \  //
//       6   2 0   8
//          / \  //
//         7   4
// root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2  ->  [7, 4, 1]
//   7 and 4 are 2 steps down from 5; 1 is 2 steps away via the parent 3
//
// root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 0  ->  [5]
// root = [1], target = 1, k = 3                                      ->  []

/*
    Approach: Record every node's parent, then BFS from the target outwards

    - A node at distance k from the target may be BELOW it (down the tree), or
      reached by first going UP to an ancestor and then down another branch.
      A tree node only knows its children, so going up is the missing piece.
    - Fix that first: one traversal stores parent[child] = node for every
      node. Now every node has up to three neighbours - left child, right
      child and parent - and the tree can be walked like an undirected graph.
    - BFS from the target visits nodes in order of distance: the nodes of
      round d are exactly those d edges away. Run exactly k rounds; the queue
      then holds all the nodes at distance k.
    - A visited set is required because the parent edge goes both ways: from a
      child, the parent is a neighbour, and from the parent the child is a
      neighbour. Without it the BFS would bounce back and forth between the
      two forever.
    - The root has no parent, so its entry is set to nullptr up front and a
      nullptr neighbour is simply skipped. That also keeps parent[node] safe
      to read for every node in the tree.
    - If the tree is shallower than k around the target, the queue runs out
      of nodes early and the answer is empty. The round loop stops as soon as
      the queue is empty.
    - Alternative (not applied here): a recursive DFS that returns, for each
      node, its distance to the target, and from the ancestors collects nodes
      down the other branch at the remaining distance. Same O(n) time, no
      parent map, but harder to write correctly.

    Algorithm Steps
    ----------------
    1. Traverse the tree (BFS) and record parent[child] = node for every
       node; set parent[root] = nullptr.
    2. Push target onto the queue and mark it visited.
    3. Repeat k times, while the queue is not empty:
         a. levelSize = q.size().
         b. For each of the levelSize nodes: pop it, and push each of its
            left child, right child and parent that exists and is not visited
            yet (marking each visited).
    4. Copy the values left in the queue into the result and return it.

    Time Complexity: O(n) - the parent map is built in O(n), and the BFS
                     visits each node at most once, since every node is
                     marked visited when it is pushed
    Space Complexity: O(n) - the parent map, the visited set, and the queue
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

void markParents(TreeNode* root, unordered_map<TreeNode*, TreeNode*>& parent) {
  queue<TreeNode*> q;
  q.push(root);
  parent[root] = nullptr;  // the root has no parent

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();

    if (node->left) {
      parent[node->left] = node;
      q.push(node->left);
    }
    if (node->right) {
      parent[node->right] = node;
      q.push(node->right);
    }
  }
}

vector<int> distanceK(TreeNode* root, TreeNode* target, int k) {
  unordered_map<TreeNode*, TreeNode*> parent;
  markParents(root, parent);

  unordered_set<TreeNode*> visited;
  queue<TreeNode*> q;
  q.push(target);
  visited.insert(target);

  // after k rounds the queue holds exactly the nodes k edges from the target
  for (int distance = 0; distance < k && !q.empty(); ++distance) {
    int levelSize = q.size();

    for (int i = 0; i < levelSize; ++i) {
      TreeNode* node = q.front();
      q.pop();

      if (node->left && !visited.count(node->left)) {
        q.push(node->left);
        visited.insert(node->left);
      }
      if (node->right && !visited.count(node->right)) {
        q.push(node->right);
        visited.insert(node->right);
      }
      TreeNode* up = parent[node];
      if (up && !visited.count(up)) {
        q.push(up);
        visited.insert(up);
      }
    }
  }

  vector<int> result;
  while (!q.empty()) {
    result.push_back(q.front()->val);
    q.pop();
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
  // root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]
  TreeNode* root = new TreeNode(3);
  TreeNode* n5 = new TreeNode(5);
  TreeNode* n1 = new TreeNode(1);
  TreeNode* n6 = new TreeNode(6);
  TreeNode* n2 = new TreeNode(2);
  TreeNode* n0 = new TreeNode(0);
  TreeNode* n8 = new TreeNode(8);
  TreeNode* n7 = new TreeNode(7);
  TreeNode* n4 = new TreeNode(4);
  root->left = n5;
  root->right = n1;
  n5->left = n6;
  n5->right = n2;
  n1->left = n0;
  n1->right = n8;
  n2->left = n7;
  n2->right = n4;

  cout << "root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]" << endl;
  cout << "target = 5, k = 2: ";
  printVector(distanceK(root, n5, 2));  // [7, 4, 1]
  cout << "target = 5, k = 0: ";
  printVector(distanceK(root, n5, 0));  // [5]
  cout << "target = 5, k = 5: ";
  printVector(distanceK(root, n5, 5));  // []
  freeTree(root);

  // root = [1], target = 1, k = 3
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "target = 1, k = 3: ";
  printVector(distanceK(root, root, 3));  // []
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target = 5, k = 2
             (answer = [7, 4, 1])
    ==========================================================================

              3
            /   \
           5     1
          / \   / \
         6   2 0   8
            / \
           7   4

    Parent map (child -> parent): 5 -> 3, 1 -> 3, 6 -> 5, 2 -> 5, 0 -> 1,
                                  8 -> 1, 7 -> 2, 4 -> 2, 3 -> nullptr

    Tracked state:
      q        - nodes to expand; written front -> back
      visited  - nodes already pushed
      distance - the round number (edges from the target to the nodes
                 being expanded)

    Initial state: q = [5], visited = {5}

    --------------------------------------------------------------------------
    ROUND distance = 0     levelSize = 1       (expanding nodes at distance 0)
      pop 5      left 6 not visited  -> push 6
                 right 2 not visited -> push 2
                 parent 3 not visited -> push 3
                 q = [6, 2, 3]     visited = {5, 6, 2, 3}

    ROUND distance = 1     levelSize = 3       (expanding nodes at distance 1)
      pop 6      no children; parent 5 is visited -> nothing
      pop 2      left 7 -> push 7;  right 4 -> push 4
                 parent 5 is visited -> nothing
      pop 3      left 5 is visited -> nothing
                 right 1 not visited -> push 1
                 parent is nullptr -> nothing
                 q = [7, 4, 1]     visited = {5, 6, 2, 3, 7, 4, 1}

    distance = 2 == k -> stop
    --------------------------------------------------------------------------
    The queue holds the nodes at distance 2: [7, 4, 1]
    RETURN [7, 4, 1]

    ==========================================================================
    Summary table
    ==========================================================================

    | round | popped    | pushed (new neighbours)   | queue after |
    |-------|-----------|---------------------------|-------------|
    |   0   | 5         | 6 (left), 2 (right), 3 (up) | [6, 2, 3] |
    |   1   | 6         | -                         |             |
    |   1   | 2         | 7, 4 (children)           |             |
    |   1   | 3         | 1 (right child)           | [7, 4, 1]   |

    Node 1 is 2 steps from 5 although it is not in 5's subtree: the path is
    5 -> 3 -> 1, going up first. Without the parent map a plain downward
    search could never reach it.

    The visited set stops the walk from going back: when 6 and 2 are
    expanded, their parent 5 is a neighbour but is already visited.

    The k = 0 case: the loop runs zero rounds, so the queue still holds just
    the target -> [5]. The k = 5 case: the queue empties once the tree runs
    out of nodes (0 and 8, at distance 3, are the farthest from 5), the
    round loop stops early, and the result is [].

    Step count backing O(n):
      the parent pass visits each node once; in the BFS, a node is pushed at
      most once (the visited set guarantees it) and each push or pop does
      constant work, so the total is linear.
*/
