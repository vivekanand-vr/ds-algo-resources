#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 144) Given the root of a binary tree, return the preorder
//    traversal of its nodes' values (Root, Left, Right) using only O(1) extra
//    space: no recursion and no stack. The tree must be left exactly as it
//    was found.
//
// Example:
//          1
//         / \  //
//        2   3
//       / \   \  //
//      4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [1, 2, 4, 5, 3, 6]
//
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 2, 3]
//
// root = []  ->  []

/*
    Approach: Morris traversal - the same threads as inorder, but record on the FIRST arrival

    - Morris traversal threads each node's inorder predecessor (the rightmost
      node of its left subtree) back to the node, so the traversal can return
      from a finished left subtree without a stack. See 09-morris_inorder_
      traversal for the full explanation of the threads.
    - Preorder is Root, Left, Right: a node must be recorded BEFORE its left
      subtree. A node that has a left child is reached twice - once on the way
      into the left subtree, once more through the thread when that subtree is
      finished. So record it on the FIRST arrival, the moment the thread is
      created. (Inorder records it on the second arrival instead.)
    - At the current node `curr`:
        1. No left child: record curr and move right. (This right move may
           follow a thread back up to an ancestor, which was recorded earlier.)
        2. Has a left child: find the predecessor `pred`, the rightmost node of
           the left subtree, stopping early if its right pointer leads back to
           curr.
             - pred->right is null: first arrival. Create the thread
               pred->right = curr, RECORD curr now, and go left.
             - pred->right is curr: second arrival. The left subtree is done,
               so remove the thread (pred->right = null) and go right. curr
               was already recorded and is not recorded again.
    - Every thread is removed on the second arrival, so the tree ends up exactly
      as it started.
    - The cost is O(n) for the same reason as the inorder version: each edge is
      walked a constant number of times.
    - Alternative (not applied here): the iterative stack version (05) and the
      recursive version (02) are simpler, and cost O(h) extra space.

    Algorithm Steps
    ----------------
    1. curr = root.
    2. While curr is not null:
         a. If curr has no left child: record curr->val; curr = curr->right.
         b. Otherwise pred = curr->left; while pred->right exists and is not
            curr, pred = pred->right.
              - if pred->right is null: pred->right = curr (thread);
                record curr->val; curr = curr->left.
              - else (pred->right == curr): pred->right = null (remove the
                thread); curr = curr->right.
    3. Return the result.

    Time Complexity: O(n) - every edge is walked a constant number of times
    Space Complexity: O(1) - only a few pointers (the output vector is not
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
  TreeNode* curr = root;

  while (curr) {
    if (!curr->left) {
      result.push_back(curr->val);  // no left subtree: record it and move on
      curr = curr->right;           // may follow a thread back up to an ancestor
    } else {
      // the predecessor: the rightmost node of the left subtree
      TreeNode* pred = curr->left;
      while (pred->right && pred->right != curr) pred = pred->right;

      if (!pred->right) {
        pred->right = curr;           // first arrival: thread back to curr
        result.push_back(curr->val);  // preorder: record the node BEFORE its left subtree
        curr = curr->left;
      } else {
        pred->right = nullptr;  // second arrival: the left subtree is done, remove the thread
        curr = curr->right;     // curr was already recorded
      }
    }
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
  // root = [1, 2, 3, 4, 5, null, 6]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->left->left = new TreeNode(4);
  root->left->right = new TreeNode(5);
  root->right->right = new TreeNode(6);
  cout << "root = [1, 2, 3, 4, 5, null, 6]" << endl;
  cout << "preorder  : ";
  printVector(preorderTraversal(root));  // [1, 2, 4, 5, 3, 6]
  cout << "run again : ";
  printVector(preorderTraversal(root));  // same: the tree was restored
  freeTree(root);

  // root = [1, null, 2, 3]
  root = new TreeNode(1);
  root->right = new TreeNode(2);
  root->right->left = new TreeNode(3);
  cout << "\nroot = [1, null, 2, 3]" << endl;
  cout << "preorder  : ";
  printVector(preorderTraversal(root));  // [1, 2, 3]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "preorder  : ";
  printVector(preorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (answer = [1, 2, 4, 5, 3, 6])
    ==========================================================================

              1
             / \
            2   3
           / \   \
          4   5   6

    Tracked state:
      curr   - the node being processed
      pred   - the rightmost node of curr's left subtree (the predecessor)
      result - values recorded so far
      thread - a temporary right pointer from a predecessor back to a node;
               written pred -> node

    Initial state: curr = 1, result = [], no threads

    --------------------------------------------------------------------------
    curr = 1   has left child 2; pred: 2 -> 5 (5 has no right child) = 5
               5->right is null -> create thread 5 -> 1
               record 1                                   result = [1]
               curr = 2
    curr = 2   has left child 4; pred = 4 (no right child)
               4->right is null -> create thread 4 -> 2
               record 2                                   result = [1, 2]
               curr = 4
    curr = 4   no left child -> record 4                  result = [1, 2, 4]
               curr = 4->right = 2 (follows the thread)
    curr = 2   has left child 4; pred = 4, and 4->right == 2 -> thread exists
               remove thread 4 -> 2 (2 is NOT recorded again)
               curr = 2->right = 5
    curr = 5   no left child -> record 5                  result = [1, 2, 4, 5]
               curr = 5->right = 1 (follows the thread)
    curr = 1   has left child 2; pred: 2 -> 5, and 5->right == 1 -> thread exists
               remove thread 5 -> 1 (1 is NOT recorded again)
               curr = 1->right = 3
    curr = 3   no left child -> record 3                  result = [1, 2, 4, 5, 3]
               curr = 3->right = 6
    curr = 6   no left child -> record 6                  result = [1, 2, 4, 5, 3, 6]
               curr = 6->right = null -> loop ends
    --------------------------------------------------------------------------
    RETURN [1, 2, 4, 5, 3, 6]   (every thread was removed: the tree is unchanged)

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | has left? | pred | action                              | recorded |
    |------|-----------|------|-------------------------------------|----------|
    |  1   |    yes    |  5   | thread 5 -> 1, record, go left      |    1     |
    |  2   |    yes    |  4   | thread 4 -> 2, record, go left      |    2     |
    |  4   |    no     |  -   | record, go right (thread to 2)      |    4     |
    |  2   |    yes    |  4   | remove thread, go right             |    -     |
    |  5   |    no     |  -   | record, go right (thread to 1)      |    5     |
    |  1   |    yes    |  5   | remove thread, go right             |    -     |
    |  3   |    no     |  -   | record, go right                    |    3     |
    |  6   |    no     |  -   | record, go right (null)             |    6     |

    The only difference from the inorder version is WHEN a node with a left
    child is recorded: here at the first visit (when the thread is created),
    there at the second (when the thread is removed). The traversal path, the
    threads and the restoration are identical.

    The second main() case, root = [1, null, 2, 3]:
      1 has no left child -> record 1, go right to 2
      2 has left child 3; pred = 3 -> thread 3 -> 2, record 2, go left
      3 has no left child -> record 3, go right (thread) to 2
      2: pred = 3 and 3->right == 2 -> remove the thread, go right (null)
      -> [1, 2, 3]

    Step count backing O(n):
      each node is entered at most twice, and all the predecessor walks
      together cost O(n), because every edge belongs to at most two of them.
*/
