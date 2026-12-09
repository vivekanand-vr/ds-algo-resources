#include <bits/stdc++.h>
using namespace std;

// Q: Implement a stack using a singly linked list. It must support:
//   - isEmpty() : true if the stack has no elements
//   - push(x)   : insert x on top
//   - pop()     : remove the top element; ignored if the stack is empty
//   - peek()    : return the top element, or -1 if the stack is empty
//   - size()    : return the number of elements in the stack
//
// Example:
// myStack s;
// s.push(10); s.push(20); s.push(30)
// s.peek() -> 30,  s.size() -> 3
// s.pop();  s.peek() -> 20
// s.pop(); s.pop(); s.pop()   -> last pop ignored (empty)
// s.peek() -> -1,  s.isEmpty() -> true

/*
    Approach: Singly linked list with a dummy head - the top lives at head->next

    - A stack only touches ONE end, so the linked list only needs ONE cheap
      end. In a singly linked list the cheap end is the FRONT: inserting or
      removing right after a known node is O(1). The back is not: removing
      the last node needs the node before it, and a singly linked list can't
      step backwards, so that would be an O(n) walk.
    - So the top of the stack is the first real node. A dummy node `head`
      (value unused) sits permanently in front of it:
        head(dummy) -> top -> ... -> bottom -> nullptr
      The top element is always head->next, and push / pop are both "insert /
      remove right after head" - no special case for an empty list, because
      head itself is never null and never moves.
    - push(x): new node points at the current top, then head points at the
      new node. Order matters: link node->next first, or the rest of the list
      is lost when head->next is overwritten.
    - pop(): unlink head->next by pointing head past it, then delete it.
      Guarded by isEmpty(), so it never dereferences a null head->next.
    - peek() returns the sentinel -1 when empty; size() returns `siz`, which
      push / pop keep up to date so it is O(1) instead of a list walk.
    - Unlike the array stack, there is no capacity - every push allocates a
      new node, so the stack is never full. The class owns those nodes, so the
      destructor frees them all, and copying is blocked so two stacks never
      share (and double-free) one list.
    - Alternative (not applied here): drop the dummy and keep `Node* top`
      directly (nullptr when empty). push is then node->next = top; top = node,
      and pop is top = top->next. Same O(1) cost, one fewer node; the dummy
      version just keeps every operation shaped the same way.

    Algorithm Steps
    ----------------
    1. Constructor: head = new Node(0) (dummy), siz = 0.
    2. isEmpty(): return siz == 0.
    3. push(x):  node = new Node(x); node->next = head->next;
                 head->next = node; siz++.
    4. pop():    if empty return; topNode = head->next;
                 head->next = topNode->next; delete topNode; siz--.
    5. peek():   if empty return -1, else return head->next->data.
    6. size():   return siz.
    7. Destructor: walk from head, deleting every node (dummy included).

    Time Complexity: O(1) for push, pop, peek, isEmpty and size - each touches
                      only head and the node right after it.
                      O(n) for the destructor, which frees every node.
    Space Complexity: O(n) - one node per element, plus the single dummy.
*/

class Node {
 public:
  int data;
  Node* next;

  Node(int val) {
    data = val;
    next = nullptr;
  }
};

class myStack {
  Node* head;  // dummy node; head->next is the top element
  int siz;     // number of elements in the stack

 public:
  myStack() {
    head = new Node(0);
    siz = 0;
  }

  // the stack owns its nodes: free them all, and forbid copies that would
  // share them
  ~myStack() {
    while (head != nullptr) {
      Node* nxt = head->next;
      delete head;
      head = nxt;
    }
  }
  myStack(const myStack&) = delete;
  myStack& operator=(const myStack&) = delete;

  bool isEmpty() { return siz == 0; }

  void push(int x) {
    // inserts x right after the dummy, making it the new top
    Node* node = new Node(x);
    node->next = head->next;  // link to the old top FIRST
    head->next = node;        // then make the dummy point at the new top
    siz++;
  }

  void pop() {
    // removes the top element, if there is one
    if (isEmpty()) return;

    Node* topNode = head->next;
    head->next = topNode->next;  // skip over the old top
    delete topNode;
    siz--;
  }

  int peek() {
    // returns the top element, -1 when the stack is empty
    if (isEmpty()) return -1;
    return head->next->data;
  }

  int size() { return siz; }
};

int main() {
  myStack s;

  s.push(10);
  s.push(20);
  s.push(30);
  cout << "peek after push 10, 20, 30 : " << s.peek() << endl;  // 30
  cout << "size                       : " << s.size() << endl;  // 3

  s.pop();
  cout << "peek after pop             : " << s.peek() << endl;  // 20
  cout << "size                       : " << s.size() << endl;  // 2

  s.pop();
  s.pop();
  s.pop();  // ignored: the stack is empty
  cout << "peek on empty stack        : " << s.peek() << endl;  // -1
  cout << "isEmpty                    : " << (s.isEmpty() ? "true" : "false")
       << endl;  // true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: push 10, push 20, push 30, peek, pop, peek, pop, pop, pop, peek
    ==========================================================================

    Tracked state:
      list - written from the dummy H onwards; the node after H is the top
      siz  - number of real nodes

    Initial state: H -> nullptr, siz = 0

    --------------------------------------------------------------------------
    push(10)  node(10)->next = H->next (nullptr), H->next = node(10)
              H -> 10 -> nullptr                                   siz 1
    push(20)  node(20)->next = H->next (10),      H->next = node(20)
              H -> 20 -> 10 -> nullptr                             siz 2
    push(30)  node(30)->next = H->next (20),      H->next = node(30)
              H -> 30 -> 20 -> 10 -> nullptr                       siz 3
    peek()    H->next->data = 30

    pop()     topNode = 30, H->next = 30->next (20), delete 30
              H -> 20 -> 10 -> nullptr                             siz 2
    peek()    H->next->data = 20

    pop()     topNode = 20, H->next = 10, delete 20
              H -> 10 -> nullptr                                   siz 1
    pop()     topNode = 10, H->next = nullptr, delete 10
              H -> nullptr                                         siz 0
    pop()     isEmpty? siz == 0 YES -> ignored (H->next is null, never touched)
    peek()    isEmpty? YES          -> returns -1
    --------------------------------------------------------------------------

    Summary table
    | op       | list after the dummy  | siz | returns | note                |
    |----------|-----------------------|-----|---------|---------------------|
    | push 10  | 10                    |  1  |    -    |                     |
    | push 20  | 20 -> 10              |  2  |    -    | new node at front   |
    | push 30  | 30 -> 20 -> 10        |  3  |    -    |                     |
    | peek     | 30 -> 20 -> 10        |  3  |   30    | last in, first out  |
    | pop      | 20 -> 10              |  2  |    -    | 30 unlinked, freed  |
    | peek     | 20 -> 10              |  2  |   20    |                     |
    | pop      | 10                    |  1  |    -    |                     |
    | pop      | (empty)               |  0  |    -    |                     |
    | pop      | (empty)               |  0  |    -    | ignored, empty      |
    | peek     | (empty)               |  0  |   -1    | sentinel for empty  |

    Every push and pop changed only H->next and one node next to it, never
    walking the list - that is the O(1) claim. The dummy H is still there at
    the end; the destructor is what finally frees it.
*/
