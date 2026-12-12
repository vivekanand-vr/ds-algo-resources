#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 700) Given the root of a binary search tree (BST) and an
// integer val, find the node in the BST whose value equals val and return
// the subtree rooted at that node. If no such node exists, return nullptr.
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
// val = 6  ->  node 6   (returned subtree, preorder: 6 4 7)
// val = 5  ->  nullptr  (5 is not in the tree)

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

/*
    Approach: Walk down ONE path, using the BST ordering to pick the side

    - A BST keeps every value in the left subtree smaller than the node and
      every value in the right subtree larger. So comparing val with the
      curr node tells you which side val can be on - the other side is
      ruled out entirely and never has to be visited.
    - The obvious solution searches the left subtree AND the right subtree
      like in any binary tree. It is correct, but it ignores the ordering
      and degrades to O(n), visiting every node when val is missing.
    - Here each step discards a whole subtree, so the search follows a single
      root-to-leaf path and costs O(h), where h is the height of the tree.
    - The search is a loop rather than recursion: only one pointer moves
      downwards and nothing has to be remembered on the way back up, so the
      recursion would only add O(h) stack space for nothing.
    - Falling off the tree (curr becomes nullptr) means val would have to
      sit exactly where the path ended, and nothing is there - not found.
      Returning curr covers both cases: the matching node, or nullptr.

    Algorithm Steps
    ----------------
    1. Set curr = root.
    2. While curr is not nullptr and curr->val != val:
         if val < curr->val, move to curr->left;
         otherwise move to curr->right.
    3. Return curr (the matching node, or nullptr if the path ran out).

    Time Complexity: O(h) - one node per level is examined. h = log n for a
                     balanced tree, but n for a skewed one (e.g. values
                     inserted in sorted order), so the worst case is O(n).
    Space Complexity: O(1) - a single pointer, no recursion.
*/
TreeNode* searchBST(TreeNode* root, int val) {
    TreeNode* curr = root;

    while (curr != nullptr && curr->val != val) {
        // val can only live on one side, so the other side is skipped
        curr = (val < curr->val) ? curr->left : curr->right;
    }

    return curr;  // matching node, or nullptr when the path fell off the tree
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

void printPreorder(TreeNode* root) {
    if (root == nullptr) return;
    cout << root->val << " ";
    printPreorder(root->left);
    printPreorder(root->right);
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

    cout << "Tree (preorder): ";
    printPreorder(root);
    cout << endl;

    for (int val : {6, 5}) {
        TreeNode* found = searchBST(root, val);
        cout << "Search " << val << ": ";
        if (found == nullptr) {
            cout << "not found" << endl;
        } else {
            cout << "found, subtree (preorder): ";
            printPreorder(found);
            cout << endl;
        }
    }

    deleteTree(root);
    return 0;
}

/*
    ==========================================================================
    DRY RUN: the BST above, val = 6   (answer = the subtree 6 -> 4, 7)
    ==========================================================================

    Tracked state:
      curr - the node being examined; the only state there is

    Initial state: curr = 8 (root)

    --------------------------------------------------------------------------
    Step 1: curr = 8
      curr->val != 6, so keep going
      6 < 8            -> 6 can only be in the left subtree
      curr = 3

    Step 2: curr = 3
      curr->val != 6
      6 > 3            -> 6 can only be in the right subtree
      curr = 6

    Step 3: curr = 6
      curr->val == 6 -> loop condition fails, stop

    --------------------------------------------------------------------------
    RETURN node 6 (its subtree preorder: 6 4 7)

                 8
               /   \
              3     10        Visited: 8 -> 3 -> 6 (3 of 9 nodes)
             / \      \       Never touched: 1, 4, 7, 10, 13, 14
            1   6      14
               / \    /
              4   7  13

    ==========================================================================
    DRY RUN 2: val = 5   (answer = nullptr)
    ==========================================================================

    curr = 8 : 5 < 8  -> left,  curr = 3
    curr = 3 : 5 > 3  -> right, curr = 6
    curr = 6 : 5 < 6  -> left,  curr = 4
    curr = 4 : 5 > 4  -> right, curr = nullptr (4 has no right child)
    curr == nullptr -> loop condition fails, stop

    RETURN nullptr - 4 nodes visited, one per level, not all 9.

    ==========================================================================
    Summary table
    ==========================================================================

    | val | path visited      | nodes | result  |
    |-----|-------------------|-------|---------|
    |  6  | 8 -> 3 -> 6       |   3   | node 6  |
    |  5  | 8 -> 3 -> 6 -> 4  |   4   | nullptr |

    Why the two-sided search is wasteful:
      the original version recursed into BOTH children and returned whichever
      found a match. It never used the ordering, so a missing val forced a
      visit to all n nodes (O(n) time and O(h) recursion stack). The
      comparison val < curr->val is what turns that into a single path.

    Duplicates:
      a BST normally holds distinct values. If duplicates are allowed and are
      stored in the right subtree (as insertBST does), this search still
      returns the first (topmost) match, which is the nearest one to the root.
*/
