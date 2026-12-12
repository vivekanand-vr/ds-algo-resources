#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary search tree (BST) and an integer x, find the
// ceil of x: the smallest value in the BST that is greater than or equal to x.
// If no such value exists, return -1.
//
// Example:
// BST (inserted in this order: 8, 3, 10, 1, 6, 14, 4, 7, 13)
//
//             8
//           /   \
//          3     10
//         / \      \
//        1   6      14
//           / \    /
//          4   7  13
//
// x = 5   ->  6    (5 is absent, 6 is the smallest value above it)
// x = 8   ->  8    (x itself is present)
// x = 11  ->  13   (11 and 12 are absent; 13 is the next value up)
// x = 15  ->  -1   (nothing is >= 15)

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

/*
    Approach: Walk down one path, remembering the best candidate so far

    - The ceil is the smallest value >= x. Every node with val >= x is a
      candidate, and the answer is the smallest candidate.
    - At a node with val < x, the node and its whole left subtree are too
      small, so the answer can only be in the right subtree: go right.
    - At a node with val > x, this node is a candidate, and anything better
      (smaller, but still >= x) can only be in its left subtree: save the
      node as the candidate and go left. Candidates found later are deeper
      and smaller, so each new one replaces the previous.
    - At a node with val == x, x itself is the smallest possible answer: stop
      and return it.
    - If the path falls off the tree, the last saved candidate is the ceil. It
      is still -1 if no node ever had val > x, i.e. every value is below x.
    - The earlier attempt looked up only x and x + 1 with searchBST. That
      assumes the next value up is exactly x + 1, but the ceil can be any
      value above x: for x = 11 the answer is 13, and 11 and 12 are both
      absent, so it wrongly returned -1. The search must be guided by
      comparisons, not by guessing candidate values.
    - It also relied on a searchBST() helper that is not in this file, so the
      file could not compile on its own.

    Algorithm Steps
    ----------------
    1. Set ceilVal = -1 and curr = root.
    2. While curr is not nullptr:
         if curr->val == x, return x;
         if curr->val < x, move to curr->right (too small, discard left);
         otherwise set ceilVal = curr->val and move to curr->left.
    3. Return ceilVal.

    Time Complexity: O(h) - one node per level on a single path; h = log n for
                     a balanced tree, n for a skewed one.
    Space Complexity: O(1) - two variables, no recursion.
*/
int findCeil(TreeNode* root, int x) {
    int ceilVal = -1;  // best candidate so far; -1 means none found yet
    TreeNode* curr = root;

    while (curr != nullptr) {
        if (curr->val == x) {
            return x;  // x itself is the smallest value >= x
        }

        if (curr->val < x) {
            curr = curr->right;  // too small, and so is its whole left subtree
        } else {
            ceilVal = curr->val;  // valid candidate; look left for a smaller one
            curr = curr->left;
        }
    }

    return ceilVal;
}

// ---------------- helpers for main() ----------------

TreeNode* insertBST(TreeNode* root, int value) {
    if (root == nullptr) return new TreeNode(value);

    TreeNode* curr = root;
    while (true) {
        if (value < curr->val) {
            if (curr->left == nullptr) { curr->left = new TreeNode(value); break; }
            curr = curr->left;
        } else {
            if (curr->right == nullptr) { curr->right = new TreeNode(value); break; }
            curr = curr->right;
        }
    }
    return root;
}

void deleteTree(TreeNode* root) {
    if (root == nullptr) return;
    deleteTree(root->left);
    deleteTree(root->right);
    delete root;
}

int main() {
    TreeNode* root = nullptr;
    for (int value : {8, 3, 10, 1, 6, 14, 4, 7, 13}) {
        root = insertBST(root, value);
    }

    for (int x : {5, 8, 11, 15, 0}) {
        cout << "Ceil of " << x << ": " << findCeil(root, x) << endl;
    }

    deleteTree(root);
    return 0;
}

/*
    ==========================================================================
    DRY RUN: the BST above, x = 11   (answer = 13)
    ==========================================================================

                 8
               /   \
              3     10
             / \      \
            1   6      14
               / \    /
              4   7  13

    Tracked state:
      curr    - the node being examined
      ceilVal - smallest value seen so far that is >= x   (starts at -1)

    Initial state: curr = 8, ceilVal = -1

    --------------------------------------------------------------------------
    curr = 8
      8 < 11            -> too small, discard its left subtree
      curr = 10                                    ceilVal = -1

    curr = 10
      10 < 11           -> too small
      curr = 14                                    ceilVal = -1

    curr = 14
      14 > 11           -> candidate; look left for something smaller
      ceilVal = 14, curr = 13

    curr = 13
      13 > 11           -> better candidate (13 < 14)
      ceilVal = 13, curr = nullptr (13 has no left child)

    curr == nullptr -> stop
    --------------------------------------------------------------------------
    RETURN 13

    ==========================================================================
    DRY RUN 2: x = 5   (answer = 6)
    ==========================================================================

    curr = 8 : 8 > 5   -> ceilVal = 8, go left  -> curr = 3
    curr = 3 : 3 < 5   -> go right              -> curr = 6
    curr = 6 : 6 > 5   -> ceilVal = 6, go left  -> curr = 4
    curr = 4 : 4 < 5   -> go right              -> curr = nullptr
    RETURN 6

    ==========================================================================
    Summary table
    ==========================================================================

    |  x | path               | ceilVal at end | result |
    |----|--------------------|----------------|--------|
    |  5 | 8 -> 3 -> 6 -> 4   |       6        |    6   |
    |  8 | 8                  |  (exact match) |    8   |
    | 11 | 8 -> 10 -> 14 -> 13|      13        |   13   |
    | 15 | 8 -> 10 -> 14      |      -1        |   -1   |
    |  0 | 8 -> 3 -> 1        |       1        |    1   |

    Why the candidate must be remembered:
      when the walk moves left from a node with val > x, that node may turn
      out to be the answer (x = 5 first saves 8, then 6 replaces it, and a
      tree with no smaller value >= x would keep the saved one). Once the
      walk leaves a node there is no way back up, so the best candidate has
      to be carried along in ceilVal.

    Floor is the mirror image:
      the largest value <= x. Go left when curr->val > x, and when
      curr->val < x save it as the candidate and go right.
*/
