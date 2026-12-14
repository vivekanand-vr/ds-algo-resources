#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 124) A path in a binary tree is a sequence of nodes where
//    each pair of adjacent nodes is connected by an edge, and each node
//    appears at most once. The path does not need to pass through the root,
//    and must contain at least one node. The path sum is the sum of the
//    node values on it. Given the root of a binary tree, return the maximum
//    path sum of any non-empty path.
//
// Example:
//          1
//         / \  //
//        2   3
// root = [1, 2, 3]  ->  6   (path 2 -> 1 -> 3)
//
//          -10
//          /  \  //
//         9   20
//            /  \  //
//           15   7
// root = [-10, 9, 20, null, null, 15, 7]  ->  42   (path 15 -> 20 -> 7)
//
// root = [-3]  ->  -3   (the path must contain at least one node)

/*
    Approach: Best downward "gain" from each node, plus the best bent path

    - Every path has a highest node - the one where it turns. The answer is
      the best, over all nodes, of the best path that turns at that node: it
      uses the node, plus a downward chain into the left subtree, plus a
      downward chain into the right subtree.
          best path at node = node->val + leftGain + rightGain
    - leftGain / rightGain is the best sum of a path that starts at the
      child and only goes DOWN - and it is allowed to be nothing at all. If
      a child's best downward chain is negative, taking it makes the path
      worse, so it is dropped: gain = max(0, childResult).
    - The recursion RETURNS something different from what it maximises. The
      path that continues upward to the parent can use only ONE child (a path
      cannot fork), so a node returns node->val + max(leftGain, rightGain).
      The both-sides sum is used only to update the global answer.
    - The running answer starts at INT_MIN, not 0: if every value is
      negative the correct answer is the largest single node, and a starting
      0 would wrongly report an empty path.
    - Same shape as the diameter problem (03): one postorder pass, one
      reference variable for the answer, a different quantity returned.

    Algorithm Steps
    ----------------
    1. maxGain(node, best): if node is null, return 0.
    2. leftGain = max(0, maxGain(node->left)),
       rightGain = max(0, maxGain(node->right)).
    3. best = max(best, node->val + leftGain + rightGain).
    4. Return node->val + max(leftGain, rightGain).
    5. maxPathSum(root): best = INT_MIN; call maxGain; return best.

    Time Complexity: O(n) - every node is visited exactly once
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

// best downward path sum starting at node; updates `best` with the best path turning here
int maxGain(TreeNode* node, int& best) {
  if (!node) return 0;

  int leftGain = max(0, maxGain(node->left, best));  // a negative chain is not worth taking
  int rightGain = max(0, maxGain(node->right, best));

  best = max(best, node->val + leftGain + rightGain);  // path that bends at this node
  return node->val + max(leftGain, rightGain);         // upward path: only ONE side
}

int maxPathSum(TreeNode* root) {
  if (!root) return 0;

  int best = INT_MIN;  // not 0: an all-negative tree must return its largest node
  maxGain(root, best);
  return best;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [1, 2, 3]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  cout << "root = [1, 2, 3]" << endl;
  cout << "max path sum: " << maxPathSum(root) << endl;  // 6
  freeTree(root);

  // root = [-10, 9, 20, null, null, 15, 7]
  root = new TreeNode(-10);
  root->left = new TreeNode(9);
  root->right = new TreeNode(20);
  root->right->left = new TreeNode(15);
  root->right->right = new TreeNode(7);
  cout << "\nroot = [-10, 9, 20, null, null, 15, 7]" << endl;
  cout << "max path sum: " << maxPathSum(root) << endl;  // 42
  freeTree(root);

  // root = [-3]
  root = new TreeNode(-3);
  cout << "\nroot = [-3]" << endl;
  cout << "max path sum: " << maxPathSum(root) << endl;  // -3
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [-10, 9, 20, null, null, 15, 7]   (n = 5, answer = 42)
    ==========================================================================

            -10
            /  \
           9   20
              /  \
             15   7

    Tracked state:
      maxGain(x) - the recursive call on node x (indent = recursion depth)
      best       - best path sum seen so far (the answer)
      -> g       - the best downward path sum starting at x

    Initial state: best = INT_MIN

    --------------------------------------------------------------------------
    maxGain(-10)
      maxGain(9)
        child gains 0, 0 -> path 9 + 0 + 0 = 9            best = 9
        -> returns 9 + max(0, 0) = 9
      maxGain(20)
        maxGain(15)
          child gains 0, 0 -> path 15                     best = 15
          -> returns 15
        maxGain(7)
          child gains 0, 0 -> path 7                      best = 15 (7 < 15)
          -> returns 7
        child gains 15, 7 -> path 20 + 15 + 7 = 42        best = 42
        -> returns 20 + max(15, 7) = 35
      child gains max(0, 9) = 9 and max(0, 35) = 35
        -> path -10 + 9 + 35 = 34                         best = 42 (34 < 42)
        -> returns -10 + max(9, 35) = 25
    --------------------------------------------------------------------------
    RETURN best = 42

    ==========================================================================
    Summary table
    ==========================================================================

    | node | leftGain | rightGain | path bent here | best after | returns |
    |------|----------|-----------|----------------|------------|---------|
    |  9   |    0     |     0     |       9        |     9      |    9    |
    |  15  |    0     |     0     |      15        |    15      |   15    |
    |  7   |    0     |     0     |       7        |    15      |    7    |
    |  20  |   15     |     7     |      42        |    42      |   35    |
    | -10  |    9     |    35     |      34        |    42      |   25    |

    The winning path 15 -> 20 -> 7 bends at node 20 and never touches the
    root: including -10 (as in the 34-sum path 9 -> -10 -> 20 -> 15) costs
    10 and gains only 9 from the left.

    Why a node returns only ONE side: node 20 returns 35 (20 + 15), not 42
    (20 + 15 + 7). The parent's path comes down into 20 from above, so it
    can continue into just one of 20's children.

    The third main() case, root = [-3]: the single node has gains 0, 0, so
    path = -3, and best starts at INT_MIN -> best = -3. Starting best at 0
    would wrongly return 0 (an empty path).

    Step count backing O(n):
      each node is visited exactly once and does constant work (two max
      calls for the gains, one for the answer, one for the return value).
*/
