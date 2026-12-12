#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 145) Given the root of a binary tree, return the postorder
//    traversal of its nodes' values (Left, Right, Root) WITHOUT recursion -
//    use an explicit stack instead.
//
// Example:
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [3, 2, 1]
//
//           1
//          / \  //
//         2   3
//        / \   \  //
//       4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [4, 5, 2, 6, 3, 1]
//
// root = []  ->  []

/*
    Approach: Reverse of a modified preorder (Root, Right, Left)

    - Postorder (Left, Right, Root) is hard to do directly with a stack: a
      node can only be recorded after BOTH subtrees, so it has to be
      revisited twice - once on the way down and once after its children -
      and the code must remember which visit this is.
    - Look at the order backwards: reversing "Left, Right, Root" gives
      "Root, Right, Left". That is just a preorder where the RIGHT subtree
      is visited before the LEFT - and preorder is the easy one.
    - So run the iterative preorder from the previous problem, but push the
      LEFT child first and the RIGHT child second (the right is then popped
      first), recording each node as it is popped. This produces Root, Right,
      Left. Reverse the result and it becomes Left, Right, Root.
    - Why the reverse is correct at every level, not just at the root: in
      the reversed list every node still comes after both of its subtrees,
      because in the Root-Right-Left list every node came BEFORE both of
      them.
    - The stack never needs to remember anything about a popped node, so the
      code stays as simple as the preorder one; the only extra step is one
      std::reverse at the end.
    - Alternative (not applied here): a single stack that walks down the left
      spine and keeps a `lastVisited` pointer, so a node is recorded only when
      its right child is null or was the one just recorded. No reversal, but
      noticeably harder to get right.

    Algorithm Steps
    ----------------
    1. If root is null, return an empty result.
    2. Push root onto the stack.
    3. While the stack is not empty:
         a. Pop the top node and append its value.
         b. If it has a left child, push it.
         c. If it has a right child, push it.
    4. Reverse the result and return it.

    Time Complexity: O(n) - every node is pushed once and popped once; the
                     final reverse is O(n) too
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

vector<int> postorderTraversal(TreeNode* root) {
  vector<int> result;
  if (!root) return result;

  stack<TreeNode*> stk;
  stk.push(root);

  // collects Root, Right, Left
  while (!stk.empty()) {
    TreeNode* node = stk.top();
    stk.pop();
    result.push_back(node->val);

    // left first, so the RIGHT child is on top and is popped next
    if (node->left) stk.push(node->left);
    if (node->right) stk.push(node->right);
  }

  reverse(result.begin(), result.end());  // Root, Right, Left -> Left, Right, Root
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
  cout << "postorder: ";
  printVector(postorderTraversal(root));  // [3, 2, 1]
  freeTree(root);

  // root = [1, 2, 3, 4, 5, null, 6]
  root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "\nroot = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "postorder: ";
  printVector(postorderTraversal(root));  // [4, 5, 2, 6, 3, 1]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "postorder: ";
  printVector(postorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (n = 6, answer = [4, 5, 2, 6, 3, 1])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      stk    - nodes waiting to be visited; written bottom -> top, so the
               LAST item is the next one popped
      result - values recorded so far, in Root, Right, Left order

    Initial state: stk = [1], result = []

    --------------------------------------------------------------------------
    pop 1      record 1                          result = [1]
               push left 2, push right 3         stk = [2, 3]

    pop 3      record 3                          result = [1, 3]
               no left child; push right 6       stk = [2, 6]

    pop 6      record 6                          result = [1, 3, 6]
               no children                       stk = [2]

    pop 2      record 2                          result = [1, 3, 6, 2]
               push left 4, push right 5         stk = [4, 5]

    pop 5      record 5                          result = [1, 3, 6, 2, 5]
               no children                       stk = [4]

    pop 4      record 4                          result = [1, 3, 6, 2, 5, 4]
               no children                       stk = []
    --------------------------------------------------------------------------
    Stack empty. result = [1, 3, 6, 2, 5, 4]   (Root, Right, Left)
    reverse                                      [4, 5, 2, 6, 3, 1]
    RETURN [4, 5, 2, 6, 3, 1]

    ==========================================================================
    Summary table
    ==========================================================================

    | pop | recorded (R,R,L order) | pushed (left, right) | stack after |
    |-----|------------------------|----------------------|-------------|
    |  1  | [1]                    |        2, 3          | [2, 3]      |
    |  3  | [1, 3]                 |        6 (right)     | [2, 6]      |
    |  6  | [1, 3, 6]              |          -           | [2]         |
    |  2  | [1, 3, 6, 2]           |        4, 5          | [4, 5]      |
    |  5  | [1, 3, 6, 2, 5]        |          -           | [4]         |
    |  4  | [1, 3, 6, 2, 5, 4]     |          -           | []          |

    The list before the reverse is a preorder that visits RIGHT before LEFT:
    root 1, then the right subtree (3, 6), then the left subtree (2, 5, 4).
    Flipping it puts every node after both of its subtrees: 4, 5 before 2;
    6 before 3; and 1 last.

    The first main() case, root = [1, null, 2, 3], is lopsided:
      pop 1: record 1; push right 2                stk = [2]
      pop 2: record 2; push left 3                 stk = [3]
      pop 3: record 3                              stk = []
      result [1, 2, 3] -> reverse -> [3, 2, 1].

    Step count backing O(n):
      every node enters the stack exactly once and leaves it exactly once,
      so the loop body runs n times with constant work each; the reverse
      adds one more linear pass.
*/
