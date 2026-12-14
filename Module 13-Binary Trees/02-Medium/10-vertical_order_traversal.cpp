#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 987) Given the root of a binary tree, return the vertical
//    order traversal of its nodes' values. The root is at (row 0, column 0);
//    a node at (row, col) has its left child at (row + 1, col - 1) and its
//    right child at (row + 1, col + 1).
//
//    The traversal goes column by column from the leftmost to the rightmost.
//    Inside a column, nodes are listed from top to bottom (smaller row
//    first). If two nodes share the same row AND column, the smaller value
//    comes first.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// root = [3, 9, 20, null, null, 15, 7]  ->  [[9], [3, 15], [20], [7]]
//   (15 and 3 share column 0; 3 is higher, so it comes first)
//
//           1
//          / \  //
//         2   3
//          \ /  //
//          6 5
// root = [1, 2, 3, null, 6, 5]  ->  [[2], [1, 5, 6], [3]]
//   (6 and 5 share row 2 and column 0: the smaller value, 5, comes first,
//    even though 6 sits to the left of 5 in the picture)
//
// root = [1]  ->  [[1]]
// root = []   ->  []

/*
    Approach: Collect (column, row, value) for every node, sort, then group

    - The required output order is exactly the sort order of the triple
          (column, row, value)
      compared left to right: column first (left to right), then row (top to
      bottom), then value (ascending, the tie-break). std::tuple compares
      lexicographically, so sorting a vector of tuples gives that order with
      no custom comparator.
    - So the algorithm is: walk the tree once and record each node's triple,
      sort the triples, then cut the sorted list into groups of equal column.
    - The walk can be any traversal. Order does not matter, because the sort
      decides the final order; a plain recursive DFS that passes row and
      column down is the shortest. A BFS with a queue is not needed.
    - The column is stored FIRST in the tuple (and the row second) because
      that is the priority of the sort keys. Putting row first would sort by
      depth instead and interleave the columns.
    - Grouping: scan the sorted triples; start a new inner list whenever the
      column differs from the previous triple's column (or at the first one),
      and append the value to the last list.
    - Compared with the nested-container version, map<col, map<row,
      multiset<value>>>, this does the same ordering with one flat vector:
      no per-column or per-row allocations, and the grouping step is a plain
      linear scan. Both are O(n log n).
    - An empty tree records no triples and produces an empty result, so it
      needs no special case.

    Algorithm Steps
    ----------------
    1. Create an empty list nodes of (col, row, value) triples.
    2. collect(node, row, col): if node is null return; append
       (col, row, node->val); collect(left, row + 1, col - 1);
       collect(right, row + 1, col + 1).
    3. Call collect(root, 0, 0).
    4. Sort nodes.
    5. For each triple in order: if it is the first, or its column differs
       from the previous one, start a new inner list; append its value to the
       last inner list.
    6. Return the result.

    Time Complexity: O(n log n) - n triples are collected in O(n) and then
                     sorted; grouping is O(n)
    Space Complexity: O(n) - the triples and the output; the recursion adds
                      O(h) stack frames, where h is the height of the tree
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

void collect(TreeNode* node, int row, int col, vector<tuple<int, int, int>>& nodes) {
  if (!node) return;

  nodes.push_back(make_tuple(col, row, node->val));  // column first: it is the main sort key
  collect(node->left, row + 1, col - 1, nodes);
  collect(node->right, row + 1, col + 1, nodes);
}

vector<vector<int>> verticalTraversal(TreeNode* root) {
  vector<tuple<int, int, int>> nodes;  // (column, row, value)
  collect(root, 0, 0, nodes);

  sort(nodes.begin(), nodes.end());  // column, then row, then value

  vector<vector<int>> result;
  for (int i = 0; i < (int)nodes.size(); ++i) {
    bool newColumn = (i == 0) || (get<0>(nodes[i]) != get<0>(nodes[i - 1]));
    if (newColumn) result.push_back({});
    result.back().push_back(get<2>(nodes[i]));
  }

  return result;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

void printLevels(const vector<vector<int>>& groups) {
  cout << "[";
  for (int i = 0; i < (int)groups.size(); ++i) {
    cout << "[";
    for (int j = 0; j < (int)groups[i].size(); ++j) {
      cout << groups[i][j] << (j + 1 < (int)groups[i].size() ? ", " : "");
    }
    cout << "]" << (i + 1 < (int)groups.size() ? ", " : "");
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
  cout << "vertical order: ";
  printLevels(verticalTraversal(root));  // [[9], [3, 15], [20], [7]]
  freeTree(root);

  // root = [1, 2, 3, null, 6, 5]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->right = new TreeNode(6);
  root->right->left = new TreeNode(5);
  cout << "\nroot = [1, 2, 3, null, 6, 5]" << endl;
  cout << "vertical order: ";
  printLevels(verticalTraversal(root));  // [[2], [1, 5, 6], [3]]
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "vertical order: ";
  printLevels(verticalTraversal(root));  // [[1]]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "vertical order: ";
  printLevels(verticalTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [3, 9, 20, null, null, 15, 7]   (n = 5, answer = [[9], [3, 15], [20], [7]])
    ==========================================================================

             3
            / \
           9  20
             /  \
            15   7

    Positions (row, col): 3 -> (0, 0)   9 -> (1, -1)   20 -> (1, +1)
                          15 -> (2, 0)  7 -> (2, +2)

    Tracked state:
      nodes  - the (col, row, value) triples
      result - the finished groups

    COLLECT (preorder; the order of this list does not matter)
    --------------------------------------------------------------------------
      collect(3, row 0, col 0)      append (0, 0, 3)
        collect(9, row 1, col -1)   append (-1, 1, 9)
        collect(20, row 1, col +1)  append (1, 1, 20)
          collect(15, row 2, col 0) append (0, 2, 15)
          collect(7, row 2, col +2) append (2, 2, 7)

      nodes = [(0,0,3), (-1,1,9), (1,1,20), (0,2,15), (2,2,7)]

    SORT   (by column, then row, then value)
    --------------------------------------------------------------------------
      nodes = [(-1,1,9), (0,0,3), (0,2,15), (1,1,20), (2,2,7)]

    GROUP   (start a new list when the column changes)
    --------------------------------------------------------------------------
      (-1,1,9)   first triple            -> new group    result = [[9]]
      (0,0,3)    column 0 != -1          -> new group    result = [[9], [3]]
      (0,2,15)   column 0 == 0           -> append       result = [[9], [3, 15]]
      (1,1,20)   column 1 != 0           -> new group    result = [[9], [3, 15], [20]]
      (2,2,7)    column 2 != 1           -> new group    result = [[9], [3, 15], [20], [7]]
    --------------------------------------------------------------------------
    RETURN [[9], [3, 15], [20], [7]]

    ==========================================================================
    Summary table
    ==========================================================================

    | sorted triple | new column? | result after                    |
    |---------------|-------------|---------------------------------|
    | (-1, 1, 9)    | yes (first) | [[9]]                           |
    | (0, 0, 3)     | yes         | [[9], [3]]                      |
    | (0, 2, 15)    | no          | [[9], [3, 15]]                  |
    | (1, 1, 20)    | yes         | [[9], [3, 15], [20]]            |
    | (2, 2, 7)     | yes         | [[9], [3, 15], [20], [7]]       |

    Within column 0, 3 (row 0) comes before 15 (row 2) because the sort uses
    the row as the second key: top to bottom.

    The second main() case, root = [1, 2, 3, null, 6, 5], tests the tie rule:
      positions: 1 -> (0,0)  2 -> (1,-1)  3 -> (1,+1)
                 6 -> (2, 0) (right child of 2)   5 -> (2, 0) (left child of 3)
      triples after the sort:
        (-1,1,2), (0,0,1), (0,2,5), (0,2,6), (1,1,3)
      6 and 5 have the same column and row, so the VALUE decides: 5 before 6.
      Result [[2], [1, 5, 6], [3]]. A traversal that listed same-position
      nodes in visiting order would have produced [1, 6, 5].

    Step count backing O(n log n):
      the collect pass visits each node once (O(n)); sorting n triples costs
      O(n log n) comparisons; the grouping scan is one pass (O(n)).
*/
