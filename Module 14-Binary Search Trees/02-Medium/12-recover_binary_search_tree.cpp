#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 99) You are given the root of a binary search tree (BST) in
//    which the values of exactly two nodes were swapped by mistake. Recover
//    the tree without changing its structure.
//
// Example:
//        1
//       /
//      3
//       \  //
//        2
// root = [1, 3, null, null, 2]  ->  [3, 1, null, null, 2]
//   (3 and 1 were swapped; swapping them back makes it a BST)
//
//        3
//       / \  //
//      1   4
//         /
//        2
// root = [3, 1, 4, null, null, 2]  ->  [2, 1, 4, null, null, 3]
//   (2 and 3 were swapped)

/*
    Approach: Inorder traversal - find the swapped pair from the "descents"

    - The inorder traversal of a BST is strictly increasing. Swapping two
      node values breaks that order at one or two places. A "descent" is a
      pair of neighbours in the inorder sequence where the earlier value is
      LARGER than the later one.
        - Swapped nodes ADJACENT in the inorder order: one descent, between
          exactly those two nodes.
              1 2 [4 3] 5 6        descent: (4, 3)  -> swap 4 and 3
        - Swapped nodes NOT adjacent: two descents.
              1 [6] 3 4 5 [2]      descents: (6, 3) and (5, 2)
          The larger value moved too far left, so it is the EARLIER member of
          the first descent (6); the smaller value moved too far right, so it
          is the LATER member of the second descent (2).
    - So during one inorder walk, keep the previously visited node `prev`.
      At every descent (current value < prev value):
          first descent:  first = prev, second = current
          second descent: second = current   (first stays)
      For a single descent, `second` is simply the later node of that descent,
      so the same two variables cover both cases. After the walk, swap the
      VALUES of first and second.
    - Only the values are swapped: the nodes and links stay where they are,
      so the tree's structure is untouched.
    - Pointers are declared one per variable (TreeNode* first; TreeNode*
      second; ...). Writing `TreeNode* first, prev, last;` declares only
      `first` as a pointer; `prev` and `last` become TreeNode OBJECTS, and
      `prev != NULL` or `prev->val` then fails to compile.
    - The shared state (prev, first, second) is passed by reference, so there
      are no global variables to reset between calls.
    - Alternative (not applied here): Morris inorder traversal finds the same
      pair with O(1) extra space, by temporarily threading the tree.

    Algorithm Steps
    ----------------
    1. prev = first = second = null.
    2. Inorder walk (left, node, right). At each node:
         a. If prev is not null and node->val < prev->val (a descent):
              - if first is null, set first = prev
              - set second = node
         b. prev = node.
    3. If first is not null (the tree was broken), swap first->val and
       second->val.

    Time Complexity: O(n) - a single inorder walk
    Space Complexity: O(h) - the recursion depth equals the height h of the
                      tree: O(log n) for a balanced tree, O(n) for a chain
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

void inorder(TreeNode* node, TreeNode*& prev, TreeNode*& first, TreeNode*& second) {
  if (!node) return;

  inorder(node->left, prev, first, second);

  if (prev && node->val < prev->val) {  // a descent: the order is broken here
    if (!first) first = prev;           // only the FIRST descent sets first
    second = node;                      // the last descent decides second
  }
  prev = node;

  inorder(node->right, prev, first, second);
}

void recoverTree(TreeNode* root) {
  TreeNode* prev = nullptr;
  TreeNode* first = nullptr;
  TreeNode* second = nullptr;

  inorder(root, prev, first, second);

  if (first) swap(first->val, second->val);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

// LeetCode-style level order with nulls, trailing nulls trimmed
void printTree(TreeNode* root) {
  vector<string> items;
  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    if (node) {
      items.push_back(to_string(node->val));
      q.push(node->left);
      q.push(node->right);
    } else {
      items.push_back("null");
    }
  }

  while (!items.empty() && items.back() == "null") items.pop_back();

  cout << "[";
  for (int i = 0; i < (int)items.size(); ++i) {
    cout << items[i] << (i + 1 < (int)items.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // root = [1, 3, null, null, 2]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(3);
  root->left->right = new TreeNode(2);
  cout << "root = [1, 3, null, null, 2]" << endl;
  recoverTree(root);
  cout << "recovered: ";
  printTree(root);  // [3, 1, null, null, 2]
  freeTree(root);

  // root = [3, 1, 4, null, null, 2]
  root = new TreeNode(3);
  root->left = new TreeNode(1);
  root->right = new TreeNode(4);
  root->right->left = new TreeNode(2);
  cout << "\nroot = [3, 1, 4, null, null, 2]" << endl;
  recoverTree(root);
  cout << "recovered: ";
  printTree(root);  // [2, 1, 4, null, null, 3]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 3, null, null, 2]   (answer = [3, 1, null, null, 2])
    ==========================================================================

          1
         /
        3
         \
          2

    The inorder sequence is 3, 2, 1 (it should be 1, 2, 3).

    Tracked state:
      node   - the node being visited, in inorder order
      prev   - the node visited just before it
      first  - the earlier node of the first descent
      second - the later node of the latest descent

    Initial state: prev = first = second = null

    --------------------------------------------------------------------------
    visit 3     prev is null -> no comparison            prev = 3
    visit 2     2 < 3  -> descent #1
                first is null -> first = 3, second = 2   prev = 2
    visit 1     1 < 2  -> descent #2
                first is already set; second = 1         prev = 1
    --------------------------------------------------------------------------
    swap the VALUES of first (3) and second (1):
      the node that held 3 now holds 1, and the node that held 1 now holds 3
    RESULT [3, 1, null, null, 2]

    ==========================================================================
    Summary table
    ==========================================================================

    | visited | prev | descent? | first | second |
    |---------|------|----------|-------|--------|
    |    3    | null |    no    | null  | null   |
    |    2    |  3   | yes (#1) |   3   |   2    |
    |    1    |  2   | yes (#2) |   3   |   1    |

    Two descents mean the swapped nodes are not neighbours in the sorted
    order: 3 (too large, too far left) and 1 (too small, too far right).
    first keeps the earlier member of the first descent; second ends up as
    the later member of the second descent.

    The second main() case, root = [3, 1, 4, null, null, 2]:
      inorder sequence: 1, 3, 2, 4 (should be 1, 2, 3, 4)
      visit 1: nothing before it
      visit 3: 3 > 1, fine
      visit 2: 2 < 3 -> the ONLY descent: first = 3, second = 2
      visit 4: 4 > 2, fine
      swap 3 and 2 -> the root becomes 2 and 4's left child becomes 3.

    Step count backing O(n):
      each node is visited once by the inorder walk and does a single
      comparison and two assignments.
*/
