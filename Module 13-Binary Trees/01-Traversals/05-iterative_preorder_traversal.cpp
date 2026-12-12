#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 144) Given the root of a binary tree, return the preorder
//    traversal of its nodes' values (Root, Left, Right) WITHOUT recursion -
//    use an explicit stack instead.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 2, 3]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [1, 2, 4, 5, 3, 6]
//
// root = []  ->  []

/*
    Approach: Explicit stack - push the RIGHT child first, then the LEFT

    - The recursive version relies on the call stack to remember "what is
      still to do". Here the stack is explicit: it holds the nodes that are
      waiting to be visited.
    - Preorder is Root, Left, Right. So pop a node, record it immediately,
      then schedule its two children. Of the two, the LEFT subtree must be
      finished before the RIGHT one starts, and a stack hands back the most
      recently pushed item first - so push RIGHT first and LEFT second, and
      the left child is popped next.
    - Nothing needs to be remembered about a node after it is popped: it is
      recorded straight away and its children are on the stack. That is why
      preorder is the simplest of the three iterative traversals.
    - The right child pushed earlier stays underneath while the whole left
      subtree is processed above it, exactly like the pending call frame in
      the recursive version.
    - Null children are never pushed, so the loop needs no null check when
      it pops. An empty tree is handled by never starting the loop.
    - The stack holds at most one pending right sibling per level on the
      current path, plus the nodes about to be popped, so its size is
      bounded by the tree height (plus one).

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push root onto the stack.
    3. While the stack is not empty:
         a. Pop the top node.
         b. Append its value.
         c. If it has a right child, push it.
         d. If it has a left child, push it.
    4. Return the result.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(h) - the stack holds at most about h nodes, where h
                      is the height of the tree: O(log n) for a balanced
                      tree, O(n) for a chain (the O(n) output vector is not
                      counted)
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

vector<int> preorderTraversal(TreeNode* root) {
  vector<int> result;
  if (!root) return result;

  stack<TreeNode*> stk;  // nodes waiting to be visited; top = next to visit
  stk.push(root);

  while (!stk.empty()) {
    TreeNode* node = stk.top();
    stk.pop();
    result.push_back(node->val);  // record on the way OUT of the stack

    // right first, so the LEFT child is on top and is popped next
    if (node->right) stk.push(node->right);
    if (node->left) stk.push(node->left);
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
  // root = [1, null, 2, 3]
  TreeNode* root = new TreeNode(1);
  root->right = new TreeNode(2);
  root->right->left = new TreeNode(3);
  cout << "root = [1, null, 2, 3]" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(root));  // [1, 2, 3]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(root));  // [1, 2, 4, 5, 3, 6]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "preorder: ";
  printVector(preorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [1, 2, 4, 5, 3, 6])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      stk    - nodes waiting to be visited; written bottom -> top, so the
               LAST item is the next one popped
      result - values recorded so far

    Initial state: stk = [1], result = []

    --------------------------------------------------------------------------
    pop 1      record 1                          result = [1]
               push right 3, push left 2         stk = [3, 2]

    pop 2      record 2                          result = [1, 2]
               push right 5, push left 4         stk = [3, 5, 4]

    pop 4      record 4                          result = [1, 2, 4]
               no children                       stk = [3, 5]

    pop 5      record 5                          result = [1, 2, 4, 5]
               no children                       stk = [3]

    pop 3      record 3                          result = [1, 2, 4, 5, 3]
               no left child; push right 6       stk = [6]

    pop 6      record 6                          result = [1, 2, 4, 5, 3, 6]
               no children                       stk = []
    --------------------------------------------------------------------------
    Stack empty -> RETURN [1, 2, 4, 5, 3, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | pop | recorded | pushed (right, left) | stack after | result after       |
    |-----|----------|----------------------|-------------|--------------------|
    |  1  |    1     |        3, 2          | [3, 2]      | [1]                |
    |  2  |    2     |        5, 4          | [3, 5, 4]   | [1, 2]             |
    |  4  |    4     |          -           | [3, 5]      | [1, 2, 4]          |
    |  5  |    5     |          -           | [3]         | [1, 2, 4, 5]       |
    |  3  |    3     |        6 (right)     | [6]         | [1, 2, 4, 5, 3]    |
    |  6  |    6     |          -           | []          | [1, 2, 4, 5, 3, 6] |

    Node 3 was pushed while processing 1 and then sat at the bottom of the
    stack for the whole time the left subtree (2, 4, 5) was handled - the
    explicit-stack version of the recursive call "waiting" in its frame.

    The first main() case, root = [1, null, 2, 3], is lopsided:
      pop 1: record 1; no left, push right 2       stk = [2]
      pop 2: record 2; push left 3                 stk = [3]
      pop 3: record 3                              stk = []
      -> [1, 2, 3]. The stack never holds more than one node here.

    Step count backing O(n):
      every node enters the stack exactly once (pushed by its parent, or as
      the root) and leaves it exactly once, so the loop body runs n times
      with constant work each.
*/
