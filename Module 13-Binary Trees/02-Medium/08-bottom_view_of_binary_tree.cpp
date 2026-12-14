#include <bits/stdc++.h>
using namespace std;

// Q: Given a binary tree, return its bottom view: the nodes you see when the
//    tree is viewed from below. Each vertical column of the tree contributes
//    exactly one node, the bottommost one in that column. Return the values
//    from the leftmost column to the rightmost column. If two nodes are at
//    the same depth in the same column, take the one that comes later in
//    left-to-right order (the right one).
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
// root = [1, 2, 3, null, 4, null, null, null, null, 5, null, 6]  ->  [2, 4, 5, 6]
//   (4 hides 1 in column 0, 5 hides 3 in column 1)
//
//           1
//         /   \  //
//        2     3
//       / \   / \  //
//      4   5 6   7
// root = [1, 2, 3, 4, 5, 6, 7]  ->  [4, 2, 6, 3, 7]
//   (5 and 6 are both in column 0 at the same depth: the right one, 6, wins)
//
// root = [1]  ->  [1]
// root = []   ->  []

/*
    Approach: BFS with a map from column (hd) to the LAST value seen there

    - From below, a column shows only its bottommost node. A node lower in
      the tree always sits at a larger depth, so the bottommost node of a
      column is the one reached LAST in a breadth-first traversal.
    - So the rule is the opposite of the top view: write to the column's
      entry on EVERY visit and let later visits overwrite earlier ones.
      When the queue runs dry, each column holds its bottommost node. The
      queue carries (node, hd) pairs, so each node knows its column.
    - Ties at the same depth and column: a level is processed left to right,
      so the right node is written last and wins - which is the rule the
      problem states. (For the top view the same tie is won by the left node,
      because there the first write is kept.)
    - The map keeps the columns sorted by hd, so iterating it from the
      beginning gives the left-to-right order the answer needs. A std::map
      avoids a separate sort.
    - Improvement over the usual version: the per-level batching loop
      (levelSize = q.size()) is not needed. BFS already pops nodes in level
      order, and "last write wins" does not depend on where a level ends.
      One plain loop over the queue gives the same result.
    - Alternative (not applied here): DFS passing depth along, storing per
      hd the (depth, data) pair with the largest depth, with ties going to
      the later visit (use >= on depth, visiting left before right). Same
      answer with O(h) stack space, but more fiddly than the BFS.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push (root, 0) onto the queue; create an empty map bottomNodeAt.
    3. While the queue is not empty:
         a. Pop the front pair (node, hd).
         b. bottomNodeAt[hd] = node->data - overwriting any earlier value.
         c. Push (node->left, hd - 1) if it exists, then (node->right,
            hd + 1) if it exists.
    4. Append every value of bottomNodeAt, in key order, to the result.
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

vector<int> bottomView(Node* root) {
  vector<int> result;
  if (!root) return result;

  queue<pair<Node*, int>> q;  // node, and its column (horizontal distance)
  map<int, int> bottomNodeAt;  // column -> data of the last node seen in it
  q.push({root, 0});

  while (!q.empty()) {
    Node* node = q.front().first;
    int hd = q.front().second;
    q.pop();

    bottomNodeAt[hd] = node->data;  // a later (deeper, or further right) node overwrites

    if (node->left) q.push({node->left, hd - 1});
    if (node->right) q.push({node->right, hd + 1});
  }

  for (const auto& entry : bottomNodeAt) result.push_back(entry.second);  // leftmost column first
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
  cout << "bottom view: ";
  printVector(bottomView(root));  // [2, 4, 5, 6]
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
  cout << "bottom view: ";
  printVector(bottomView(root));  // [4, 2, 6, 3, 7]
  freeTree(root);

  // single node
  root = new Node(1);
  cout << "\ntree 3 (single node)" << endl;
  cout << "bottom view: ";
  printVector(bottomView(root));  // [1]
  freeTree(root);

  // empty tree
  cout << "\ntree 4 (empty)" << endl;
  cout << "bottom view: ";
  printVector(bottomView(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: tree 1   (answer = [2, 4, 5, 6])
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

    Columns (hd): 1 -> 0, 2 -> -1, 3 -> +1, 4 -> 0, 5 -> +1, 6 -> +2

    Tracked state:
      q            - (node, hd) pairs waiting to be visited; front -> back
      bottomNodeAt - column -> value, overwritten on every visit

    Initial state: q = [(1, 0)], bottomNodeAt = {}

    --------------------------------------------------------------------------
    pop (1, 0)    write {0: 1}            bottomNodeAt = {0: 1}
                  push (2, -1), (3, +1)    q = [(2,-1), (3,+1)]

    pop (2, -1)   write {-1: 2}           bottomNodeAt = {-1: 2, 0: 1}
                  no left; push (4, 0)     q = [(3,+1), (4,0)]

    pop (3, +1)   write {+1: 3}           bottomNodeAt = {-1: 2, 0: 1, +1: 3}
                  no children              q = [(4,0)]

    pop (4, 0)    write {0: 4}: overwrites 1      bottomNodeAt = {-1: 2, 0: 4, +1: 3}
                  no left; push (5, +1)    q = [(5,+1)]

    pop (5, +1)   write {+1: 5}: overwrites 3     bottomNodeAt = {-1: 2, 0: 4, +1: 5}
                  no left; push (6, +2)    q = [(6,+2)]

    pop (6, +2)   write {+2: 6}           bottomNodeAt = {-1: 2, 0: 4, +1: 5, +2: 6}
                  no children              q = []
    --------------------------------------------------------------------------
    Queue empty. Map in key order: -1 -> 2, 0 -> 4, +1 -> 5, +2 -> 6
    RETURN [2, 4, 5, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | pop    | hd  | value | previous value in column | map after                   |
    |--------|-----|-------|--------------------------|-----------------------------|
    | (1,0)  |  0  |   1   |           -              | {0: 1}                      |
    | (2,-1) | -1  |   2   |           -              | {-1: 2, 0: 1}               |
    | (3,+1) | +1  |   3   |           -              | {-1: 2, 0: 1, +1: 3}        |
    | (4,0)  |  0  |   4   |           1              | {-1: 2, 0: 4, +1: 3}        |
    | (5,+1) | +1  |   5   |           3              | {-1: 2, 0: 4, +1: 5}        |
    | (6,+2) | +2  |   6   |           -              | {-1: 2, 0: 4, +1: 5, +2: 6} |

    Compare with the top view of this tree, [2, 1, 3, 6]: columns 0 and +1
    keep their FIRST node there, here they keep the LAST one. The only line
    of code that differs is the map write - find-or-insert for the top view,
    plain overwrite for the bottom view.

    Tree 2, complete tree 1..7 (answer [4, 2, 6, 3, 7]):
      columns: 1 -> 0, 2 -> -1, 3 -> +1, 4 -> -2, 5 -> 0, 6 -> 0, 7 -> +2
      level 0: 1 writes column 0
      level 1: 2 writes -1, 3 writes +1
      level 2: 4 writes -2; 5 writes column 0 (replacing 1); 6 writes
               column 0 again (replacing 5, since 6 comes later in the
               left-to-right order); 7 writes +2
      map in key order: -2 -> 4, -1 -> 2, 0 -> 6, +1 -> 3, +2 -> 7

    Step count backing the bounds:
      every node is pushed once and popped once, so the loop runs n times;
      each iteration does one O(log k) map write, where k is the number of
      distinct columns, giving O(n log n) overall.
*/
