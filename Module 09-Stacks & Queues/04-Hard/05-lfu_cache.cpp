#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 460) Design a data structure for a Least Frequently Used (LFU)
//    cache.
//    - LFUCache(int capacity)  makes a cache that holds at most capacity keys.
//    - int get(int key)        returns the value of key if it is present,
//                              otherwise -1.
//    - void put(int key, int value)  updates the value if key is present,
//                              otherwise adds it. When the cache is full,
//                              first evict the key used the fewest times.
//                              If several keys tie on that count, evict the
//                              least recently used one among them.
//    Every get and put of a key adds 1 to its use counter. A new key starts
//    with a counter of 1. get and put must each run in O(1) average time.
//
// Example:
//   LFUCache(2)
//   put(1, 1)   counts {1:1}
//   put(2, 2)   counts {1:1, 2:1}
//   get(1)   -> 1          counts {1:2, 2:1}
//   put(3, 3)   2 has the lowest count: evict it -> counts {1:2, 3:1}
//   get(2)   -> -1
//   get(3)   -> 3          counts {1:2, 3:2}
//   put(4, 4)   1 and 3 tie on 2, and 1 was used longer ago: evict 1
//   get(1)   -> -1
//   get(3)   -> 3
//   get(4)   -> 4

/*
    Approach: One recency list per use count, plus the lowest count

    - Eviction needs "fewest uses, and among those the least recent". So group
      the keys by their use count, and keep each group as a list in recency
      order, just like an LRU cache: most recent at the front, least recent at
      the back.
    - freqList[f] = list of the nodes used exactly f times.
      keyNode[key] = an iterator to the key's node inside its list, so the
      node can be found and unlinked in O(1).
    - minFreq = the smallest count that has any key. The victim is always
      freqList[minFreq].back().
    - Using a key (get, or put on an existing key) moves its node from
      freqList[f] to the front of freqList[f + 1]. If that empties
      freqList[f] and f was minFreq, the lowest count is now f + 1 - no search
      needed, because this key just went from f to f + 1.
    - A new key has count 1, the lowest possible, so after inserting one
      minFreq is always 1.
    - minFreq never has to be recomputed after an eviction, because an
      eviction is always followed straight away by inserting a new key, which
      sets minFreq to 1.
    - Capacity 0 can hold nothing: put does nothing.

    Algorithm Steps
    ----------------
    touch(key):
      1. it = keyNode[key], f = it->freq.
      2. Splice the node to the front of freqList[f + 1], with freq f + 1.
      3. If freqList[f] is now empty: erase it, and if minFreq == f,
         minFreq = f + 1.
    get(key): missing -> -1. Otherwise touch(key) and return the value.
    put(key, value):
      1. If cap == 0, return.
      2. If key is present: set the value, touch(key), return.
      3. If the cache is full: the victim is freqList[minFreq].back(). Erase
         its key from keyNode and pop it; if that list is now empty, erase it.
      4. Push {key, value, 1} to the front of freqList[1], store the iterator
         in keyNode, set minFreq = 1.

    Time Complexity: O(1) average for get and put - hash lookups, and splice /
                     push / pop on std::list are all constant time
    Space Complexity: O(capacity) - one node and a few map entries per key
*/
class LFUCache {
  struct Node {
    int key, val, freq;
  };

  int cap;
  int minFreq = 0;                                   // lowest count that has a key
  unordered_map<int, list<Node>> freqList;           // count -> nodes, most recent first
  unordered_map<int, list<Node>::iterator> keyNode;  // key -> its node

  // the key was used once more: move it up one count, to the most recent end
  void touch(int key) {
    auto it = keyNode[key];
    int f = it->freq;
    auto& from = freqList[f];
    auto& to = freqList[f + 1];
    it->freq = f + 1;
    to.splice(to.begin(), from, it);  // moves the node, the iterator stays valid
    if (from.empty()) {
      freqList.erase(f);
      if (minFreq == f) minFreq = f + 1;  // this key was the last one at the lowest count
    }
  }

public:
  LFUCache(int capacity) : cap(capacity) {}

  int get(int key) {
    if (!keyNode.count(key)) return -1;
    touch(key);
    return keyNode[key]->val;
  }

  void put(int key, int value) {
    if (cap == 0) return;
    if (keyNode.count(key)) {
      keyNode[key]->val = value;
      touch(key);
      return;
    }
    if ((int)keyNode.size() == cap) {
      auto& lowest = freqList[minFreq];
      keyNode.erase(lowest.back().key);  // least recent among the least used
      lowest.pop_back();
      if (lowest.empty()) freqList.erase(minFreq);
    }
    freqList[1].push_front({key, value, 1});
    keyNode[key] = freqList[1].begin();
    minFreq = 1;  // a brand new key always has the lowest count
  }
};

int main() {
  LFUCache cache(2);
  cache.put(1, 1);
  cache.put(2, 2);
  cout << "get(1) = " << cache.get(1) << endl;  // 1
  cache.put(3, 3);                               // evicts 2
  cout << "get(2) = " << cache.get(2) << endl;  // -1
  cout << "get(3) = " << cache.get(3) << endl;  // 3
  cache.put(4, 4);                               // evicts 1 (tie with 3, older)
  cout << "get(1) = " << cache.get(1) << endl;  // -1
  cout << "get(3) = " << cache.get(3) << endl;  // 3
  cout << "get(4) = " << cache.get(4) << endl;  // 4

  LFUCache empty(0);
  empty.put(1, 1);
  cout << "\ncapacity 0: get(1) = " << empty.get(1) << endl;  // -1
  return 0;
}

/*
    ==========================================================================
    DRY RUN: capacity 2
    ==========================================================================

    Tracked state:
      lists   - freqList, each count with its keys, most recent first,
                written f: [key=value, ...]
      minFreq - the lowest count that has a key

    | call      | what happens                                       | lists                  | minFreq | returns |
    |-----------|----------------------------------------------------|------------------------|---------|---------|
    | put(1, 1) | new key into list 1                                | 1: [1=1]               | 1       |         |
    | put(2, 2) | new key into list 1, at the front                  | 1: [2=2, 1=1]          | 1       |         |
    | get(1)    | 1 moves from list 1 to list 2                      | 1: [2=2]  2: [1=1]     | 1       | 1       |
    | put(3, 3) | full: victim = back of list 1 = 2; insert 3        | 1: [3=3]  2: [1=1]     | 1       |         |
    | get(2)    | 2 is gone                                          | unchanged              | 1       | -1      |
    | get(3)    | 3 moves to list 2; list 1 is empty and was minFreq | 2: [3=3, 1=1]          | 2       | 3       |
    | put(4, 4) | full: victim = back of list 2 = 1; insert 4        | 1: [4=4]  2: [3=3]     | 1       |         |
    | get(1)    | 1 is gone                                          | unchanged              | 1       | -1      |
    | get(3)    | 3 moves to list 3                                  | 1: [4=4]  3: [3=3]     | 1       | 3       |
    | get(4)    | 4 moves to list 2; list 1 empties, minFreq 1 -> 2  | 2: [4=4]  3: [3=3]     | 2       | 4       |

    The tie on put(4, 4): keys 1 and 3 were both used twice. Within list 2, 3
    was moved in later, so it sits at the front and 1 at the back. Evicting
    from the back of the minFreq list breaks the tie by recency, exactly as
    the statement asks.

    Why splice: it relinks the existing node into the other list instead of
    copying it, so the iterator stored in keyNode still points at the right
    node afterwards and does not need updating.
*/
