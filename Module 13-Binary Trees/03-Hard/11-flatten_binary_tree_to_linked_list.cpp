#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 114) Given the root of a binary tree, flatten the tree into a
//    "linked list":
//    - The "linked list" should use the same TreeNode class where the right
//      child pointer points to the next node in the list and the left child
//      pointer is always null.
//    - The "linked list" should be in the same order as a pre-order traversal
//      of the binary tree.
//
// Example:
//          1
//         / \  //
//        2   5
//       / \   \  //
//      3   4   6
// root = [1, 2, 5, 3, 4, null, 6]  ->  1 -> 2 -> 3 -> 4 -> 5 -> 6
//                                      ([1, null, 2, null, 3, null, 4, null, 5, null, 6])
//
// root = [0]  ->  0
// root = []   ->  []

/*
    Approach: Splice each left subtree in, without extra space (Morris style)

    - In preorder a node comes first, then its whole left subtree, then its
      whole right subtree. So in the list, the node's right subtree must
      follow the LAST node of its left subtree in preorder - and that last
      node is the rightmost node of the left subtree (keep going right).
    - Walk down from the root with curr. When curr has a left child:
        1. prev = curr->left; go right from prev until prev->right is null.
           prev is now the last preorder node of the left subtree.
        2. prev->right = curr->right   (the right subtree hangs after it)
        3. curr->right = curr->left    (the left subtree moves to the right)
        4. curr->left  = nullptr
      Then move curr = curr->right and repeat. A node with no left child is
      already in place, so just move right.
    - Each splice keeps the preorder: curr, then the old left subtree in its
      own order, then the old right subtree. The moved subtree may still have
      left children of its own; curr reaches them later and splices them too.
    - Every node is passed by curr once, and each rightmost walk goes down a
      path that is never walked again from a higher node (it ends with the
      right subtree hung after it), so the total work stays O(n).
    - Alternative (not applied here): recurse in reverse preorder
      (right, left, node) keeping a prev pointer and setting
      node->right = prev, node->left = nullptr. It is shorter but uses O(h)
      stack space.

    Algorithm Steps
    ----------------
    1. curr = root.
    2. While curr is not null:
         a. if curr->left:
              prev = curr->left; while prev->right: prev = prev->right
              prev->right = curr->right
              curr->right = curr->left
              curr->left = nullptr
         b. curr = curr->right

    Time Complexity: O(n) - curr visits each node once and every rightmost
                     walk covers a path at most once overall
    Space Complexity: O(1) - only two pointers; the tree is rewired in place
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

void flatten(TreeNode* root) {
  TreeNode* curr = root;
  while (curr) {
    if (curr->left) {
      TreeNode* prev = curr->left;
      while (prev->right) prev = prev->right;   // last preorder node of the left subtree
      prev->right = curr->right;                // the right subtree follows it
      curr->right = curr->left;                 // the left subtree moves to the right
      curr->left = nullptr;
    }
    curr = curr->right;
  }
}

void freeList(TreeNode* node) {
  while (node) {
    TreeNode* next = node->right;
    delete node;
    node = next;
  }
}

void printList(TreeNode* root) {
  if (!root) {
    cout << "[]" << endl;
    return;
  }
  for (TreeNode* node = root; node; node = node->right) {
    cout << node->val << (node->right ? " -> " : "");
    if (node->left) cout << " (left not null!)";
  }
  cout << endl;
}

int main() {
  // root = [1, 2, 5, 3, 4, null, 6]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(5);
  root->left->left = new TreeNode(3);
  root->left->right = new TreeNode(4);
  root->right->right = new TreeNode(6);
  cout << "root = [1, 2, 5, 3, 4, null, 6]" << endl;
  flatten(root);
  printList(root);  // 1 -> 2 -> 3 -> 4 -> 5 -> 6
  freeList(root);

  // root = [0]
  root = new TreeNode(0);
  cout << "\nroot = [0]" << endl;
  flatten(root);
  printList(root);  // 0
  freeList(root);

  // root = []
  cout << "\nroot = []" << endl;
  flatten(nullptr);
  printList(nullptr);  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 5, 3, 4, null, 6]   (answer = 1 2 3 4 5 6)
    ==========================================================================

            1
           / \
          2   5
         / \   \
        3   4   6

    Tracked state:
      curr - the node being fixed
      prev - the rightmost node of curr's left subtree

    --------------------------------------------------------------------------
    curr = 1: left child 2
      prev: 2 -> 4 (4 has no right child)
      4->right = 5          (the right subtree 5 -> 6 hangs after 4)
      1->right = 2, 1->left = null

            1
             \
              2
             / \
            3   4
                 \
                  5
                   \
                    6

    curr = 2: left child 3
      prev = 3 (no right child)
      3->right = 4, 2->right = 3, 2->left = null

            1 -> 2 -> 3 -> 4 -> 5 -> 6   (all along right pointers)

    curr = 3: no left child, move right
    curr = 4: no left child, move right
    curr = 5: no left child, move right
    curr = 6: no left child, move right
    curr = null: stop
    --------------------------------------------------------------------------
    RESULT 1 -> 2 -> 3 -> 4 -> 5 -> 6

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | left? | prev | rewiring                                  |
    |------|-------|------|-------------------------------------------|
    |  1   |  2    |  4   | 4->right = 5, 1->right = 2, 1->left = null |
    |  2   |  3    |  3   | 3->right = 4, 2->right = 3, 2->left = null |
    |  3   |  -    |  -   | move right                                |
    |  4   |  -    |  -   | move right                                |
    |  5   |  -    |  -   | move right                                |
    |  6   |  -    |  -   | move right                                |

    Edge cases
    - empty tree: curr starts null, nothing happens.
    - a tree that only goes right: no node has a left child, nothing changes.
    - a tree that only goes left: each node moves its left child to the
      right in turn, giving the same values top to bottom.
*/
