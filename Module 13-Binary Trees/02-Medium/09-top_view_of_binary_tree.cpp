#include <bits/stdc++.h>
using namespace std;

// Q: Given a binary tree, return its top view: the nodes you see when the
//    tree is viewed from above. Each vertical column of the tree contributes
//    exactly one node, the topmost one in that column. Return the values
//    from the leftmost column to the rightmost column.
//
//    The column of a node is its horizontal distance (hd) from the root:
//    the root is at 0, a left child is at parent - 1, a right child at
//    parent + 1.
//
// Example:
//         1
//        / \  //
//       2   3
//        \  //
//         4
//          \  //
//           5
//            \  //
//             6
// root = [1, 2, 3, null, 4, null, null, null, null, 5, null, 6]  ->  [2, 1, 3, 6]
//   (4 and 5 sit below 1 in column 0 and column 1, so they are hidden)
//
//           1
//         /   \  //
//        2     3
//       / \   / \  //
//      4   5 6   7
// root = [1, 2, 3, 4, 5, 6, 7]  ->  [4, 2, 1, 3, 7]
//   (5 and 6 share a column with 1 and are hidden by it)
//
// root = [1]  ->  [1]
// root = []   ->  []

/*
    Approach: BFS with a map from column (hd) to the first value seen there

    - From above, a column shows only its topmost node. A node higher in the
      tree always sits at a smaller depth than the nodes below it, so the
      topmost node of a column is the one reached FIRST.
    - BFS reaches nodes in order of depth. So the rule "record a column the
      first time it is seen, and never overwrite it" picks the topmost node.
      The queue carries (node, hd) pairs, so each node knows its column.
    - Two nodes can share a column and a depth, for example a node under the
      left child's right side and another under the right child's left side.
      Children are pushed left before right and a level is processed left to
      right, so the one that comes first in left-to-right order is recorded.
    - The map keeps the columns sorted by hd, so iterating it from the
      beginning gives the left-to-right order the answer needs. Using a
      std::map (instead of an unordered_map plus a sort) makes that free.
    - Improvement over the usual version: the per-level batching loop
      (levelSize = q.size()) is not needed. BFS pops nodes in level order
      already, and the "first seen wins" rule does not depend on where a
      level ends. One plain loop over the queue gives the same result.
    - insert() does nothing when the key already exists, which is exactly the
      "first seen wins" rule, so no explicit find() is needed.
    - Alternative (not applied here): DFS that passes depth along and stores,
      per hd, the (depth, data) pair with the smallest depth. A tie in depth
      must go to the left-first visit, so the update uses a strict "<" on
      depth. Same answer, O(h) stack space, but the map updates are more
      fiddly to get right.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push (root, 0) onto the queue; create an empty map topNodeAt.
    3. While the queue is not empty:
         a. Pop the front pair (node, hd).
         b. topNodeAt.insert({hd, node->data}) - this only takes effect if
            column hd is not yet recorded.
         c. Push (node->left, hd - 1) if it exists, then (node->right,
            hd + 1) if it exists.
    4. Append every value of topNodeAt, in key order, to the result.
    5. Return the result.

    Time Complexity: O(n log n) - every node is pushed and popped once, and
                     each map operation costs O(log k) for the k <= n distinct
                     columns
    Space Complexity: O(n) - the queue holds at most one level and the map
                      holds one entry per column (the output is not counted)
*/
struct Node {
  int data;
  Node* left;
  Node* right;

  Node(int x) {
    data = x;
    left = nullptr;
    right = nullptr;
  }
};

vector<int> topView(Node* root) {
  vector<int> result;
  if (!root) return result;

  queue<pair<Node*, int>> q;  // node, and its column (horizontal distance)
  map<int, int> topNodeAt;    // column -> data of the first node seen in it
  q.push({root, 0});

  while (!q.empty()) {
    Node* node = q.front().first;
    int hd = q.front().second;
    q.pop();

    topNodeAt.insert({hd, node->data});  // no effect if this column is already recorded

    if (node->left) q.push({node->left, hd - 1});
    if (node->right) q.push({node->right, hd + 1});
  }

  for (const auto& entry : topNodeAt) result.push_back(entry.second);  // leftmost column first
  return result;
}

void freeTree(Node* node) {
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
  // the 6-node tree from the header: 1 -> (2, 3), 2 -> right 4 -> right 5 -> right 6
  Node* root = new Node(1);
  root->left = new Node(2);
  root->right = new Node(3);
  root->left->right = new Node(4);
  root->left->right->right = new Node(5);
  root->left->right->right->right = new Node(6);
  cout << "tree 1 (right chain under 2)" << endl;
  cout << "top view: ";
  printVector(topView(root));  // [2, 1, 3, 6]
  freeTree(root);

  // complete tree with 7 nodes
  root = new Node(1);
  root->left = new Node(2);
  root->right = new Node(3);
  root->left->left = new Node(4);
  root->left->right = new Node(5);
  root->right->left = new Node(6);
  root->right->right = new Node(7);
  cout << "\ntree 2 (complete, 1..7)" << endl;
  cout << "top view: ";
  printVector(topView(root));  // [4, 2, 1, 3, 7]
  freeTree(root);

  // single node
  root = new Node(1);
  cout << "\ntree 3 (single node)" << endl;
  cout << "top view: ";
  printVector(topView(root));  // [1]
  freeTree(root);

  // empty tree
  cout << "\ntree 4 (empty)" << endl;
  cout << "top view: ";
  printVector(topView(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: tree 1   (answer = [2, 1, 3, 6])
    ==========================================================================

          1
         / \
        2   3
         \
          4
           \
            5
             \
              6

    Columns (hd): 2 -> -1, 1 -> 0, 3 -> +1, 4 -> 0, 5 -> +1, 6 -> +2

    Tracked state:
      q          - (node, hd) pairs waiting to be visited; front -> back
      topNodeAt  - column -> value, recorded only the first time

    Initial state: q = [(1, 0)], topNodeAt = {}

    --------------------------------------------------------------------------
    pop (1, 0)    insert {0: 1}         topNodeAt = {0: 1}
                  push (2, -1), (3, +1)  q = [(2,-1), (3,+1)]

    pop (2, -1)   insert {-1: 2}        topNodeAt = {-1: 2, 0: 1}
                  no left; push (4, 0)   q = [(3,+1), (4,0)]

    pop (3, +1)   insert {+1: 3}        topNodeAt = {-1: 2, 0: 1, +1: 3}
                  no children            q = [(4,0)]

    pop (4, 0)    insert {0: 4}: column 0 already holds 1 -> no effect
                  no left; push (5, +1)  q = [(5,+1)]

    pop (5, +1)   insert {+1: 5}: column +1 already holds 3 -> no effect
                  no left; push (6, +2)  q = [(6,+2)]

    pop (6, +2)   insert {+2: 6}        topNodeAt = {-1: 2, 0: 1, +1: 3, +2: 6}
                  no children            q = []
    --------------------------------------------------------------------------
    Queue empty. Map in key order: -1 -> 2, 0 -> 1, +1 -> 3, +2 -> 6
    RETURN [2, 1, 3, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | pop    | hd  | value | column already set? | recorded | map after                   |
    |--------|-----|-------|---------------------|----------|-----------------------------|
    | (1,0)  |  0  |   1   |        no           |   yes    | {0: 1}                      |
    | (2,-1) | -1  |   2   |        no           |   yes    | {-1: 2, 0: 1}               |
    | (3,+1) | +1  |   3   |        no           |   yes    | {-1: 2, 0: 1, +1: 3}        |
    | (4,0)  |  0  |   4   |        yes (1)      |    no    | unchanged                   |
    | (5,+1) | +1  |   5   |        yes (3)      |    no    | unchanged                   |
    | (6,+2) | +2  |   6   |        no           |   yes    | {-1: 2, 0: 1, +1: 3, +2: 6} |

    Nodes 4 and 5 were reached after the nodes already holding their columns,
    so they were skipped. They are hidden from above, exactly as the picture
    shows.

    Tree 2, complete tree 1..7 (answer [4, 2, 1, 3, 7]):
      columns: 1 -> 0, 2 -> -1, 3 -> +1, 4 -> -2, 5 -> 0, 6 -> 0, 7 -> +2
      level 0: 1 records column 0
      level 1: 2 records -1, 3 records +1
      level 2: 4 records -2; 5 and 6 are in column 0, already held by 1, skipped;
               7 records +2
      map in key order: -2 -> 4, -1 -> 2, 0 -> 1, +1 -> 3, +2 -> 7

    Step count backing the bounds:
      every node is pushed once and popped once, so the loop runs n times;
      each iteration does one O(log k) map insert, where k is the number of
      distinct columns, giving O(n log n) overall.
*/
