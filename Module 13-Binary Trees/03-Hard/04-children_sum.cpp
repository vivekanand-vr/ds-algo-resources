#include <bits/stdc++.h>
using namespace std;

// Q: Given a binary tree, check whether it satisfies the children sum
//    property: for every non-leaf node, the node's value equals the sum of
//    its children's values. A missing child counts as 0, and a leaf node
//    satisfies the property automatically. An empty tree satisfies it too.
//
// Example:
//            35
//          /    \  //
//         20    15
//        /  \   /  \  //
//       15   5 10   5
// root = [35, 20, 15, 15, 5, 10, 5]  ->  true
//   35 = 20 + 15,  20 = 15 + 5,  15 = 10 + 5
//
// root = [1, 4, 3, 5]  ->  false   (1 != 4 + 3)
// root = [10, 10]      ->  true    (10 = 10 + 0: the missing right child counts as 0)
// root = []            ->  true

/*
    Approach: Check every node against its children with recursion

    - The property is a statement about each node and its two children, so
      the whole tree satisfies it exactly when EVERY non-leaf node does.
      Check the current node, then recurse into both children.
    - At a node:
        - an empty tree or a leaf satisfies the property (nothing to compare),
          so return true;
        - otherwise compute the children's sum, using 0 for a missing child;
        - if the sum differs from the node's value, return false right away;
        - if it matches, the whole tree is valid only if the left AND right
          subtrees are valid too.
    - The mismatch test comes BEFORE the recursive calls, and `&&` short-
      circuits, so the walk stops at the first violation and never looks at
      the rest of the tree.
    - A node with only one child is a non-leaf: its value must equal that
      single child's value (the other side counts as 0), as in the
      [10, 10] example.

    Algorithm Steps
    ----------------
    1. If root is null, or root has no children, return true.
    2. leftValue = root->left ? root->left->data : 0,
       rightValue = root->right ? root->right->data : 0.
    3. If leftValue + rightValue != root->data, return false.
    4. Return isSumProperty(root->left) && isSumProperty(root->right).

    Time Complexity: O(n) - every node is visited at most once, with constant
                     work, and the walk stops at the first violation
    Space Complexity: O(h) - the recursion depth equals the height h of the
                      tree: O(log n) for a balanced tree, O(n) for a chain
*/
struct Node {
  int data;
  Node* left;
  Node* right;

  Node(int x) {
    data = x;
    left = nullptr;
    right = nullptr;
  }
};

bool isSumProperty(Node* root) {
  if (!root) return true;
  if (!root->left && !root->right) return true;  // a leaf has nothing to check

  int leftValue = root->left ? root->left->data : 0;  // a missing child counts as 0
  int rightValue = root->right ? root->right->data : 0;

  if (leftValue + rightValue != root->data) return false;

  return isSumProperty(root->left) && isSumProperty(root->right);
}

void freeTree(Node* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [35, 20, 15, 15, 5, 10, 5]
  Node* root = new Node(35);
  root->left = new Node(20);
  root->right = new Node(15);
  root->left->left = new Node(15);
  root->left->right = new Node(5);
  root->right->left = new Node(10);
  root->right->right = new Node(5);
  cout << "root = [35, 20, 15, 15, 5, 10, 5]" << endl;
  cout << "sum property: " << (isSumProperty(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  // root = [1, 4, 3, 5]
  root = new Node(1);
  root->left = new Node(4);
  root->right = new Node(3);
  root->left->left = new Node(5);
  cout << "\nroot = [1, 4, 3, 5]" << endl;
  cout << "sum property: " << (isSumProperty(root) ? "true" : "false") << endl;  // false
  freeTree(root);

  // root = [10, 10]
  root = new Node(10);
  root->left = new Node(10);
  cout << "\nroot = [10, 10]" << endl;
  cout << "sum property: " << (isSumProperty(root) ? "true" : "false") << endl;  // true
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  cout << "sum property: " << (isSumProperty(nullptr) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [35, 20, 15, 15, 5, 10, 5]   (n = 7, answer = true)
    ==========================================================================

            35
          /    \
         20    15
        /  \   /  \
       15   5 10   5

    Tracked state:
      isSumProperty(x) - the recursive call on node x (indent = recursion depth)
      -> r             - the result it returns

    --------------------------------------------------------------------------
    isSumProperty(35)
      children 20 + 15 = 35 == 35 ok -> check both subtrees
      isSumProperty(20)
        children 15 + 5 = 20 == 20 ok -> check both subtrees
        isSumProperty(15) -> leaf -> true
        isSumProperty(5)  -> leaf -> true
        -> true && true = true
      isSumProperty(15)
        children 10 + 5 = 15 == 15 ok -> check both subtrees
        isSumProperty(10) -> leaf -> true
        isSumProperty(5)  -> leaf -> true
        -> true && true = true
      -> true && true = true
    --------------------------------------------------------------------------
    RETURN true

    ==========================================================================
    Summary table
    ==========================================================================

    | node | leftValue | rightValue | sum | node value | holds? |
    |------|-----------|------------|-----|------------|--------|
    |  35  |    20     |     15     | 35  |     35     |  yes   |
    |  20  |    15     |      5     | 20  |     20     |  yes   |
    |  15  |    10     |      5     | 15  |     15     |  yes   |
    | leaves (15, 5, 10, 5) | - | - |  -  |     -      |  yes   |

    The second main() case, root = [1, 4, 3, 5]:
      isSumProperty(1): children 4 + 3 = 7, but the node is 1 -> return false
      immediately. The subtrees (including the leaf 5 under 4) are never
      visited.

    The third case, root = [10, 10]: the root has only a left child.
      leftValue = 10, rightValue = 0 (missing child) -> sum 10 == 10 ok;
      the recursion then reaches a leaf and a null -> true.

    Why the && short-circuits: if the left subtree already fails,
    isSumProperty(root->right) is not called - the answer is false whatever
    the right side holds.

    Step count backing O(n):
      each node makes one call and does a few additions and comparisons, so
      the total is linear; any violation stops the walk early.
*/
