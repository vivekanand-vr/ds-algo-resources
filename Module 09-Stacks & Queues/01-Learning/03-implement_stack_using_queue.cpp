class myQueue {

  public:
    int* arr;
    int capacity;
    int front;
    int rear;
    int size;
    
    myQueue(int n) {
        // Define Data Structures
        arr = new int[n];
        front = 0;
        rear = -1;
        size = 0;
        capacity = n;
    }

    bool isEmpty() {
        // check if the queue is empty
        return size == 0;
    }

    bool isFull() {
        // check if the queue is full
        return size == capacity;
    }

    void enqueue(int x) {
        // Adds an element x at the rear of the queue.
        if(isFull()){
            return;
        }
        
        rear = (rear + 1) % capacity;
        arr[rear] = x;
        size++;
    }

    void dequeue() {
        // Removes the front element of the queue.
        if(isEmpty()){
            return;
        }
        
        front = (front + 1) % capacity;
        size--;
    }

    int getFront() {
        if(isEmpty()) return -1;
        // Returns the front element of the queue.
        return arr[front];
    }

    int getRear() {
        // Return the last element of queue
        if(isEmpty()) return -1;
        return arr[rear];
        
    }
};