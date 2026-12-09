#include <bits/stdc++.h>
using namespace std;

// Q: Implement a queue of fixed capacity n that supports these operations:
//   - isEmpty()    : true if the queue has no elements
//   - isFull()     : true if the queue already holds n elements
//   - enqueue(x)   : insert x at the rear; ignored if the queue is full
//   - dequeue()    : remove the front element; ignored if the queue is empty
//   - getFront()   : return the front element, or -1 if the queue is empty
//   - getRear()    : return the rear element, or -1 if the queue is empty
//
// Example:
// myQueue q(3);
// q.enqueue(1); q.enqueue(2); q.enqueue(3); q.enqueue(4)  -> 4 ignored (full)
// q.getFront() -> 1,  q.getRear() -> 3
// q.dequeue(); q.enqueue(4)   -> 4 reuses the slot freed by 1
// q.getFront() -> 2,  q.getRear() -> 4

/*
    Approach: Circular array with `front`, `rear` and `size`

    - A queue touches BOTH ends: enqueue at the rear, dequeue at the front.
      The naive array version keeps the front at index 0 and shifts every
      element left on dequeue - that is O(n) per dequeue.
    - Instead, let the front move: `front` is the index of the oldest element,
      `rear` the index of the newest. Dequeue is just front++, enqueue is
      rear++ then write - nothing shifts, so both are O(1).
    - Moving both indices only forward would run off the end of the array
      while the freed slots at the start sit unused. So both indices wrap
      around with % capacity: after the last slot comes slot 0 again. The
      array is used as a ring.
    - `rear` starts at -1 so the first enqueue lands on (-1 + 1) % n = 0, the
      same slot `front` points at.
    - `size` counts the elements. It is needed because with wrap-around,
      `front` and `rear` alone sit in the same relative position (front is
      one slot after rear) both when the queue is empty and when it is full.
      With `size`, isEmpty is size == 0 and isFull is size == capacity.
    - enqueue checks isFull first and dequeue checks isEmpty first, so a full
      queue never overwrites the front and an empty one never moves `front`
      past `rear`. getFront / getRear return the sentinel -1 when empty.
    - The array comes from `new int[n]` because n is only known at run time,
      so the class needs a destructor to delete[] it, and copying is blocked
      so two queues never share (and double-free) one array.
    - Alternative (not applied here): std::queue<int> or a deque<int> do all
      of this with no capacity limit, but hide the front/rear bookkeeping that
      this exercise is meant to show.

    Algorithm Steps
    ----------------
    1. Constructor(n): capacity = n, arr = new int[n], front = 0, rear = -1,
       size = 0.
    2. isEmpty(): return size == 0.
    3. isFull():  return size == capacity.
    4. enqueue(x): if not full, rear = (rear + 1) % capacity, arr[rear] = x,
       size++.
    5. dequeue():  if not empty, front = (front + 1) % capacity, size--.
    6. getFront(): if empty return -1, else return arr[front].
    7. getRear():  if empty return -1, else return arr[rear].
    8. Destructor: delete[] arr.

    Time Complexity: O(1) for every operation - each is a comparison plus one
                      index update or one array access; nothing is shifted.
    Space Complexity: O(n) - the array of capacity n is allocated up front.
*/

class myQueue {
  int* arr;
  int capacity;  // the fixed capacity of the queue
  int front;     // index of the oldest element
  int rear;      // index of the newest element (-1 before the first enqueue)
  int size;      // number of elements currently in the queue

 public:
  myQueue(int n) {
    arr = new int[n];
    capacity = n;
    front = 0;
    rear = -1;
    size = 0;
  }

  // the queue owns its array: free it, and forbid copies that would share it
  ~myQueue() { delete[] arr; }
  myQueue(const myQueue&) = delete;
  myQueue& operator=(const myQueue&) = delete;

  bool isEmpty() { return size == 0; }

  bool isFull() { return size == capacity; }

  void enqueue(int x) {
    // adds x at the rear of the queue, if there is room
    if (isFull()) return;

    rear = (rear + 1) % capacity;  // wrap to slot 0 after the last slot
    arr[rear] = x;
    size++;
  }

  void dequeue() {
    // removes the front element, if there is one
    if (isEmpty()) return;

    front = (front + 1) % capacity;  // the old front value is simply left behind
    size--;
  }

  int getFront() {
    // returns the front element, -1 when the queue is empty
    if (isEmpty()) return -1;
    return arr[front];
  }

  int getRear() {
    // returns the rear element, -1 when the queue is empty
    if (isEmpty()) return -1;
    return arr[rear];
  }
};

int main() {
  myQueue q(3);

  q.enqueue(1);
  q.enqueue(2);
  q.enqueue(3);
  q.enqueue(4);  // ignored: the queue is full
  cout << "front / rear after 1,2,3,4 : " << q.getFront() << " / "
       << q.getRear() << endl;  // 1 / 3
  cout << "isFull                     : " << (q.isFull() ? "true" : "false")
       << endl;  // true

  q.dequeue();
  q.enqueue(4);  // wraps around into slot 0
  cout << "front / rear after wrap    : " << q.getFront() << " / "
       << q.getRear() << endl;  // 2 / 4

  q.dequeue();
  q.dequeue();
  cout << "front / rear, one left     : " << q.getFront() << " / "
       << q.getRear() << endl;  // 4 / 4

  q.dequeue();
  q.dequeue();  // ignored: the queue is empty
  cout << "front on empty queue       : " << q.getFront() << endl;  // -1
  cout << "isEmpty                    : " << (q.isEmpty() ? "true" : "false")
       << endl;  // true
  return 0;
}

/*
    ==========================================================================
    DRY RUN: capacity n = 3, operations: enqueue 1, 2, 3, 4, dequeue,
             enqueue 4, dequeue, dequeue, dequeue, dequeue
    ==========================================================================

    Tracked state:
      arr      - the array of 3 slots, used as a ring
      front    - index of the oldest element
      rear     - index of the newest element
      size     - number of elements (full when size == 3)

    Initial state: arr = [_, _, _], front = 0, rear = -1, size = 0

    --------------------------------------------------------------------------
    enqueue(1)  full? 0 != 3 no  -> rear = 0, arr[0] = 1   arr = [1, _, _]  size 1
    enqueue(2)  full? 1 != 3 no  -> rear = 1, arr[1] = 2   arr = [1, 2, _]  size 2
    enqueue(3)  full? 2 != 3 no  -> rear = 2, arr[2] = 3   arr = [1, 2, 3]  size 3
    enqueue(4)  full? 3 == 3 YES -> ignored
    getFront()  arr[front=0] = 1      getRear()  arr[rear=2] = 3

    dequeue()   not empty        -> front = 1                               size 2
                                    (1 is still in arr[0], but outside the
                                     queue, so that slot is free)
    enqueue(4)  full? 2 != 3 no  -> rear = (2 + 1) % 3 = 0  <- WRAP AROUND
                                    arr[0] = 4              arr = [4, 2, 3]  size 3
    getFront()  arr[front=1] = 2      getRear()  arr[rear=0] = 4

    dequeue()   not empty        -> front = 2                               size 2
    dequeue()   not empty        -> front = (2 + 1) % 3 = 0 <- WRAP AROUND   size 1
    getFront()  arr[0] = 4            getRear()  arr[0] = 4   (front == rear)

    dequeue()   not empty        -> front = 1                               size 0
    dequeue()   empty? YES       -> ignored
    getFront()  empty            -> -1
    --------------------------------------------------------------------------

    Summary table
    | op         | front | rear | size | queue (front -> rear) | returns |
    |------------|-------|------|------|-----------------------|---------|
    | enqueue 1  |   0   |  0   |  1   | [1]                   |    -    |
    | enqueue 2  |   0   |  1   |  2   | [1, 2]                |    -    |
    | enqueue 3  |   0   |  2   |  3   | [1, 2, 3]             |    -    |
    | enqueue 4  |   0   |  2   |  3   | [1, 2, 3]             | ignored |
    | dequeue    |   1   |  2   |  2   | [2, 3]                |    -    |
    | enqueue 4  |   1   |  0   |  3   | [2, 3, 4]             | wraps   |
    | dequeue    |   2   |  0   |  2   | [3, 4]                |    -    |
    | dequeue    |   0   |  0   |  1   | [4]                   | wraps   |
    | dequeue    |   1   |  0   |  0   | []                    |    -    |
    | dequeue    |   1   |  0   |  0   | []                    | ignored |
    | getFront   |   1   |  0   |  0   | []                    |   -1    |

    The elements leave in the order they went in (1, 2, 3, 4): the FIFO rule.
    Note the last rows: front = 1 and rear = 0 when the queue is EMPTY, and
    after the second enqueue 4 the queue was FULL with front = 1, rear = 0 too.
    The indices alone cannot tell the two apart - that is exactly why `size`
    is tracked.
*/
