#include <bits/stdc++.h>
using namespace std;

// Q: Given the root of a binary search tree (BST), find the minimum value
// and the maximum value stored in it. If the tree is empty, return -1.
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
// minValue(root) -> 1
// maxValue(root) -> 14
// minValue(nullptr) = maxValue(nullptr) -> -1   (empty tree)

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

/*
    Approach: Follow the extreme edge of the tree

    - In a BST everything smaller than a node is in its left subtree and
      everything larger is in its right subtree. So the minimum is the
      LEFTMOST node (keep going left until there is no left child) and the
      maximum is the RIGHTMOST node (keep going right until there is no
      right child).
    - No comparison is needed at all: the shape of the tree already encodes
      the ordering. There is no need to scan every node and track a running
      min or max, which would cost O(n).
    - The minimum is not necessarily a leaf: a node with no left child can
      still have a right subtree (but everything there is larger than it),
      so the walk stops at the first node without a left child.
      The same holds for the maximum with right and left swapped.
    - minValue and maxValue are mirror images; only the direction changes.
    - Both are loops rather than recursion: a single pointer moves down and
      the answer is the value of the last node, so recursion would only add
      O(h) stack space.
    - The empty tree has no node to read, so the -1 sentinel is returned,
      as the problem asks.

    Algorithm Steps
    ----------------
    1. If root is nullptr, return -1.
    2. Set curr = root.
    3. minValue: while curr->left exists, move to curr->left.
       maxValue: while curr->right exists, move to curr->right.
    4. Return curr->val.

    Time Complexity: O(h) - one node per level on a single path; h = log n for
                     a balanced tree, n for a skewed one.
    Space Complexity: O(1) - a single pointer, no recursion.
*/
int minValue(TreeNode* root) {
    if (root == nullptr) return -1;  // empty tree: no minimum

    TreeNode* curr = root;
    while (curr->left != nullptr) {
        curr = curr->left;  // smaller values are always to the left
    }
    return curr->val;
}

int maxValue(TreeNode* root) {
    if (root == nullptr) return -1;  // empty tree: no maximum

    TreeNode* curr = root;
    while (curr->right != nullptr) {
        curr = curr->right;  // larger values are always to the right
    }
    return curr->val;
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

    cout << "Min: " << minValue(root) << endl;
    cout << "Max: " << maxValue(root) << endl;
    cout << "Empty tree min: " << minValue(nullptr) << endl;
    cout << "Empty tree max: " << maxValue(nullptr) << endl;

    deleteTree(root);
    return 0;
}

/*
    ==========================================================================
    DRY RUN: the BST above   (minValue = 1, maxValue = 14)
    ==========================================================================

                 8
               /   \
              3     10
             / \      \
            1   6      14
               / \    /
              4   7  13

    minValue - always go left
    --------------------------------------------------------------------------
    curr = 8 : left child exists (3)  -> curr = 3
    curr = 3 : left child exists (1)  -> curr = 1
    curr = 1 : left child is nullptr  -> stop
    RETURN 1

    maxValue - always go right
    --------------------------------------------------------------------------
    curr = 8  : right child exists (10) -> curr = 10
    curr = 10 : right child exists (14) -> curr = 14
    curr = 14 : right child is nullptr  -> stop
    RETURN 14       (14 has a LEFT child 13, but 13 < 14, so it is ignored)

    ==========================================================================
    Summary table
    ==========================================================================

    | function | path         | nodes | result |
    |----------|--------------|-------|--------|
    | minValue | 8 -> 3 -> 1  |   3   |   1    |
    | maxValue | 8 -> 10 -> 14|   3   |  14    |

    Extreme node is not always a leaf:
      14 is the maximum but has a left child (13). The walk stops at the
      first node with no RIGHT child, regardless of what is on its left.

    Skewed tree:
      for 1 -> 2 -> 3 -> 4 -> 5 (each a right child), minValue returns at the
      root (no left child) in O(1), while maxValue walks all 5 nodes, O(n).
      This is the O(h) worst case.
*/
