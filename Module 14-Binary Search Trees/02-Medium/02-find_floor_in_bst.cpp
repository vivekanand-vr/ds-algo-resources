#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary search tree (BST) and an integer k, find the
// floor of k: the largest value in the BST that is less than or equal to k.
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
// k = 5   ->  4    (5 is absent, 4 is the largest value below it)
// k = 8   ->  8    (k itself is present)
// k = 11  ->  10   (11 is absent; 10 is the next value down)
// k = 0   ->  -1   (nothing is <= 0)
// k = 20  ->  14   (every value is <= 20, the largest is 14)

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

/*
    Approach: Walk down one path, remembering the best candidate so far

    - The floor is the largest value <= k. Every node with val <= k is a
      candidate, and the answer is the largest candidate.
    - At a node with val > k, the node and its whole right subtree are too
      big, so the answer can only be in the left subtree: go left.
    - At a node with val < k, this node is a candidate, and anything better
      (larger, but still <= k) can only be in its right subtree: save the node
      as the candidate and go right. Candidates found later are deeper and
      larger, so each new one replaces the previous.
    - At a node with val == k, k itself is the largest possible answer: stop
      and return it.
    - If the path falls off the tree, the last saved candidate is the floor. It
      is still -1 if no node ever had val < k, i.e. every value is above k.
    - The walk is a loop with a separate curr pointer instead of moving root
      itself. The result is the same, but root keeps pointing at the tree,
      which matters if the code is extended to use it afterwards.
    - This is the mirror image of finding the ceil (02-Medium/01): swap the
      directions and the comparison.

    Algorithm Steps
    ----------------
    1. Set floorVal = -1 and curr = root.
    2. While curr is not nullptr:
         if curr->val == k, return k;
         if curr->val > k, move to curr->left (too big, discard right);
         otherwise set floorVal = curr->val and move to curr->right.
    3. Return floorVal.

    Time Complexity: O(h) - one node per level on a single path; h = log n for
                     a balanced tree, n for a skewed one.
    Space Complexity: O(1) - two variables, no recursion.
*/
int findFloor(TreeNode* root, int k) {
    int floorVal = -1;  // best candidate so far; -1 means none found yet
    TreeNode* curr = root;

    while (curr != nullptr) {
        if (curr->val == k) {
            return k;  // k itself is the largest value <= k
        }

        if (curr->val > k) {
            curr = curr->left;  // too big, and so is its whole right subtree
        } else {
            floorVal = curr->val;  // valid candidate; look right for a larger one
            curr = curr->right;
        }
    }

    return floorVal;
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

    for (int k : {5, 8, 11, 0, 20}) {
        cout << "Floor of " << k << ": " << findFloor(root, k) << endl;
    }

    deleteTree(root);
    return 0;
}

/*
    ==========================================================================
    DRY RUN: the BST above, k = 11   (answer = 10)
    ==========================================================================

                 8
               /   \
              3     10
             / \      \
            1   6      14
               / \    /
              4   7  13

    Tracked state:
      curr     - the node being examined
      floorVal - largest value seen so far that is <= k   (starts at -1)

    Initial state: curr = 8, floorVal = -1

    --------------------------------------------------------------------------
    curr = 8
      8 < 11            -> candidate; look right for something larger
      floorVal = 8, curr = 10

    curr = 10
      10 < 11           -> better candidate (10 > 8)
      floorVal = 10, curr = 14

    curr = 14
      14 > 11           -> too big, discard its right subtree
      curr = 13                                    floorVal = 10

    curr = 13
      13 > 11           -> too big
      curr = nullptr (13 has no left child)        floorVal = 10

    curr == nullptr -> stop
    --------------------------------------------------------------------------
    RETURN 10

    ==========================================================================
    DRY RUN 2: k = 5   (answer = 4)
    ==========================================================================

    curr = 8 : 8 > 5   -> go left                 -> curr = 3
    curr = 3 : 3 < 5   -> floorVal = 3, go right  -> curr = 6
    curr = 6 : 6 > 5   -> go left                 -> curr = 4
    curr = 4 : 4 < 5   -> floorVal = 4, go right  -> curr = nullptr
    RETURN 4

    ==========================================================================
    Summary table
    ==========================================================================

    |  k | path                | floorVal at end | result |
    |----|---------------------|-----------------|--------|
    |  5 | 8 -> 3 -> 6 -> 4    |        4        |    4   |
    |  8 | 8                   |  (exact match)  |    8   |
    | 11 | 8 -> 10 -> 14 -> 13 |       10        |   10   |
    |  0 | 8 -> 3 -> 1         |       -1        |   -1   |
    | 20 | 8 -> 10 -> 14       |       14        |   14   |

    Why the candidate must be remembered:
      when the walk moves right from a node with val < k, that node may turn
      out to be the answer (k = 11 saves 8, then 10 replaces it, and 14 and
      13 are both too big, so 10 is final). Once the walk leaves a node there
      is no way back up, so the best candidate has to be carried along in
      floorVal.

    -1 is ambiguous only if the tree can hold -1:
      the problem returns -1 for "no floor", so a tree containing the value -1
      would make a real answer look like "not found". Constraints for this
      problem keep values non-negative.
*/
