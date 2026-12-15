#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 701) Given the root of a binary search tree (BST) and a value
//    to insert, insert the value into the tree and return the root of the
//    resulting BST. The value is guaranteed not to be in the tree already.
//    Any valid BST that results from the insertion is accepted; the simplest
//    one adds the value as a new leaf.
//
// Example:
//          4
//         / \  //
//        2   7
//       / \  //
//      1   3
// root = [4, 2, 7, 1, 3], val = 5  ->  [4, 2, 7, 1, 3, 5]   (5 becomes the left child of 7)
//
//          40
//        /    \  //
//      20      60
//     /  \    /  \  //
//    10  30  50  70
// root = [40, 20, 60, 10, 30, 50, 70], val = 25
//   ->  [40, 20, 60, 10, 30, 50, 70, null, null, 25]   (25 becomes the left child of 30)
//
// root = [], val = 5  ->  [5]

/*
    Approach: Walk down like a BST search and attach the value at the empty spot

    - A BST search for `val` goes left when val is smaller than the node and
      right when it is larger. If val is not in the tree, that search falls
      off the tree at a null link - and that null link is exactly where val
      belongs. So insertion = search, then create a node at the point where
      the search ends.
    - Recursively: insert into the left subtree or the right subtree, and
      store the returned subtree root back in the link, so a null link
      becomes the new node and every other link is rewritten with itself.
          root->left = insertIntoBST(root->left, val)
    - Base case: reaching a null node means this is the spot - return a new
      node holding val. This also handles the empty tree: the new node is
      the whole tree.
    - The new value always becomes a LEAF, so no existing node moves and
      the BST property holds for every other node.
    - A value equal to a node's value goes to the right here; the problem
      guarantees there are no duplicates, so the case never arises.
    - Alternative (not applied here): an iterative loop that keeps a pointer
      to the last node visited and attaches the new node to it when the
      search runs out. Same O(h) time, O(1) extra space, but it needs a
      separate case for the empty tree.

    Algorithm Steps
    ----------------
    1. If root is null, return a new node holding val.
    2. If val is smaller than root->val, set
       root->left = insertIntoBST(root->left, val); otherwise set
       root->right = insertIntoBST(root->right, val).
    3. Return root.

    Time Complexity: O(h) - one step per level on the way down, where h is
                     the height of the tree: O(log n) for a balanced tree,
                     O(n) for a chain
    Space Complexity: O(h) - the recursion depth (the one new node is part of
                      the result)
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

TreeNode* insertIntoBST(TreeNode* root, int val) {
  if (!root) return new TreeNode(val);  // fell off the tree: this is where val belongs

  if (val < root->val) {
    root->left = insertIntoBST(root->left, val);
  } else {
    root->right = insertIntoBST(root->right, val);
  }

  return root;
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
  // root = [4, 2, 7, 1, 3], val = 5
  TreeNode* root = new TreeNode(4);
  root->left = new TreeNode(2);
  root->right = new TreeNode(7);
  root->left->left = new TreeNode(1);
  root->left->right = new TreeNode(3);
  cout << "root = [4, 2, 7, 1, 3], val = 5" << endl;
  root = insertIntoBST(root, 5);
  cout << "after insert: ";
  printTree(root);  // [4, 2, 7, 1, 3, 5]
  freeTree(root);

  // root = [40, 20, 60, 10, 30, 50, 70], val = 25
  root = new TreeNode(40);
  root->left = new TreeNode(20);
  root->right = new TreeNode(60);
  root->left->left = new TreeNode(10);
  root->left->right = new TreeNode(30);
  root->right->left = new TreeNode(50);
  root->right->right = new TreeNode(70);
  cout << "\nroot = [40, 20, 60, 10, 30, 50, 70], val = 25" << endl;
  root = insertIntoBST(root, 25);
  cout << "after insert: ";
  printTree(root);  // [40, 20, 60, 10, 30, 50, 70, null, null, 25]
  freeTree(root);

  // root = [], val = 5
  cout << "\nroot = [], val = 5" << endl;
  root = insertIntoBST(nullptr, 5);
  cout << "after insert: ";
  printTree(root);  // [5]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [40, 20, 60, 10, 30, 50, 70], val = 25
             (answer = [40, 20, 60, 10, 30, 50, 70, null, null, 25])
    ==========================================================================

            40
          /    \
        20      60
       /  \    /  \
      10  30  50  70

    Tracked state:
      insertIntoBST(x) - the recursive call on the subtree rooted at x
                         (indent = recursion depth)
      -> r             - the subtree root it returns

    --------------------------------------------------------------------------
    insertIntoBST(40, 25)
      25 < 40 -> go left:  40->left = insertIntoBST(20, 25)
        insertIntoBST(20, 25)
          25 < 20 ? no -> go right:  20->right = insertIntoBST(30, 25)
            insertIntoBST(30, 25)
              25 < 30 -> go left:  30->left = insertIntoBST(null, 25)
                insertIntoBST(null, 25)
                  null -> create a node 25 and return it
              30->left = node 25
              -> returns 30
          20->right = 30 (unchanged)
          -> returns 20
      40->left = 20 (unchanged)
      -> returns 40
    --------------------------------------------------------------------------
    RETURN 40 (the same root)

    Result:
            40
          /    \
        20      60
       /  \    /  \
      10  30  50  70
          /
        25

    ==========================================================================
    Summary table
    ==========================================================================

    | node on the path | compare 25 with it | goes   | link rewritten      |
    |------------------|--------------------|--------|---------------------|
    |        40        |      25 < 40       | left   | 40->left = 20 (same)|
    |        20        |      25 > 20       | right  | 20->right = 30 (same)|
    |        30        |      25 < 30       | left   | 30->left = new 25   |
    |       null       |         -          | create | returns node 25     |

    Only the last link actually changes; every other `node->child = ...`
    assignment stores back the pointer it already had, which is what lets
    the same one-line pattern handle the empty tree, the interior and the
    leaves.

    The third main() case, root = [] and val = 5: insertIntoBST(null, 5)
    immediately returns a new node, which becomes the whole tree.

    Step count backing O(h):
      one recursive call per level on the path from the root to the empty
      spot, each doing a comparison and one assignment.
*/
