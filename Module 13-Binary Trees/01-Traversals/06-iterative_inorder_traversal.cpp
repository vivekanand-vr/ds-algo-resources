#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 94) Given the root of a binary tree, return the inorder
//    traversal of its nodes' values (Left, Root, Right) WITHOUT recursion -
//    use an explicit stack instead.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 3, 2]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [4, 2, 5, 1, 3, 6]
//
// root = []  ->  []

/*
    Approach: Explicit stack - go left as far as possible, then pop and turn right

    - Inorder is Left, Root, Right: a node may be recorded only after its
      entire left subtree. So starting from any node, the first thing to
      record is the LEFTMOST node below it, and every node passed on the way
      down is still waiting for its turn.
    - Those waiting nodes go on the stack. `curr` walks down the left spine,
      pushing every node it passes, until it falls off the tree (null).
    - Then the top of the stack is the deepest unrecorded node - its left
      subtree is finished (it was empty or already done). Pop it and record
      it, then move to its RIGHT child and repeat: that right subtree gets
      the same treatment (walk its left spine, pop, record, go right).
    - Unlike preorder, a node must stay on the stack until its left subtree
      is done, and it is recorded on the way OUT. That is why it is pushed
      when first reached but recorded only when popped.
    - The loop condition is `curr || !stk.empty()`, not just the stack:
        curr non-null  -> there is a subtree still to descend into
        stack non-empty -> there are nodes waiting to be recorded
      Both can be true or false in any combination mid-run; the traversal is
      finished only when both are exhausted. (Checking only the stack would
      stop immediately at the start, when the stack is still empty.)
    - The stack holds the current left spine plus pending ancestors, so its
      size is bounded by the tree height.

    Algorithm Steps
    ----------------
    1. curr = root, empty stack.
    2. While curr is not null OR the stack is not empty:
         a. While curr is not null: push curr, curr = curr->left.
         b. Pop the top into curr and append its value.
         c. curr = curr->right.
    3. Return the result.

    Time Complexity: O(n) - every node is pushed once and popped once, each
                     with constant work
    Space Complexity: O(h) - the stack holds at most h nodes, where h is the
                      height of the tree: O(log n) for a balanced tree, O(n)
                      for a chain going left (the O(n) output vector is not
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

vector<int> inorderTraversal(TreeNode* root) {
  vector<int> result;
  stack<TreeNode*> stk;  // nodes whose left subtree is being processed
  TreeNode* curr = root;

  while (curr || !stk.empty()) {
    // walk down the left spine; every node passed is still waiting
    while (curr) {
      stk.push(curr);
      curr = curr->left;
    }

    curr = stk.top();  // deepest unrecorded node: its left subtree is done
    stk.pop();
    result.push_back(curr->val);  // record on the way OUT of the stack

    curr = curr->right;  // now process its right subtree the same way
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
  cout << "inorder: ";
  printVector(inorderTraversal(root));  // [1, 3, 2]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "inorder: ";
  printVector(inorderTraversal(root));  // [4, 2, 5, 1, 3, 6]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "inorder: ";
  printVector(inorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [4, 2, 5, 1, 3, 6])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      curr   - the node being descended into (null = fell off the tree)
      stk    - nodes waiting to be recorded; written bottom -> top
      result - values recorded so far

    Initial state: curr = 1, stk = [], result = []

    --------------------------------------------------------------------------
    descend    push 1, curr = 2 ; push 2, curr = 4 ; push 4, curr = null
               stk = [1, 2, 4]
    pop 4      record 4                          result = [4]
               curr = 4's right = null           stk = [1, 2]

    (curr is null, stack not empty -> no descent)
    pop 2      record 2                          result = [4, 2]
               curr = 2's right = 5              stk = [1]

    descend    push 5, curr = 5's left = null    stk = [1, 5]
    pop 5      record 5                          result = [4, 2, 5]
               curr = 5's right = null           stk = [1]

    pop 1      record 1                          result = [4, 2, 5, 1]
               curr = 1's right = 3              stk = []

    descend    push 3, curr = 3's left = null    stk = [3]
    pop 3      record 3                          result = [4, 2, 5, 1, 3]
               curr = 3's right = 6              stk = []

    descend    push 6, curr = 6's left = null    stk = [6]
    pop 6      record 6                          result = [4, 2, 5, 1, 3, 6]
               curr = 6's right = null           stk = []
    --------------------------------------------------------------------------
    curr is null AND stack empty -> RETURN [4, 2, 5, 1, 3, 6]

    ==========================================================================
    Summary table
    ==========================================================================

    | popped | stack before pop | recorded | next curr | result after       |
    |--------|------------------|----------|-----------|--------------------|
    |   4    | [1, 2, 4]        |    4     | null      | [4]                |
    |   2    | [1, 2]           |    2     | 5         | [4, 2]             |
    |   5    | [1, 5]           |    5     | null      | [4, 2, 5]          |
    |   1    | [1]              |    1     | 3         | [4, 2, 5, 1]       |
    |   3    | [3]              |    3     | 6         | [4, 2, 5, 1, 3]    |
    |   6    | [6]              |    6     | null      | [4, 2, 5, 1, 3, 6] |

    Node 1 was pushed first and popped fifth: it waited at the bottom of
    the stack until its entire left subtree (4, 2, 5) was recorded. Every
    node follows the same rule - pushed when first reached, recorded only
    when everything to its left is done.

    The first main() case, root = [1, null, 2, 3], is lopsided:
      curr = 1: push 1, curr = null (no left)   stk = [1]
      pop 1: record 1, curr = 2                 result = [1]
      push 2, curr = 3; push 3, curr = null     stk = [2, 3]
      pop 3: record 3, curr = null              result = [1, 3]
      pop 2: record 2, curr = null              result = [1, 3, 2]
      Node 2 is recorded after its left child 3, as inorder requires.

    Step count backing O(n):
      every node is pushed exactly once (in the descent) and popped exactly
      once, so the pushes, pops and right-moves total O(n) with constant
      work each - the inner while loop does not make it quadratic because
      each of its iterations is one of those n pushes.
*/
