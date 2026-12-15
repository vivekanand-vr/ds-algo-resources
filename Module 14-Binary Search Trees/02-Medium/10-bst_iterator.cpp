#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 173) Implement the BSTIterator class, an iterator over the
//    inorder traversal of a binary search tree (BST):
//   - BSTIterator(root) : initialises the iterator on the given tree. The
//                         pointer starts before the smallest value.
//   - next()            : moves the pointer to the right, then returns the
//                         number at the pointer (the next smallest value).
//   - hasNext()         : true if there is a number to the right of the
//                         pointer, i.e. at least one more value remains.
//
// Example:
//        7
//       / \  //
//      3   15
//         /  \  //
//        9    20
// BSTIterator it([7, 3, 15, null, null, 9, 20])
// it.next()    -> 3
// it.next()    -> 7
// it.hasNext() -> true
// it.next()    -> 9
// it.hasNext() -> true
// it.next()    -> 15
// it.hasNext() -> true
// it.next()    -> 20
// it.hasNext() -> false

/*
    Approach: A stack holding the left spine - a paused inorder traversal

    - The simple way is to run a full inorder traversal in the constructor,
      store all n values in a vector, and walk through it. It works, but it
      uses O(n) memory and does all the work up front even if only a few
      values are ever requested.
    - Instead, keep an inorder traversal PAUSED between calls. The iterative
      inorder traversal walks down the left spine pushing nodes, then pops one
      to visit it and moves to its right child. This iterator does exactly
      that, one pop per call to next():
        - the stack always holds the nodes whose turn is still to come, with
          the NEXT value to return on top;
        - next() pops the top node (the next smallest value), then pushes the
          left spine of that node's RIGHT child, which is the part of the tree
          that comes after it in sorted order;
        - hasNext() is just "is the stack non-empty?".
    - The constructor only loads the left spine of the root (O(h) work), so
      the first value is ready without touching the rest of the tree.
    - Each node is pushed once and popped once over the whole life of the
      iterator, so a full pass of n calls to next() costs O(n) in total: a
      single call may push many nodes, but those pushes are paid for by later
      cheap calls. That is amortised O(1) per call.
    - The stack holds at most one left spine at a time, never more than the
      tree's height, so the memory is O(h) instead of O(n).
    - next() on an exhausted iterator would call top() on an empty stack
      (undefined behaviour), so it returns the sentinel -1 instead, like the
      other data-structure classes in this repo. LeetCode never makes that call.
    - The class does not own the tree (the caller does), so it needs no
      destructor; the private stack only holds pointers into it.

    Algorithm Steps
    ----------------
    1. Constructor(root): pushLeftSpine(root).
    2. pushLeftSpine(node): while node is not null, push node, node = node->left.
    3. next():
         a. if the stack is empty, return -1;
         b. node = top of the stack; pop it;
         c. pushLeftSpine(node->right);
         d. return node->val.
    4. hasNext(): return !stack.empty().

    Time Complexity: next() is amortised O(1) (worst case O(h) for one call);
                     hasNext() is O(1); the constructor is O(h)
    Space Complexity: O(h) - the stack holds at most one left spine, where h
                      is the height of the tree: O(log n) for a balanced tree,
                      O(n) for a chain going left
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

class BSTIterator {
  stack<TreeNode*> stk;  // nodes still to be returned; the top is the next smallest

  // pushes node and all its left descendants: the smallest value ends up on top
  void pushLeftSpine(TreeNode* node) {
    while (node) {
      stk.push(node);
      node = node->left;
    }
  }

 public:
  BSTIterator(TreeNode* root) { pushLeftSpine(root); }

  int next() {
    // returns the next smallest value, -1 when the iterator is exhausted
    if (stk.empty()) return -1;

    TreeNode* node = stk.top();
    stk.pop();
    pushLeftSpine(node->right);  // what comes after this node in sorted order
    return node->val;
  }

  bool hasNext() { return !stk.empty(); }
};

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

int main() {
  // root = [7, 3, 15, null, null, 9, 20]
  TreeNode* root = new TreeNode(7);
  root->left = new TreeNode(3);
  root->right = new TreeNode(15);
  root->right->left = new TreeNode(9);
  root->right->right = new TreeNode(20);

  BSTIterator it(root);
  cout << "root = [7, 3, 15, null, null, 9, 20]" << endl;
  cout << "next()    : " << it.next() << endl;                              // 3
  cout << "next()    : " << it.next() << endl;                              // 7
  cout << "hasNext() : " << (it.hasNext() ? "true" : "false") << endl;      // true
  cout << "next()    : " << it.next() << endl;                              // 9
  cout << "hasNext() : " << (it.hasNext() ? "true" : "false") << endl;      // true
  cout << "next()    : " << it.next() << endl;                              // 15
  cout << "hasNext() : " << (it.hasNext() ? "true" : "false") << endl;      // true
  cout << "next()    : " << it.next() << endl;                              // 20
  cout << "hasNext() : " << (it.hasNext() ? "true" : "false") << endl;      // false
  cout << "next() on an exhausted iterator: " << it.next() << endl;         // -1

  freeTree(root);
  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [7, 3, 15, null, null, 9, 20]   (values come out 3, 7, 9, 15, 20)
    ==========================================================================

            7
           / \
          3   15
             /  \
            9    20

    Tracked state (stack written bottom -> top, so the LAST item is the top):
      stk - nodes whose turn is still to come; the top is the next value

    --------------------------------------------------------------------------
    BSTIterator(7)   pushLeftSpine(7): push 7, push 3 (3 has no left child)
                     stk = [7, 3]

    next()           pop 3
                     pushLeftSpine(3's right = null): nothing
                     return 3                                stk = [7]

    next()           pop 7
                     pushLeftSpine(7's right = 15): push 15, push 9
                     return 7                                stk = [15, 9]

    hasNext()        stack not empty -> true

    next()           pop 9
                     pushLeftSpine(9's right = null): nothing
                     return 9                                stk = [15]

    next()           pop 15
                     pushLeftSpine(15's right = 20): push 20
                     return 15                               stk = [20]

    next()           pop 20
                     pushLeftSpine(null): nothing
                     return 20                               stk = []

    hasNext()        stack empty -> false
    --------------------------------------------------------------------------

    ==========================================================================
    Summary table
    ==========================================================================

    | call          | popped | pushed (left spine of the right child) | stack after | returns |
    |---------------|--------|----------------------------------------|-------------|---------|
    | constructor   |   -    | 7, 3                                   | [7, 3]      |    -    |
    | next()        |   3    | -                                      | [7]         |    3    |
    | next()        |   7    | 15, 9                                  | [15, 9]     |    7    |
    | next()        |   9    | -                                      | [15]        |    9    |
    | next()        |   15   | 20                                     | [20]        |   15    |
    | next()        |   20   | -                                      | []          |   20    |
    | hasNext()     |   -    | -                                      | []          |  false  |

    The calls returned 3, 7, 9, 15, 20 - the sorted order of the tree. The
    one expensive call was next() = 7, which pushed two nodes; every other
    call pushed at most one. Across all five calls each of the five nodes was
    pushed once and popped once.

    The constructor loaded only the path 7 -> 3: the subtree under 15 was not
    looked at until next() actually reached 7.

    Step count backing the bounds:
      over n calls to next(), each node is pushed exactly once (in some left
      spine) and popped exactly once, so the total work is O(n) - amortised
      O(1) per call. The stack never holds more than one left spine plus the
      pending ancestors, which is at most h nodes.
*/
