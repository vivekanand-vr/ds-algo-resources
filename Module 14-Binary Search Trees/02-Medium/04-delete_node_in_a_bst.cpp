#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 450) Given the root of a binary search tree (BST) and a key,
//    delete the node with that key and return the root of the resulting BST.
//    If the key is not in the tree, return the tree unchanged. Any valid BST
//    that results from the deletion is accepted.
//
// Example:
//          5
//         / \  //
//        3   6
//       / \   \  //
//      2   4   7
// root = [5, 3, 6, 2, 4, null, 7], key = 3  ->  [5, 2, 6, null, 4, null, 7]
//   (3 had two children: its right subtree (4) is hung under the rightmost
//    node of its left subtree (2), and 2 takes 3's place)
//
// root = [5, 3, 6, 2, 4, null, 7], key = 0  ->  [5, 3, 6, 2, 4, null, 7]   (not found)
// root = [5, 3, 6, 2, 4, null, 7], key = 5  ->  [3, 2, 4, null, null, null, 6, null, 7]
// root = [], key = 0                        ->  []

/*
    Approach: Find the node, then replace it by its subtree "stitched" together

    - Finding the node is an ordinary BST search. The work is deciding what
      takes the deleted node's place, in a way that keeps the BST valid:
        - no left child  -> its right child (possibly null) replaces it;
        - no right child -> its left child replaces it;
        - two children   -> the left subtree replaces it, and the whole RIGHT
          subtree is attached under the rightmost node of the left subtree.
      The last case is valid because every value in the right subtree is
      larger than every value in the left subtree. The rightmost node of the
      left subtree is the largest of the left side, and its right link is
      empty, so the entire right subtree fits there, still larger than
      everything above it.
    - removeRoot(node) does this and RETURNS the subtree that takes node's
      place; the caller stores that into the link that used to point at node.
    - The deleted node is freed inside removeRoot, after its replacement has
      been chosen.
    - deleteNode walks down iteratively and looks one level AHEAD: it tests
      the child's value before stepping onto it, so the parent is still in
      hand when the child has to be replaced. The root itself has no parent,
      so it is tested first, and its replacement is simply returned.
    - Because the key's value is checked before moving, the loop never has
      to handle a node that already equals key; it only moves onto a node
      that is known to differ from it.
    - Alternative (not applied here): the textbook version replaces a
      two-children node's VALUE with its inorder successor (the leftmost node
      of the right subtree) and then deletes that successor. It keeps the
      tree a little more balanced, but needs a second deletion.

    Algorithm Steps
    ----------------
    1. If root is null, return null.
    2. If root->val == key, return removeRoot(root).
    3. curr = root. While curr is not null:
         a. If key < curr->val: if curr->left exists and holds key, set
            curr->left = removeRoot(curr->left) and stop; else curr = curr->left.
         b. Otherwise: if curr->right exists and holds key, set
            curr->right = removeRoot(curr->right) and stop; else curr = curr->right.
    4. Return root.
    removeRoot(node):
       - if node has no left child, replacement = node->right;
       - else if node has no right child, replacement = node->left;
       - else walk to the rightmost node of node->left, set its right link to
         node->right, and replacement = node->left;
       - delete node and return replacement.

    Time Complexity: O(h) - one step per level to find the node, plus at most
                     one walk down the right edge of the left subtree, where h
                     is the height: O(log n) for a balanced tree, O(n) for a chain
    Space Complexity: O(1) - only a few pointers; no recursion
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

// frees `node` and returns the subtree that takes its place
TreeNode* removeRoot(TreeNode* node) {
  TreeNode* replacement;

  if (!node->left) {
    replacement = node->right;
  } else if (!node->right) {
    replacement = node->left;
  } else {
    // two children: hang the right subtree under the rightmost node of the left one
    TreeNode* rightmostOfLeft = node->left;
    while (rightmostOfLeft->right) rightmostOfLeft = rightmostOfLeft->right;
    rightmostOfLeft->right = node->right;
    replacement = node->left;
  }

  delete node;
  return replacement;
}

TreeNode* deleteNode(TreeNode* root, int key) {
  if (!root) return nullptr;
  if (root->val == key) return removeRoot(root);  // the root has no parent to fix

  TreeNode* curr = root;
  while (curr) {
    if (key < curr->val) {
      if (curr->left && curr->left->val == key) {
        curr->left = removeRoot(curr->left);
        break;
      }
      curr = curr->left;
    } else {
      if (curr->right && curr->right->val == key) {
        curr->right = removeRoot(curr->right);
        break;
      }
      curr = curr->right;
    }
  }

  return root;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

TreeNode* buildExampleTree() {
  // [5, 3, 6, 2, 4, null, 7]
  TreeNode* root = new TreeNode(5);
  root->left = new TreeNode(3);
  root->right = new TreeNode(6);
  root->left->left = new TreeNode(2);
  root->left->right = new TreeNode(4);
  root->right->right = new TreeNode(7);
  return root;
}

// LeetCode-style level order with nulls, trailing nulls trimmed
void printTree(TreeNode* root) {
  vector<string> items;
  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    if (node) {
      items.push_back(to_string(node->val));
      q.push(node->left);
      q.push(node->right);
    } else {
      items.push_back("null");
    }
  }

  while (!items.empty() && items.back() == "null") items.pop_back();

  cout << "[";
  for (int i = 0; i < (int)items.size(); ++i) {
    cout << items[i] << (i + 1 < (int)items.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  TreeNode* root = buildExampleTree();
  cout << "root = [5, 3, 6, 2, 4, null, 7], key = 3" << endl;
  root = deleteNode(root, 3);
  cout << "after delete: ";
  printTree(root);  // [5, 2, 6, null, 4, null, 7]
  freeTree(root);

  root = buildExampleTree();
  cout << "\nroot = [5, 3, 6, 2, 4, null, 7], key = 0" << endl;
  root = deleteNode(root, 0);
  cout << "after delete: ";
  printTree(root);  // [5, 3, 6, 2, 4, null, 7]
  freeTree(root);

  root = buildExampleTree();
  cout << "\nroot = [5, 3, 6, 2, 4, null, 7], key = 5" << endl;
  root = deleteNode(root, 5);
  cout << "after delete: ";
  printTree(root);  // [3, 2, 4, null, null, null, 6, null, 7]
  freeTree(root);

  cout << "\nroot = [], key = 0" << endl;
  root = deleteNode(nullptr, 0);
  cout << "after delete: ";
  printTree(root);  // []

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [5, 3, 6, 2, 4, null, 7], key = 3
             (answer = [5, 2, 6, null, 4, null, 7])
    ==========================================================================

            5
           / \
          3   6
         / \   \
        2   4   7

    Tracked state:
      curr - the node the loop is on (always one level above the node being
             looked for)

    --------------------------------------------------------------------------
    root->val = 5 != 3, so the loop starts at curr = 5

    curr = 5     key 3 < 5 -> look at the left side
                 curr->left = 3 and its value equals key -> found
                 removeRoot(3):
                   3 has two children
                   rightmostOfLeft = 2 (the left child; 2->right is null)
                   2->right = 4              (the right subtree hangs under 2)
                   replacement = 2
                   delete node 3
                 curr->left = 2
                 break
    --------------------------------------------------------------------------
    RETURN 5

    Result:
            5
           / \
          2   6
           \   \
            4   7

    ==========================================================================
    Summary table
    ==========================================================================

    | curr | compare | child checked | action                              |
    |------|---------|---------------|-------------------------------------|
    |  5   | 3 < 5   | left = 3      | holds key -> removeRoot(3) -> 2     |

    Why 2 -> 4 is valid: 4 > 2 and 4 < 5, so it still belongs to the right
    of 2 and to the left of 5. Every right-subtree value is larger than
    everything in the left subtree, which is what lets the right subtree
    slide under the largest value of the left side.

    The third main() case, key = 5 (the root itself):
      root->val == key -> return removeRoot(5)
      5 has two children; rightmostOfLeft walks 3 -> 4 (4->right is null)
      4->right = 6 (the whole right subtree 6 -> 7)
      replacement = 3, so the new root is 3: [3, 2, 4, null, null, null, 6, null, 7]

    The second case, key = 0: the loop goes left from 5 (0 < 5), then left
    from 3, then left from 2, whose left child is null, so curr becomes null
    and the loop ends with the tree unchanged.

    Step count backing O(h):
      the search takes at most one step per level, and removeRoot walks the
      right edge of one subtree once, at most h more steps.
*/
