#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 653) Given the root of a binary search tree and an integer k,
//    return true if there exist two DIFFERENT nodes in the tree whose values
//    add up to k, and false otherwise.
//
// Example:
//          5
//         / \  //
//        3   6
//       / \   \  //
//      2   4   7
// root = [5, 3, 6, 2, 4, null, 7], k = 9   ->  true    (2 + 7, 3 + 6 or 4 + 5)
// root = [5, 3, 6, 2, 4, null, 7], k = 28  ->  false
//
// root = [2, 1, 3], k = 4  ->  true    (1 + 3)
// root = [1], k = 2        ->  false   (1 + 1 would use the same node twice)

/*
    Approach: Traverse the tree with a hash set of the values seen so far

    - This is Two Sum on a tree. For a node with value v, a partner exists if
      some OTHER node holds k - v. Keep a set of the values of the nodes
      already visited; then "is there a partner among the earlier nodes?" is
      one hash lookup for k - v.
    - At each node: first look up k - v in the set; if it is there, a pair is
      found. Otherwise insert v, and continue into the left and right subtrees.
    - The lookup happens BEFORE the insert, so a node is never matched with
      itself. This is why [1] with k = 2 is false: when 1 is visited, the set
      is still empty, and 1 is added only afterwards.
    - Every pair (a, b) is found when the LATER of the two nodes is visited,
      because the earlier one is already in the set by then. So no pair is
      missed, whatever the traversal order.
    - The set is shared by all the recursive calls, so it is passed by
      reference.
    - This does not use the BST ordering at all - it works on any binary tree.
      That is what keeps it short and simple.
    - Alternative (not applied here): use the ordering. Two pointers on the
      sorted values - one walking up from the smallest, one walking down from
      the largest, moved with two stack-based BST iterators - need only O(h)
      extra space instead of O(n), at the price of more code.

    Algorithm Steps
    ----------------
    1. hasPair(node, k, seen): if node is null, return false.
    2. If k - node->val is in seen, return true.
    3. Insert node->val into seen.
    4. Return hasPair(node->left, ...) || hasPair(node->right, ...).
    5. findTarget(root, k): create an empty set seen and return
       hasPair(root, k, seen).

    Time Complexity: O(n) - every node is visited at most once, with an
                     average O(1) hash lookup and insert, and the walk stops
                     as soon as a pair is found
    Space Complexity: O(n) - the set can hold every value; the recursion adds
                      O(h) stack frames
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

bool hasPair(TreeNode* node, int k, unordered_set<int>& seen) {
  if (!node) return false;

  if (seen.count(k - node->val)) return true;  // an earlier node is the partner
  seen.insert(node->val);                       // insert AFTER the lookup: never pair a node with itself

  return hasPair(node->left, k, seen) || hasPair(node->right, k, seen);
}

bool findTarget(TreeNode* root, int k) {
  unordered_set<int> seen;
  return hasPair(root, k, seen);
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [5, 3, 6, 2, 4, null, 7]
  TreeNode* root = new TreeNode(5);
  root->left = new TreeNode(3);
  root->right = new TreeNode(6);
  root->left->left = new TreeNode(2);
  root->left->right = new TreeNode(4);
  root->right->right = new TreeNode(7);
  cout << "root = [5, 3, 6, 2, 4, null, 7]" << endl;
  cout << "k = 9 : " << (findTarget(root, 9) ? "true" : "false") << endl;    // true
  cout << "k = 28: " << (findTarget(root, 28) ? "true" : "false") << endl;   // false
  freeTree(root);

  // root = [2, 1, 3], k = 4
  root = new TreeNode(2);
  root->left = new TreeNode(1);
  root->right = new TreeNode(3);
  cout << "\nroot = [2, 1, 3]" << endl;
  cout << "k = 4 : " << (findTarget(root, 4) ? "true" : "false") << endl;    // true
  freeTree(root);

  // root = [1], k = 2
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  cout << "k = 2 : " << (findTarget(root, 2) ? "true" : "false") << endl;    // false
  freeTree(root);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 3, 6, 2, 4, null, 7], k = 9   (answer = true)
    ==========================================================================

            5
           / \
          3   6
         / \   \
        2   4   7

    Tracked state:
      hasPair(x) - the recursive call on node x (indent = recursion depth)
      seen       - values of the nodes visited so far

    Initial state: seen = {}

    --------------------------------------------------------------------------
    hasPair(5)
      need 9 - 5 = 4: in seen? no       insert 5     seen = {5}
      hasPair(3)
        need 9 - 3 = 6: in seen? no     insert 3     seen = {5, 3}
        hasPair(2)
          need 9 - 2 = 7: in seen? no   insert 2     seen = {5, 3, 2}
          hasPair(null) -> false
          hasPair(null) -> false
          -> false
        hasPair(4)
          need 9 - 4 = 5: in seen? YES -> return true      (4 + 5 = 9)
        -> true
      -> true
    --------------------------------------------------------------------------
    RETURN true

    ==========================================================================
    Summary table
    ==========================================================================

    | node | need (9 - node) | in seen? | seen after       |
    |------|-----------------|----------|------------------|
    |  5   |        4        |    no    | {5}              |
    |  3   |        6        |    no    | {5, 3}           |
    |  2   |        7        |    no    | {5, 3, 2}        |
    |  4   |        5        |   YES    | stop -> true     |

    The pair found is 4 + 5. Nodes 6 and 7 were never visited: the walk stops
    at the first match, and the right subtree of 5 was still unexplored.

    The third main() case, root = [1], k = 2: at node 1 the lookup asks for
    2 - 1 = 1, but the set is still empty (1 is inserted only afterwards),
    so the answer is false. Inserting first would have matched the node with
    itself.

    The second case, root = [2, 1, 3], k = 4: node 2 needs 2 (not seen yet,
    insert 2); node 1 needs 3 (no, insert 1); node 3 needs 1 -> found -> true.

    Step count backing O(n):
      each node makes one call and does one hash lookup and one insert;
      the walk visits each node at most once.
*/
