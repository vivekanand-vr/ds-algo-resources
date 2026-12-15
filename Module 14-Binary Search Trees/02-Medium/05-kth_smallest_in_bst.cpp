#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 230) Given the root of a binary search tree (BST) and an
//    integer k, return the kth smallest value (1-indexed) among all the
//    values of the nodes in the tree.
//
// Example:
//        3
//       / \  //
//      1   4
//       \  //
//        2
// root = [3, 1, 4, null, 2], k = 1  ->  1
// root = [3, 1, 4, null, 2], k = 4  ->  4
//
//          5
//         / \  //
//        3   6
//       / \  //
//      2   4
//     /
//    1
// root = [5, 3, 6, 2, 4, null, null, 1], k = 3  ->  3   (sorted: 1, 2, 3, 4, 5, 6)

/*
    Approach: Iterative inorder traversal that stops at the kth node

    - Inorder traversal of a BST visits the values in ascending order. So the
      kth smallest value is simply the kth node an inorder traversal visits.
    - The simple solution collects the whole inorder traversal into a vector
      and returns the element at index k - 1. It is correct but does more
      than needed: it visits all n nodes and stores all n values, even when
      k is small.
    - Better: run the inorder traversal and STOP at the kth node. With an
      explicit stack: walk left as far as possible pushing nodes, pop one
      (that is the next smallest value), count it, and if it is the kth,
      return its value right away; otherwise move to its right child and
      repeat.
    - Counting down k itself avoids a separate counter: decrement k on every
      pop and return when it reaches 0.
    - The stack holds only the current left spine, never more than the
      height of the tree, so the extra space is O(h) instead of O(n). The
      work is O(h + k): O(h) to reach the smallest node, then one step per
      visited node.
    - Alternative (not applied here): the same early-exit with recursion and
      a counter shared by reference; or, if the tree is queried for many
      different k while it is being modified, store the size of every
      subtree in the nodes and descend in O(h) using those sizes.

    Algorithm Steps
    ----------------
    1. curr = root, empty stack.
    2. While curr is not null or the stack is not empty:
         a. While curr is not null: push curr, curr = curr->left.
         b. Pop the top into curr. This is the next smallest value.
         c. k = k - 1. If k == 0, return curr->val.
         d. curr = curr->right.
    3. (Only reached if k > n) return -1.

    Time Complexity: O(h + k) - h steps to reach the smallest node, then one
                     pop per node visited, stopping at the kth; at most O(n)
    Space Complexity: O(h) - the stack holds one left spine of the tree, where
                      h is the height: O(log n) for a balanced tree, O(n) for
                      a chain going left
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

int kthSmallest(TreeNode* root, int k) {
  stack<TreeNode*> stk;  // nodes whose left subtree is being processed
  TreeNode* curr = root;

  while (curr || !stk.empty()) {
    // walk down the left spine; the leftmost node is the smallest
    while (curr) {
      stk.push(curr);
      curr = curr->left;
    }

    curr = stk.top();  // next smallest value in sorted order
    stk.pop();

    if (--k == 0) return curr->val;  // this was the kth node: stop, no need to go on

    curr = curr->right;
  }

  return -1;  // k is larger than the number of nodes
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [3, 1, 4, null, 2]
  TreeNode* root = new TreeNode(3);
  root->left = new TreeNode(1);
  root->right = new TreeNode(4);
  root->left->right = new TreeNode(2);
  cout << "root = [3, 1, 4, null, 2]" << endl;
  cout << "k = 1: " << kthSmallest(root, 1) << endl;  // 1
  cout << "k = 4: " << kthSmallest(root, 4) << endl;  // 4
  freeTree(root);

  // root = [5, 3, 6, 2, 4, null, null, 1]
  root = new TreeNode(5);
  root->left = new TreeNode(3);
  root->right = new TreeNode(6);
  root->left->left = new TreeNode(2);
  root->left->right = new TreeNode(4);
  root->left->left->left = new TreeNode(1);
  cout << "\nroot = [5, 3, 6, 2, 4, null, null, 1]" << endl;
  cout << "k = 3: " << kthSmallest(root, 3) << endl;  // 3
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 3, 6, 2, 4, null, null, 1], k = 3   (answer = 3)
    ==========================================================================

            5
           / \
          3   6
         / \
        2   4
       /
      1

    Inorder (sorted) order: 1, 2, 3, 4, 5, 6 - the 3rd is 3.

    Tracked state:
      curr - the node being descended into (null = fell off the tree)
      stk  - nodes waiting to be counted; written bottom -> top
      k    - how many more nodes are still to be counted

    Initial state: curr = 5, stk = [], k = 3

    --------------------------------------------------------------------------
    descend    push 5, curr = 3 ; push 3, curr = 2 ; push 2, curr = 1 ;
               push 1, curr = null            stk = [5, 3, 2, 1]
    pop 1      this is the 1st smallest       k = 2  (not 0, go on)
               curr = 1's right = null        stk = [5, 3, 2]

    pop 2      this is the 2nd smallest       k = 1  (not 0, go on)
               curr = 2's right = null        stk = [5, 3]

    pop 3      this is the 3rd smallest       k = 0  -> RETURN 3
    --------------------------------------------------------------------------
    RETURN 3  (nodes 4, 5 and 6 were never visited)

    ==========================================================================
    Summary table
    ==========================================================================

    | popped | stack before pop | k after | action                |
    |--------|------------------|---------|-----------------------|
    |   1    | [5, 3, 2, 1]     |    2    | go on, move right     |
    |   2    | [5, 3, 2]        |    1    | go on, move right     |
    |   3    | [5, 3]           |    0    | return 3              |

    The collect-everything version would have visited all six nodes and
    stored six values; this one made three pops and stopped.

    The first main() case, root = [3, 1, 4, null, 2]:
      k = 1: descend pushes 3, then 1; pop 1 -> k = 0 -> return 1.
      k = 4: pop 1 (k = 3), move right to 2: push 2, pop 2 (k = 2), then pop 3
             (k = 1), move right to 4: push 4, pop 4 (k = 0) -> return 4.
      The traversal continues through the right side only as far as it needs to.

    Step count backing O(h + k):
      the first descent costs h pushes; after that every pop (and the pushes
      that go with moving to the right child) accounts for one node of the
      sorted order, and the loop stops after k of them.
*/
