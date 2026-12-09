#include <bits/stdc++.h>
using namespace std;

// Q: Implement a queue using a singly linked list. It must support:
//   - isEmpty()  : true if the queue has no elements
//   - enqueue(x) : add x at the rear of the queue
//   - dequeue()  : remove the front element; ignored if the queue is empty
//   - getFront() : return the front element, or -1 if the queue is empty
//   - size()     : return the number of elements in the queue
//
// Example:
// myQueue q;
// q.enqueue(10); q.enqueue(20); q.enqueue(30)
// q.getFront() -> 10,  q.size() -> 3
// q.dequeue();  q.getFront() -> 20
// q.dequeue(); q.dequeue(); q.dequeue()   -> last dequeue ignored (empty)
// q.getFront() -> -1
// q.enqueue(40); q.getFront() -> 40      (queue reusable after emptying)

/*
    Approach: Singly linked list with a dummy head and a tail pointer

    - A queue touches BOTH ends: enqueue at the rear, dequeue at the front.
      In a singly linked list:
        - removing the FIRST node is O(1) (just move the pointer past it),
        - adding after the LAST node is O(1) IF we keep a pointer to it.
      So: front of the queue = front of the list, rear = end of the list,
      and keep a `tail` pointer to the last node. (The other way round would
      need to remove the last node, which needs the node before it - an O(n)
      walk in a singly linked list.)
    - A dummy node `head` (value unused) sits permanently in front:
        head(dummy) -> front -> ... -> rear(tail) -> nullptr
      The front element is always head->next.
    - `tail` points at the LAST REAL node, or at the dummy when the queue is
      empty. With that rule, enqueue never needs a special case: whether the
      queue is empty or not, the new node goes after `tail`:
        tail->next = new node; tail = tail->next.
    - dequeue unlinks head->next by pointing head past it. The one edge case:
      if the removed node was also the last one (the queue had one element),
      `tail` was pointing at it, so tail must go back to the dummy -
      otherwise it would dangle at freed memory and the next enqueue would
      write into it.
    - getFront returns the sentinel -1 when empty; size() returns `siz`,
      kept up to date by enqueue / dequeue, so it is O(1).
    - No capacity: every enqueue allocates a node, so the queue is never full.
      The destructor frees every node (dummy included) and copying is
      blocked, so two queues never share (and double-free) one list.
    - Alternative (not applied here): no dummy, with `Node* front` and
      `Node* rear` both nullptr when empty. Then enqueue needs an
      "if empty, front = rear = node" branch and dequeue needs
      "if front became null, rear = null too". The dummy removes the first
      branch; the tail reset in dequeue is needed either way.

    Algorithm Steps
    ----------------
    1. Constructor: head = new Node(0) (dummy), tail = head, siz = 0.
    2. isEmpty(): return siz == 0.
    3. enqueue(x): tail->next = new Node(x); tail = tail->next; siz++.
    4. dequeue():  if empty return;
                   frontNode = head->next; head->next = frontNode->next;
                   if frontNode == tail, tail = head;
                   delete frontNode; siz--.
    5. getFront(): if empty return -1, else return head->next->data.
    6. size():     return siz.
    7. Destructor: walk from head, deleting every node.

    Time Complexity: O(1) for enqueue, dequeue, getFront, isEmpty and size -
                      each touches only head, tail and the nodes next to them.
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

class myQueue {
  Node* head;  // dummy node; head->next is the front element
  Node* tail;  // last real node, or the dummy when the queue is empty
  int siz;     // number of elements in the queue

 public:
  myQueue() {
    head = new Node(0);
    tail = head;
    siz = 0;
  }

  // the queue owns its nodes: free them all, and forbid copies that would
  // share them
  ~myQueue() {
    while (head != nullptr) {
      Node* nxt = head->next;
      delete head;
      head = nxt;
    }
  }
  myQueue(const myQueue&) = delete;
  myQueue& operator=(const myQueue&) = delete;

  bool isEmpty() { return siz == 0; }

  void enqueue(int x) {
    // adds x after the last node - works for an empty queue too, since
    // tail is then the dummy
    tail->next = new Node(x);
    tail = tail->next;
    siz++;
  }

  void dequeue() {
    // removes the front element, if there is one
    if (isEmpty()) return;

    Node* frontNode = head->next;
    head->next = frontNode->next;  // skip over the old front

    // removing the only element: tail pointed at it, so reset it to the dummy
    if (frontNode == tail) tail = head;

    delete frontNode;
    siz--;
  }

  int getFront() {
    // returns the front element, -1 when the queue is empty
    if (isEmpty()) return -1;
    return head->next->data;
  }

  int size() { return siz; }
};

int main() {
  myQueue q;

  q.enqueue(10);
  q.enqueue(20);
  q.enqueue(30);
  cout << "front after enqueue 10, 20, 30 : " << q.getFront() << endl;  // 10
  cout << "size                           : " << q.size() << endl;      // 3

  q.dequeue();
  cout << "front after dequeue            : " << q.getFront() << endl;  // 20

  q.dequeue();
  q.dequeue();  // removes the last element -> tail goes back to the dummy
  q.dequeue();  // ignored: the queue is empty
  cout << "front on empty queue           : " << q.getFront() << endl;  // -1
  cout << "isEmpty                        : "
       << (q.isEmpty() ? "true" : "false") << endl;                     // true

  q.enqueue(40);  // only works because tail was reset
  cout << "front after enqueue 40         : " << q.getFront() << endl;  // 40
  cout << "size                           : " << q.size() << endl;      // 1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: enqueue 10, 20, 30, getFront, dequeue, getFront, dequeue,
             dequeue, dequeue, getFront, enqueue 40, getFront
    ==========================================================================

    Tracked state:
      list - written from the dummy H onwards; the node after H is the front
      tail - the node `tail` points at
      siz  - number of real nodes

    Initial state: H -> nullptr, tail = H, siz = 0

    --------------------------------------------------------------------------
    enqueue(10)  H->next = node(10), tail = 10
                 H -> 10 -> nullptr                        tail 10   siz 1
    enqueue(20)  10->next = node(20), tail = 20
                 H -> 10 -> 20 -> nullptr                  tail 20   siz 2
    enqueue(30)  20->next = node(30), tail = 30
                 H -> 10 -> 20 -> 30 -> nullptr            tail 30   siz 3
    getFront()   H->next->data = 10

    dequeue()    frontNode = 10, H->next = 20, 10 != tail, delete 10
                 H -> 20 -> 30 -> nullptr                  tail 30   siz 2
    getFront()   H->next->data = 20

    dequeue()    frontNode = 20, H->next = 30, 20 != tail, delete 20
                 H -> 30 -> nullptr                        tail 30   siz 1
    dequeue()    frontNode = 30, H->next = nullptr,
                 30 == tail YES -> tail = H, delete 30
                 H -> nullptr                              tail H    siz 0
    dequeue()    isEmpty? YES -> ignored
    getFront()   isEmpty? YES -> returns -1

    enqueue(40)  H->next = node(40), tail = 40   (tail was H, so this is
                                                  just the normal rule)
                 H -> 40 -> nullptr                        tail 40   siz 1
    getFront()   H->next->data = 40
    --------------------------------------------------------------------------

    Summary table
    | op          | list after the dummy | tail | siz | returns | note         |
    |-------------|----------------------|------|-----|---------|--------------|
    | enqueue 10  | 10                   |  10  |  1  |    -    | tail was H   |
    | enqueue 20  | 10 -> 20             |  20  |  2  |    -    |              |
    | enqueue 30  | 10 -> 20 -> 30       |  30  |  3  |    -    |              |
    | getFront    | 10 -> 20 -> 30       |  30  |  3  |   10    | first in     |
    | dequeue     | 20 -> 30             |  30  |  2  |    -    |              |
    | getFront    | 20 -> 30             |  30  |  2  |   20    |              |
    | dequeue     | 30                   |  30  |  1  |    -    |              |
    | dequeue     | (empty)              |  H   |  0  |    -    | tail reset   |
    | dequeue     | (empty)              |  H   |  0  |    -    | ignored      |
    | getFront    | (empty)              |  H   |  0  |   -1    | sentinel     |
    | enqueue 40  | 40                   |  40  |  1  |    -    | reuse works  |
    | getFront    | 40                   |  40  |  1  |   40    |              |

    Elements left in the order they arrived (10, 20, 30): FIFO. The
    "tail reset" row is the one to remember - without it, tail would still
    point at the freed node 30, and enqueue(40) would write into freed
    memory while H->next stayed nullptr, so 40 would never be seen.
*/
