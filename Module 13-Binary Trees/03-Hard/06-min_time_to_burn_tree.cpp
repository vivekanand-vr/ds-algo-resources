#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 2385) You are given the root of a binary tree with unique
//    values, and an integer start. At minute 0, an infection starts at the
//    node whose value is start. Each minute, an uninfected node becomes
//    infected if it is adjacent (a parent or a child) to an infected node.
//    Return the number of minutes needed for the entire tree to be infected.
//    (The same problem is also known as "minimum time to burn a tree".)
//
// Example:
//          1
//        /   \  //
//       5     3
//        \   / \  //
//         4 10  6
//        / \  //
//       9   2
// root = [1, 5, 3, null, 4, 10, 6, 9, 2], start = 3  ->  4
//   minute 0: 3 | 1: 1, 10, 6 | 2: 5 | 3: 4 | 4: 9, 2
//
// root = [1, 5, 3, null, 4, 10, 6, 9, 2], start = 9  ->  5
// root = [1], start = 1                              ->  0

/*
    Approach: Record every node's parent, then BFS outwards from the start node

    - The infection spreads to a node's children AND to its parent - along the
      tree's edges in every direction. A tree node only knows its children, so
      going UP is the missing piece. Fix that first: one traversal stores
      parent[child] = node (and finds the start node by its value). Now the
      tree can be walked like an undirected graph.
    - BFS from the start node, one round per minute: the nodes in the queue at
      the start of a round are exactly those infected in that minute; popping
      them infects their uninfected neighbours (left child, right child,
      parent), who become the next round's queue.
    - A visited set is required, because the parent edge works both ways: the
      parent is a neighbour of the child and the child is a neighbour of the
      parent. Without it the infection would bounce back and forth forever.
    - The answer is the number of the LAST round, i.e. the farthest node's
      distance from the start - the BFS depth. Start the minute counter at -1
      and add one for every round that is processed: the first round (just the
      start node, minute 0) brings it to 0, and the last round (the final
      infected nodes, which add nobody new) brings it to the answer.
    - A single-node tree has only the start node, one round, answer 0.
    - The root has no parent: its entry is set to nullptr, and a nullptr
      neighbour is simply skipped.
    - Alternative (not applied here): one recursive DFS that returns the
      distance to the start for each node on the way up, and measures the
      longest downward path from each ancestor. Same O(n) time, no parent map,
      but trickier to write.

    Algorithm Steps
    ----------------
    1. Traverse the tree (BFS), recording parent[child] = node for every node
       (parent[root] = nullptr), and remember the node whose value is start.
    2. Push the start node onto the queue and mark it visited; minutes = -1.
    3. While the queue is not empty:
         a. levelSize = q.size().
         b. For each of the levelSize nodes: pop it, and push each of its
            left child, right child and parent that exists and is not
            visited yet (marking each visited).
         c. minutes = minutes + 1.
    4. Return minutes.

    Time Complexity: O(n) - the parent pass is O(n), and the BFS visits each
                     node once, since a node is marked visited when pushed
    Space Complexity: O(n) - the parent map, the visited set and the queue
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

// fills parent[] for every node and returns the node holding `start`
TreeNode* markParents(TreeNode* root, unordered_map<TreeNode*, TreeNode*>& parent, int start) {
  TreeNode* startNode = nullptr;
  queue<TreeNode*> q;
  q.push(root);
  parent[root] = nullptr;  // the root has no parent

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    if (node->val == start) startNode = node;

    if (node->left) {
      parent[node->left] = node;
      q.push(node->left);
    }
    if (node->right) {
      parent[node->right] = node;
      q.push(node->right);
    }
  }

  return startNode;
}

int amountOfTime(TreeNode* root, int start) {
  unordered_map<TreeNode*, TreeNode*> parent;
  TreeNode* startNode = markParents(root, parent, start);

  unordered_set<TreeNode*> visited;
  queue<TreeNode*> q;
  q.push(startNode);
  visited.insert(startNode);

  int minutes = -1;  // the first round is minute 0
  while (!q.empty()) {
    int levelSize = q.size();  // the nodes infected in this minute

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

    minutes++;
  }

  return minutes;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 5, 3, null, 4, 10, 6, 9, 2]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(5);
  root->right = new TreeNode(3);
  root->left->right = new TreeNode(4);
  root->right->left = new TreeNode(10);
  root->right->right = new TreeNode(6);
  root->left->right->left = new TreeNode(9);
  root->left->right->right = new TreeNode(2);

  cout << "root = [1, 5, 3, null, 4, 10, 6, 9, 2]" << endl;
  cout << "start = 3: " << amountOfTime(root, 3) << " minutes" << endl;  // 4
  cout << "start = 9: " << amountOfTime(root, 9) << " minutes" << endl;  // 5
  freeTree(root);

  // root = [1], start = 1
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "start = 1: " << amountOfTime(root, 1) << " minutes" << endl;  // 0
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 5, 3, null, 4, 10, 6, 9, 2], start = 3   (answer = 4)
    ==========================================================================

              1
            /   \
           5     3
            \   / \
             4 10  6
            / \
           9   2

    Parent map (child -> parent): 5 -> 1, 3 -> 1, 4 -> 5, 10 -> 3, 6 -> 3,
                                  9 -> 4, 2 -> 4, 1 -> nullptr

    Tracked state:
      q       - nodes infected in the current minute; written front -> back
      visited - nodes already pushed
      minutes - the minute number of the round just processed

    Initial state: q = [3], visited = {3}, minutes = -1

    --------------------------------------------------------------------------
    ROUND 1     levelSize = 1       (the start node, minute 0)
      pop 3     left 10 -> push;  right 6 -> push;  parent 1 -> push
                q = [10, 6, 1]                                  minutes = 0

    ROUND 2     levelSize = 3       (minute 1: nodes 10, 6, 1 get infected)
      pop 10    no children; parent 3 is visited
      pop 6     no children; parent 3 is visited
      pop 1     left 5 -> push;  right 3 is visited;  no parent
                q = [5]                                         minutes = 1

    ROUND 3     levelSize = 1       (minute 2: node 5)
      pop 5     no left; right 4 -> push;  parent 1 is visited
                q = [4]                                         minutes = 2

    ROUND 4     levelSize = 1       (minute 3: node 4)
      pop 4     left 9 -> push;  right 2 -> push;  parent 5 is visited
                q = [9, 2]                                      minutes = 3

    ROUND 5     levelSize = 2       (minute 4: nodes 9, 2)
      pop 9     no children; parent 4 is visited
      pop 2     no children; parent 4 is visited
                q = []                                          minutes = 4
    --------------------------------------------------------------------------
    Queue empty -> RETURN 4

    ==========================================================================
    Summary table
    ==========================================================================

    | round | minute | nodes infected     | queue after |
    |-------|--------|--------------------|-------------|
    |   1   |   0    | 3                  | [10, 6, 1]  |
    |   2   |   1    | 10, 6, 1           | [5]         |
    |   3   |   2    | 5                  | [4]         |
    |   4   |   3    | 4                  | [9, 2]      |
    |   5   |   4    | 9, 2               | []          |

    The last round infects nodes 9 and 2 and adds nobody new - the minute
    counter was incremented once for it, so the answer is the number of
    rounds minus one, which is the farthest node's distance (9 and 2 are 4
    edges from 3: 3 -> 1 -> 5 -> 4 -> 9).

    Node 1, the root, is above the start node: the infection climbs to it in
    minute 1 and from there reaches the left subtree. Without the parent map
    the BFS could only go downward from 3 and would never reach 5, 4, 9 or 2.

    The third main() case, root = [1], start = 1: round 1 processes just the
    start node; minutes goes from -1 to 0 and the queue empties -> 0.

    Step count backing O(n):
      the parent pass visits each node once; in the BFS every node is pushed
      at most once (the visited set guarantees it) and each push or pop does
      constant work.
*/
