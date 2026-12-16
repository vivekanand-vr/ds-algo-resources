#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 105) Given two integer arrays preorder and inorder, where
//    preorder is the preorder traversal of a binary tree and inorder is the
//    inorder traversal of the SAME tree, construct and return the binary
//    tree. All values are unique.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]  ->  [3, 9, 20, null, null, 15, 7]
//
// preorder = [1, 2, 3], inorder = [3, 2, 1]  ->  [1, 2, null, 3]   (a chain going left)
// preorder = [-1],      inorder = [-1]       ->  [-1]

/*
    Approach: The next unused preorder value is the root; its inorder position splits the rest

    - Preorder is Root, Left subtree, Right subtree. Inorder is Left subtree,
      Root, Right subtree. Together they pin down the tree:
        - the FIRST unused value in preorder is the root of the current tree;
        - find that value in inorder: everything to its left is the left
          subtree, everything to its right is the right subtree.
    - So the recursion only has to be told the stretch of inorder it is
      working on, [inLeft, inRight]. An empty stretch (inLeft > inRight) is an
      empty subtree: return null.
    - Build the LEFT subtree first, then the RIGHT one, and walk the preorder
      array with one shared position `preIndex`. This works because preorder
      lists the whole left subtree before the right subtree: once the left
      call returns, it has consumed exactly the left subtree's values, so
      `preIndex` already points at the first value of the right subtree. There
      is no need to compute how many values the left subtree has or to pass
      preorder ranges around.
    - Finding the root in inorder by scanning would make every call O(n), so
      the whole build O(n^2). Instead, store each value's inorder position in a
      hash map once, up front: the lookup is then O(1).
    - `preIndex` is passed by reference, so every call moves the same
      position forward; `preorder` and the map are only read.
    - The values must be unique (the map would otherwise be ambiguous); the
      problem guarantees it.
    - Alternative (not applied here): pass explicit preorder bounds
      (preStart, preEnd) as well, computing the size of the left subtree from
      the inorder positions. Same tree and the same O(n), but two more
      arguments to keep consistent.

    Algorithm Steps
    ----------------
    1. Build a map inIndex from every inorder value to its position.
    2. preIndex = 0.
    3. build(inLeft, inRight)   (preorder, inIndex and preIndex are shared):
         a. If inLeft > inRight, return null.
         b. rootVal = preorder[preIndex]; preIndex = preIndex + 1.
         c. mid = inIndex[rootVal]; create the node.
         d. node->left = build(inLeft, mid - 1);
            node->right = build(mid + 1, inRight).
         e. Return node.
    4. Return build(0, n - 1).

    Time Complexity: O(n) - the map is built in O(n), and every value becomes
                     exactly one node with O(1) work
    Space Complexity: O(n) - the hash map; the recursion adds O(h) stack frames,
                      where h is the height of the tree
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

TreeNode* build(vector<int>& preorder, int& preIndex, unordered_map<int, int>& inIndex,
                int inLeft, int inRight) {
  if (inLeft > inRight) return nullptr;  // empty stretch of inorder: empty subtree

  TreeNode* node = new TreeNode(preorder[preIndex]);
  preIndex++;
  int mid = inIndex[node->val];  // the root splits the stretch into left and right

  node->left = build(preorder, preIndex, inIndex, inLeft, mid - 1);  // consumes the left subtree's values
  node->right = build(preorder, preIndex, inIndex, mid + 1, inRight);
  return node;
}

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
  int n = inorder.size();

  unordered_map<int, int> inIndex;  // value -> its position in inorder
  for (int i = 0; i < n; ++i) inIndex[inorder[i]] = i;

  int preIndex = 0;  // next unused value of preorder, shared by every call
  return build(preorder, preIndex, inIndex, 0, n - 1);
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
  vector<int> preorder = {3, 9, 20, 15, 7};
  vector<int> inorder = {9, 3, 15, 20, 7};
  cout << "preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]" << endl;
  TreeNode* root = buildTree(preorder, inorder);
  cout << "tree: ";
  printTree(root);  // [3, 9, 20, null, null, 15, 7]
  freeTree(root);

  preorder = {1, 2, 3};
  inorder = {3, 2, 1};
  cout << "\npreorder = [1, 2, 3], inorder = [3, 2, 1]" << endl;
  root = buildTree(preorder, inorder);
  cout << "tree: ";
  printTree(root);  // [1, 2, null, 3]
  freeTree(root);

  preorder = {-1};
  inorder = {-1};
  cout << "\npreorder = [-1], inorder = [-1]" << endl;
  root = buildTree(preorder, inorder);
  cout << "tree: ";
  printTree(root);  // [-1]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]
             (answer = [3, 9, 20, null, null, 15, 7])
    ==========================================================================

      preorder:  3   9  20  15   7        inorder:  9   3  15  20   7
      index:     0   1   2   3   4        index:    0   1   2   3   4

    inIndex: 9 -> 0, 3 -> 1, 15 -> 2, 20 -> 3, 7 -> 4

    Tracked state:
      build(inLeft, inRight) - the recursive call on that stretch of inorder
                               (indent = recursion depth)
      preIndex               - the next unused position in preorder

    Initial state: preIndex = 0

    --------------------------------------------------------------------------
    build(0, 4)        preorder[0] = 3 is the root; preIndex = 1
                       3 is at inorder position 1 -> left stretch [0, 0], right [2, 4]
      left  = build(0, 0)
        preorder[1] = 9 -> node 9; preIndex = 2
        9 is at inorder position 0 -> left stretch [0, -1], right [1, 0]
        left  = build(0, -1)   empty -> null
        right = build(1, 0)    empty -> null
        -> node 9
      right = build(2, 4)
        preorder[2] = 20 -> node 20; preIndex = 3
        20 is at inorder position 3 -> left stretch [2, 2], right [4, 4]
        left  = build(2, 2)
          preorder[3] = 15 -> node 15; preIndex = 4
          left  = build(2, 1)  empty -> null
          right = build(3, 2)  empty -> null
          -> node 15
        right = build(4, 4)
          preorder[4] = 7 -> node 7; preIndex = 5
          left  = build(4, 3)  empty -> null
          right = build(5, 4)  empty -> null
          -> node 7
        -> node 20 (left 15, right 7)
      -> node 3 (left 9, right 20)
    --------------------------------------------------------------------------
    RETURN node 3

    ==========================================================================
    Summary table
    ==========================================================================

    | call       | preIndex used | node | inorder pos | left stretch | right stretch |
    |------------|---------------|------|-------------|--------------|---------------|
    | build(0,4) |       0       |  3   |      1      |    [0, 0]    |    [2, 4]     |
    | build(0,0) |       1       |  9   |      0      |    empty     |    empty      |
    | build(2,4) |       2       | 20   |      3      |    [2, 2]    |    [4, 4]     |
    | build(2,2) |       3       | 15   |      2      |    empty     |    empty      |
    | build(4,4) |       4       |  7   |      4      |    empty     |    empty      |

    Notice that the right subtree's root, 20, is read from preorder[2] without
    ever computing "how many values does the left subtree have": the left
    call used exactly one value (9), so preIndex was already 2 when the
    right call started.

    The second main() case, preorder = [1, 2, 3], inorder = [3, 2, 1]:
      root 1 sits at the LAST inorder position, so the whole rest is its left
      stretch and the right stretch is empty; then 2 is the root of [3, 2]
      with 3 on its left. The tree is a chain going left: [1, 2, null, 3].

    Step count backing O(n):
      each of the n preorder values is read exactly once and turned into one
      node, with one O(1) hash lookup; the n + 1 calls on empty stretches do
      constant work each.
*/
