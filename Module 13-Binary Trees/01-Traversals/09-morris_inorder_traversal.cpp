#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 94) Given the root of a binary tree, return the inorder
//    traversal of its nodes' values (Left, Root, Right) using only O(1)
//    extra space: no recursion and no stack. The tree must be left exactly as
//    it was found.
//
// Example:
//          1
//         / \  //
//        2   3
//       / \   \  //
//      4   5   6
// root = [1, 2, 3, 4, 5, null, 6]  ->  [4, 2, 5, 1, 3, 6]
//
//         1
//          \  //
//           2
//          /
//         3
// root = [1, null, 2, 3]  ->  [1, 3, 2]
//
// root = []  ->  []

/*
    Approach: Morris traversal - temporarily thread each node's inorder predecessor to it

    - Recursion and the explicit stack both exist to remember where to go back
      to after finishing a left subtree. Morris traversal stores that
      "way back" inside the tree itself, in links that are normally null,
      and removes it again afterwards.
    - The inorder PREDECESSOR of a node that has a left child is the
      rightmost node of its left subtree: it is the last node visited before
      the node itself. Its right pointer is null. Make it point back to the
      node - a THREAD. When the traversal finishes the left subtree, it
      follows the thread right back to the node.
    - At the current node `curr`:
        1. No left child: nothing comes before curr in its own subtree, so
           record curr and move right. (This right move may follow a thread
           back up to an ancestor.)
        2. Has a left child: find the predecessor `pred` (go to the left child,
           then right as far as possible, stopping if the pointer leads back
           to curr).
             - pred->right is null: no thread yet. This is the FIRST arrival
               at curr. Create the thread pred->right = curr, and go left to
               process the left subtree. curr is NOT recorded yet - its left
               subtree comes first.
             - pred->right is curr: the thread exists, so the left subtree is
               finished and this is the SECOND arrival. Remove the thread
               (set pred->right back to null), record curr, and go right.
    - Recording curr on the SECOND arrival (case 2b) or when it has no left
      child (case 1) is exactly "left subtree first, then the node": inorder.
    - Every thread is removed on the second arrival, so the tree ends up
      exactly as it started.
    - Each edge is walked a constant number of times (finding a predecessor
      costs the length of a right spine, and each spine is walked at most
      twice - once to create the thread, once to find it again), so the total
      is O(n), not O(n * h).
    - While the traversal runs, the tree contains cycles, so it must not be
      read concurrently, and an exception half-way would leave threads in
      place.
    - Alternative (not applied here): the iterative stack version (06) and the
      recursive version (03) are simpler, and cost O(h) extra space.

    Algorithm Steps
    ----------------
    1. curr = root.
    2. While curr is not null:
         a. If curr has no left child: record curr->val; curr = curr->right.
         b. Otherwise pred = curr->left; while pred->right exists and is not
            curr, pred = pred->right.
              - if pred->right is null: pred->right = curr (thread);
                curr = curr->left.
              - else (pred->right == curr): pred->right = null (remove the
                thread); record curr->val; curr = curr->right.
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

vector<int> inorderTraversal(TreeNode* root) {
  vector<int> result;
  TreeNode* curr = root;

  while (curr) {
    if (!curr->left) {
      result.push_back(curr->val);  // nothing on the left: this is the next value
      curr = curr->right;           // may follow a thread back up to an ancestor
    } else {
      // the predecessor: the rightmost node of the left subtree
      TreeNode* pred = curr->left;
      while (pred->right && pred->right != curr) pred = pred->right;

      if (!pred->right) {
        pred->right = curr;  // first arrival: thread back to curr, then do the left subtree
        curr = curr->left;
      } else {
        pred->right = nullptr;        // second arrival: the left subtree is done, remove the thread
        result.push_back(curr->val);  // inorder: record the node AFTER its left subtree
        curr = curr->right;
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
  cout << "inorder   : ";
  printVector(inorderTraversal(root));  // [4, 2, 5, 1, 3, 6]
  cout << "run again : ";
  printVector(inorderTraversal(root));  // same: the tree was restored
  freeTree(root);

  // root = [1, null, 2, 3]
  root = new TreeNode(1);
  root->right = new TreeNode(2);
  root->right->left = new TreeNode(3);
  cout << "\nroot = [1, null, 2, 3]" << endl;
  cout << "inorder   : ";
  printVector(inorderTraversal(root));  // [1, 3, 2]
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "inorder   : ";
  printVector(inorderTraversal(nullptr));  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, 4, 5, null, 6]   (answer = [4, 2, 5, 1, 3, 6])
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
               5->right is null -> create thread 5 -> 1; curr = 2
    curr = 2   has left child 4; pred = 4 (no right child)
               4->right is null -> create thread 4 -> 2; curr = 4
    curr = 4   no left child -> record 4                  result = [4]
               curr = 4->right = 2 (follows the thread)
    curr = 2   has left child 4; pred = 4, and 4->right == 2 -> thread exists
               remove thread 4 -> 2; record 2             result = [4, 2]
               curr = 2->right = 5
    curr = 5   no left child -> record 5                  result = [4, 2, 5]
               curr = 5->right = 1 (follows the thread)
    curr = 1   has left child 2; pred: 2 -> 5, and 5->right == 1 -> thread exists
               remove thread 5 -> 1; record 1             result = [4, 2, 5, 1]
               curr = 1->right = 3
    curr = 3   no left child -> record 3                  result = [4, 2, 5, 1, 3]
               curr = 3->right = 6
    curr = 6   no left child -> record 6                  result = [4, 2, 5, 1, 3, 6]
               curr = 6->right = null -> loop ends
    --------------------------------------------------------------------------
    RETURN [4, 2, 5, 1, 3, 6]   (every thread was removed: the tree is unchanged)

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | has left? | pred | action                         | recorded |
    |------|-----------|------|--------------------------------|----------|
    |  1   |    yes    |  5   | thread 5 -> 1, go left         |    -     |
    |  2   |    yes    |  4   | thread 4 -> 2, go left         |    -     |
    |  4   |    no     |  -   | record, go right (thread to 2) |    4     |
    |  2   |    yes    |  4   | remove thread, record, go right|    2     |
    |  5   |    no     |  -   | record, go right (thread to 1) |    5     |
    |  1   |    yes    |  5   | remove thread, record, go right|    1     |
    |  3   |    no     |  -   | record, go right               |    3     |
    |  6   |    no     |  -   | record, go right (null)        |    6     |

    A node with a left child is visited twice: once to build the thread and
    go left (nothing recorded), and once more, through the thread, to record
    it and go right. A node with no left child is visited once.

    The second main() case, root = [1, null, 2, 3]:
      1 has no left child -> record 1, go right to 2
      2 has left child 3; pred = 3 (no right child) -> thread 3 -> 2, go left
      3 has no left child -> record 3, go right (thread) to 2
      2: pred = 3 and 3->right == 2 -> remove the thread, record 2, go right
      -> [1, 3, 2]

    Step count backing O(n):
      each node is entered at most twice. Walking to the predecessor follows a
      right spine; every edge belongs to at most two such walks (one that
      creates a thread, one that finds it), so all the predecessor walks
      together cost O(n).
*/
