#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 146) Design a data structure for a Least Recently Used (LRU)
//    cache.
//    - LRUCache(int capacity)  makes a cache that holds at most capacity keys.
//    - int get(int key)        returns the value of key if it is present,
//                              otherwise -1. Reading a key counts as using it.
//    - void put(int key, int value)  updates the value if key is present,
//                              otherwise adds it. If that makes the cache hold
//                              more than capacity keys, evict the least
//                              recently used key first.
//    get and put must each run in O(1) average time.
//
// Example:
//   LRUCache(2)
//   put(1, 1)   cache {1=1}
//   put(2, 2)   cache {1=1, 2=2}
//   get(1)   -> 1          (1 is now the most recent)
//   put(3, 3)   2 is the least recent: evict it -> {1=1, 3=3}
//   get(2)   -> -1
//   put(4, 4)   1 is the least recent: evict it -> {3=3, 4=4}
//   get(1)   -> -1
//   get(3)   -> 3
//   get(4)   -> 4

/*
    Approach: Hash map + doubly linked list ordered by recency

    - Two needs pull in different directions:
        * find a key fast                    -> a hash map
        * know which key was used longest ago, and move a key to "just used"
          fast                               -> a list kept in recency order
    - Keep a doubly linked list of nodes, most recent right after head, least
      recent right before tail. The map stores key -> node pointer, so a node
      is found in O(1) and, being doubly linked, can be unlinked in O(1)
      without searching for its neighbour.
    - head and tail are dummy nodes that are never removed. Every real node
      then always has a prev and a next, so insert and remove need no
      "is this the first / last node?" checks.
    - get(key): missing -> -1. Present -> move the node to the front (it was
      just used) and return its value.
    - put(key, value): present -> update the value and move it to the front.
      Missing -> if the cache is full, evict tail->prev (the least recent
      node) from both the list and the map; then insert the new node at the
      front.
    - Evicting before inserting keeps the cache at capacity at all times, and
      makes sure the new key is never the one thrown out.

    Algorithm Steps
    ----------------
    remove(node): node->prev->next = node->next; node->next->prev = node->prev
    addFront(node): link node between head and head->next
    get(key):
      1. If key is not in the map, return -1.
      2. Move its node to the front, return its value.
    put(key, value):
      1. If key is in the map: set the value, move the node to the front, done.
      2. If size == capacity: take lru = tail->prev, remove it from the list,
         erase its key from the map, delete it.
      3. Make a node, add it at the front, store it in the map.

    Time Complexity: O(1) average for get and put - one hash lookup plus a
                     constant number of pointer changes
    Space Complexity: O(capacity) - one node and one map entry per key
*/
class LRUCache {
  struct Node {
    int key, val;
    Node *prev = nullptr, *next = nullptr;
    Node(int k, int v) : key(k), val(v) {}
  };

  int cap;
  unordered_map<int, Node*> mp;  // key -> its node in the list
  Node* head;                    // dummy: head->next is the most recent
  Node* tail;                    // dummy: tail->prev is the least recent

  void remove(Node* node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
  }

  void addFront(Node* node) {
    node->next = head->next;
    node->prev = head;
    head->next->prev = node;
    head->next = node;
  }

public:
  LRUCache(int capacity) : cap(capacity) {
    head = new Node(-1, -1);
    tail = new Node(-1, -1);
    head->next = tail;
    tail->prev = head;
  }

  int get(int key) {
    if (!mp.count(key)) return -1;
    Node* node = mp[key];
    remove(node);    // reading counts as a use:
    addFront(node);  // move it to the most recent end
    return node->val;
  }

  void put(int key, int value) {
    if (mp.count(key)) {
      Node* node = mp[key];
      node->val = value;
      remove(node);
      addFront(node);
      return;
    }
    if ((int)mp.size() == cap) {
      Node* lru = tail->prev;  // least recently used real node
      remove(lru);
      mp.erase(lru->key);  // the node keeps its key so the map entry can go too
      delete lru;
    }
    Node* node = new Node(key, value);
    addFront(node);
    mp[key] = node;
  }

  ~LRUCache() {
    Node* curr = head;
    while (curr) {
      Node* nxt = curr->next;
      delete curr;
      curr = nxt;
    }
  }
};

int main() {
  LRUCache cache(2);
  cache.put(1, 1);
  cache.put(2, 2);
  cout << "get(1) = " << cache.get(1) << endl;  // 1
  cache.put(3, 3);                               // evicts 2
  cout << "get(2) = " << cache.get(2) << endl;  // -1
  cache.put(4, 4);                               // evicts 1
  cout << "get(1) = " << cache.get(1) << endl;  // -1
  cout << "get(3) = " << cache.get(3) << endl;  // 3
  cout << "get(4) = " << cache.get(4) << endl;  // 4

  LRUCache one(1);
  one.put(5, 50);
  one.put(5, 55);  // update, no eviction
  cout << "\ncapacity 1: get(5) = " << one.get(5) << endl;  // 55
  one.put(6, 60);  // evicts 5
  cout << "capacity 1: get(5) = " << one.get(5) << ", get(6) = " << one.get(6) << endl;  // -1, 60
  return 0;
}

/*
    ==========================================================================
    DRY RUN: capacity 2
    ==========================================================================

    Tracked state:
      list - the real nodes between the dummies, most recent first,
             written key=value
      mp   - the keys in the map (each points at its node)

    | call      | what happens                                   | list (recent -> old) | returns |
    |-----------|------------------------------------------------|----------------------|---------|
    | put(1, 1) | new key, size 0 < 2: add at front              | 1=1                  |         |
    | put(2, 2) | new key, size 1 < 2: add at front              | 2=2, 1=1             |         |
    | get(1)    | found: move 1 to the front                     | 1=1, 2=2             | 1       |
    | put(3, 3) | new key, size 2 == 2: evict tail->prev = 2     | 3=3, 1=1             |         |
    | get(2)    | 2 is not in mp                                 | 3=3, 1=1             | -1      |
    | put(4, 4) | new key, full: evict tail->prev = 1            | 4=4, 3=3             |         |
    | get(1)    | 1 is not in mp                                 | 4=4, 3=3             | -1      |
    | get(3)    | found: move 3 to the front                     | 3=3, 4=4             | 3       |
    | get(4)    | found: move 4 to the front                     | 4=4, 3=3             | 4       |

    The get(1) on row 3 is what saves 1 from the next eviction: without it,
    1 would be the oldest and put(3, 3) would evict 1 instead of 2.

    Pointer changes in addFront(node) when the list is head <-> A <-> ... :
      node->next = A, node->prev = head, A->prev = node, head->next = node
    The order matters only for the last two: head->next must be read (as A)
    before it is overwritten, which is why A->prev = node comes first.

    Why the node stores its key: on eviction we only hold the node
    (tail->prev), and the map is keyed by key, so without node->key the map
    entry could not be erased in O(1).
*/
