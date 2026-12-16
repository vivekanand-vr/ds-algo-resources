#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 106) Given two integer arrays inorder and postorder, where
//    inorder is the inorder traversal of a binary tree and postorder is the
//    postorder traversal of the SAME tree, construct and return the binary
//    tree. All values are unique.
//
// Example:
//          3
//         / \  //
//        9  20
//          /  \  //
//         15   7
// inorder = [9, 3, 15, 20, 7], postorder = [9, 15, 7, 20, 3]  ->  [3, 9, 20, null, null, 15, 7]
//
// inorder = [2, 1], postorder = [2, 1]        ->  [1, 2]
// inorder = [1, 2, 3], postorder = [3, 2, 1]  ->  [1, null, 2, null, 3]   (a chain going right)
// inorder = [-1], postorder = [-1]            ->  [-1]

/*
    Approach: The last value of a postorder range is the root; its inorder position splits the rest

    - Postorder is Left subtree, Right subtree, Root. Inorder is Left subtree,
      Root, Right subtree. Together they pin down the tree:
        - the LAST value of the current postorder range is the root;
        - find that value in inorder: everything to its left is the left
          subtree, everything to its right is the right subtree.
    - The recursion is told a stretch of inorder [inStart, inEnd] and the
      stretch of postorder [postStart, postEnd] that belongs to the same
      subtree. An empty stretch is an empty subtree: return null.
    - Sizes decide how to cut the postorder range. The left subtree has
          leftSize = inRoot - inStart
      nodes (the inorder positions before the root). In postorder the left
      subtree comes FIRST, then the right subtree, then the root:
          left subtree  : [postStart, postStart + leftSize - 1]
          right subtree : [postStart + leftSize, postEnd - 1]
          root          : postEnd
      The right subtree ends at postEnd - 1, not postEnd: the value at
      postEnd is the root itself and must not be handed to the right subtree.
    - Finding the root in inorder by scanning would make every call O(n), so
      the whole build O(n^2). Instead, store each value's inorder position in a
      hash map once, up front: the lookup is then O(1).
    - The values must be unique (the map would otherwise be ambiguous); the
      problem guarantees it.

    Algorithm Steps
    ----------------
    1. Build a map inMap from every inorder value to its position.
    2. helper(inStart, inEnd, postStart, postEnd):
         a. If either range is empty (postStart > postEnd or inStart > inEnd),
            return null.
         b. root = a node holding postorder[postEnd]; inRoot = inMap[root value].
         c. leftSize = inRoot - inStart.
         d. root->left = helper(inStart, inRoot - 1,
                                postStart, postStart + leftSize - 1).
         e. root->right = helper(inRoot + 1, inEnd,
                                 postStart + leftSize, postEnd - 1).
         f. Return root.
    3. Return helper(0, n - 1, 0, n - 1).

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

TreeNode* helper(int inStart, int inEnd, vector<int>& inorder, int postStart, int postEnd,
                 vector<int>& postorder, unordered_map<int, int>& inMap) {
  if (postStart > postEnd || inStart > inEnd) return nullptr;

  TreeNode* root = new TreeNode(postorder[postEnd]);  // the last value is the root
  int inRoot = inMap[root->val];
  int leftSize = inRoot - inStart;

  root->left = helper(inStart, inRoot - 1, inorder, postStart, postStart + leftSize - 1, postorder, inMap);
  root->right = helper(inRoot + 1, inEnd, inorder, postStart + leftSize, postEnd - 1, postorder, inMap);

  return root;
}

TreeNode* buildTree(vector<int>& inorder, vector<int>& postorder) {
  int n = inorder.size();

  unordered_map<int, int> inMap;  // value -> its position in inorder
  for (int i = 0; i < n; ++i) {
    inMap[inorder[i]] = i;
  }

  return helper(0, n - 1, inorder, 0, n - 1, postorder, inMap);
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
  vector<int> inorder = {9, 3, 15, 20, 7};
  vector<int> postorder = {9, 15, 7, 20, 3};
  cout << "inorder = [9, 3, 15, 20, 7], postorder = [9, 15, 7, 20, 3]" << endl;
  TreeNode* root = buildTree(inorder, postorder);
  cout << "tree: ";
  printTree(root);  // [3, 9, 20, null, null, 15, 7]
  freeTree(root);

  inorder = {2, 1};
  postorder = {2, 1};
  cout << "\ninorder = [2, 1], postorder = [2, 1]" << endl;
  root = buildTree(inorder, postorder);
  cout << "tree: ";
  printTree(root);  // [1, 2]
  freeTree(root);

  inorder = {1, 2, 3};
  postorder = {3, 2, 1};
  cout << "\ninorder = [1, 2, 3], postorder = [3, 2, 1]" << endl;
  root = buildTree(inorder, postorder);
  cout << "tree: ";
  printTree(root);  // [1, null, 2, null, 3]
  freeTree(root);

  inorder = {-1};
  postorder = {-1};
  cout << "\ninorder = [-1], postorder = [-1]" << endl;
  root = buildTree(inorder, postorder);
  cout << "tree: ";
  printTree(root);  // [-1]
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: inorder = [9, 3, 15, 20, 7], postorder = [9, 15, 7, 20, 3]
             (answer = [3, 9, 20, null, null, 15, 7])
    ==========================================================================

      inorder:    9   3  15  20   7        postorder:   9  15   7  20   3
      index:      0   1   2   3   4        index:       0   1   2   3   4

    inMap: 9 -> 0, 3 -> 1, 15 -> 2, 20 -> 3, 7 -> 4

    Tracked state:
      helper(inStart, inEnd, postStart, postEnd) - the recursive call
                                                   (indent = recursion depth)
      inRoot, leftSize                           - the root's inorder position
                                                   and the left subtree's size

    --------------------------------------------------------------------------
    helper(0, 4, 0, 4)
      root = postorder[4] = 3;  inRoot = 1;  leftSize = 1 - 0 = 1
      left  = helper(0, 0, 0, 0)               in [0, 0], post [0, 0]
        root = postorder[0] = 9;  inRoot = 0;  leftSize = 0
        left  = helper(0, -1, 0, -1)           empty -> null
        right = helper(1, 0, 0, -1)            empty -> null
        -> node 9
      right = helper(2, 4, 1, 3)               in [2, 4], post [1, 3]
        root = postorder[3] = 20;  inRoot = 3;  leftSize = 3 - 2 = 1
        left  = helper(2, 2, 1, 1)
          root = postorder[1] = 15;  inRoot = 2;  leftSize = 0
          left  = helper(2, 1, 1, 0)           empty -> null
          right = helper(3, 2, 1, 0)           empty -> null
          -> node 15
        right = helper(4, 4, 2, 2)
          root = postorder[2] = 7;  inRoot = 4;  leftSize = 0
          left  = helper(4, 3, 2, 1)           empty -> null
          right = helper(5, 4, 2, 1)           empty -> null
          -> node 7
        -> node 20 (left 15, right 7)
      -> node 3 (left 9, right 20)
    --------------------------------------------------------------------------
    RETURN node 3

    ==========================================================================
    Summary table
    ==========================================================================

    | call             | root | inRoot | leftSize | left post range | right post range |
    |------------------|------|--------|----------|-----------------|------------------|
    | helper(0,4,0,4)  |  3   |   1    |    1     |     [0, 0]      |     [1, 3]       |
    | helper(0,0,0,0)  |  9   |   0    |    0     |     empty       |     empty        |
    | helper(2,4,1,3)  | 20   |   3    |    1     |     [1, 1]      |     [2, 2]       |
    | helper(2,2,1,1)  | 15   |   2    |    0     |     empty       |     empty        |
    | helper(4,4,2,2)  |  7   |   4    |    0     |     empty       |     empty        |

    The right range always ends one before postEnd: for the root 3, the
    right subtree's postorder is [1, 3] (15, 7, 20) - position 4 is the root
    itself. Passing postEnd there would hand the root's own value (3) to the
    right subtree as ITS root, and the recursion would never shrink.

    The third main() case, inorder = [1, 2, 3], postorder = [3, 2, 1], is a
    chain going right, where every call has a non-empty right subtree:
      root 1 (inRoot 0, leftSize 0) -> right = helper(1, 2, 0, 1)
      root 2 (inRoot 1, leftSize 0) -> right = helper(2, 2, 0, 0)
      root 3 -> [1, null, 2, null, 3].

    Step count backing O(n):
      each of the n postorder values is read exactly once and turned into
      one node, with one O(1) hash lookup; the n + 1 calls on empty ranges do
      constant work each.
*/
