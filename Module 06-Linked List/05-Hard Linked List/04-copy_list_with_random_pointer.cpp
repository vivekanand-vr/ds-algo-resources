#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 138) A linked list of length n is given where every node has an
// extra `random` pointer that can point to any node in the list, or to null.
// Construct a DEEP COPY of the list: exactly n brand-new nodes, where each new
// node has the same value as its original, and the new nodes' `next` and
// `random` pointers point to NEW nodes so that the copied list has the same
// shape as the original. No pointer in the copy may point into the original.
//
// Example (each node shown as [val, index of its random node or null]):
// [[7,null],[13,0],[11,4],[10,2],[1,0]]  ->  [[7,null],[13,0],[11,4],[10,2],[1,0]]
// [[1,1],[2,1]]                          ->  [[1,1],[2,1]]
// [[3,null],[3,0],[3,null]]              ->  [[3,null],[3,0],[3,null]]
// []                                     ->  []

struct Node {
  int val;
  Node* next;
  Node* random;
  Node(int x) : val(x), next(nullptr), random(nullptr) {}
};

/*
    Approach: Hash map from every original node to its copy, in two passes

    - A node's `random` can point ANYWHERE: backwards, forwards, to itself or
      to null. So while copying node i you may need the copy of a node that
      has not been created yet. A single left-to-right pass cannot always
      wire the pointers as it goes.
    - The fix is to separate "create" from "connect":
        Pass 1 - create one new node per original node (same value, null
                 pointers) and remember the pairing  original -> copy  in a
                 map.
        Pass 2 - every copy now exists, so for each original node `o` the
                 copy's pointers are just lookups:
                     copy(o)->next   = copy(o->next)
                     copy(o)->random = copy(o->random)
    - The map is what makes "the copy of that node" a one-step question. It
      is keyed by ADDRESS, not by value: values repeat (three nodes may all
      hold 3), addresses never do.
    - Null pointers need no special case: mp[nullptr] default-constructs a
      null Node*, so the copy of "null" is null. (The side effect is a
      harmless extra nullptr key in the map.)
    - Invariant after pass 1: the map has exactly one copy per original node.
      After pass 2 every copy's `next` and `random` point to copies, never to
      originals, which is what makes the copy deep.
    - Time note: std::map is a balanced tree, so every lookup costs O(log n)
      and the total is O(n log n). Swapping it for unordered_map makes each
      lookup O(1) on average and the total O(n); the algorithm is identical.
    - Alternative with O(1) extra space: weave each copy into the original
      list (A -> A' -> B -> B' ...), set copy->random = orig->random->next
      (the node after the random target IS its copy), then unzip the two
      lists and restore the original. Same O(n) time with no map, but the
      pointer surgery is easier to get wrong.
    - Alternative in one pass: create each copy lazily the first time any
      pointer needs it (a "get or create" lookup). Same map, one traversal.

    Algorithm Steps
    ----------------
    1. Create an empty map  mp: original node -> copy.
    2. Walk the list: for every node `temp`, set mp[temp] = new Node(temp->val).
    3. Walk the list again: for every node `temp`,
         mp[temp]->random = mp[temp->random]
         mp[temp]->next   = mp[temp->next]
    4. Return mp[head] (null when the list is empty).

    Time Complexity: O(n log n) with std::map (O(n) with unordered_map) - two
                      passes over n nodes, each doing O(1) map lookups, each
                      of which costs O(log n) in a tree-based map.
    Space Complexity: O(n) - the map holds n entries, plus the n new nodes
                      that the answer itself requires.
*/

Node* copyRandomList(Node* head) {
  map<Node*, Node*> mp;  // original node -> its copy

  // pass 1: create every copy so that all pointer targets exist
  Node* temp = head;
  while (temp) {
    mp[temp] = new Node(temp->val);
    temp = temp->next;
  }

  // pass 2: connect each copy to the COPIES of its next and random nodes
  temp = head;
  while (temp) {
    mp[temp]->random = mp[temp->random];  // a null random maps to null
    mp[temp]->next = mp[temp->next];      // so does the last node's next
    temp = temp->next;
  }

  return mp[head];  // an empty list gives nullptr
}

// ---------------- helpers for main() ----------------

// spec[i] = {value, index of the random node, or -1 for null}
Node* buildList(const vector<pair<int, int>>& spec) {
  vector<Node*> nodes;
  for (auto& s : spec) nodes.push_back(new Node(s.first));
  for (size_t i = 0; i < nodes.size(); ++i) {
    if (i + 1 < nodes.size()) nodes[i]->next = nodes[i + 1];
    if (spec[i].second != -1) nodes[i]->random = nodes[spec[i].second];
  }
  return nodes.empty() ? nullptr : nodes[0];
}

void printList(Node* head) {
  map<Node*, int> index;  // node -> position, to print each random as an index
  int pos = 0;
  for (Node* t = head; t; t = t->next) index[t] = pos++;

  if (!head) {
    cout << "(empty)";
  }
  for (Node* t = head; t; t = t->next) {
    cout << "[" << t->val << ",";
    if (t->random) {
      cout << index[t->random];
    } else {
      cout << "null";
    }
    cout << "]" << (t->next ? " " : "");
  }
  cout << endl;
}

// true if no node of `copy` is also a node of `original`
bool isDeepCopy(Node* original, Node* copy) {
  set<Node*> originals;
  for (Node* t = original; t; t = t->next) originals.insert(t);
  for (Node* t = copy; t; t = t->next) {
    if (originals.count(t)) return false;
    if (t->random && originals.count(t->random)) return false;
  }
  return true;
}

void freeList(Node* head) {  // random pointers are not owned, only next is
  while (head) {
    Node* nextNode = head->next;
    delete head;
    head = nextNode;
  }
}

int main() {
  vector<vector<pair<int, int>>> tests = {
      {{7, -1}, {13, 0}, {11, 4}, {10, 2}, {1, 0}},
      {{1, 1}, {2, 1}},
      {{3, -1}, {3, 0}, {3, -1}},
      {}};

  for (auto& spec : tests) {
    Node* original = buildList(spec);
    Node* copy = copyRandomList(original);

    cout << "Original: ";
    printList(original);
    cout << "Copy:     ";
    printList(copy);
    cout << "Deep copy (no shared nodes): "
         << (isDeepCopy(original, copy) ? "yes" : "NO") << endl
         << endl;

    freeList(original);
    freeList(copy);
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: [[7,null],[13,0],[11,4],[10,2],[1,0]]
    ==========================================================================

    Nodes (letters are the originals, primes are the copies):

      index:    0     1     2     3     4
      node:     A     B     C     D     E
      val:      7     13    11    10    1
      random:   null  A     E     C     A

         A ---> B ---> C ---> D ---> E ---> null          (next)

         random:  A -> null,  B -> A,  C -> E,  D -> C,  E -> A

    Tracked state:
      mp    - map from original node to its copy
      temp  - the original node currently being processed

    --------------------------------------------------------------------------
    Pass 1: create the copies (no pointers set yet)
      | temp | action              | mp after                           |
      |------|---------------------|------------------------------------|
      |  A   | mp[A] = new Node(7) | {A:A'}                             |
      |  B   | mp[B] = new Node(13)| {A:A', B:B'}                       |
      |  C   | mp[C] = new Node(11)| {A:A', B:B', C:C'}                 |
      |  D   | mp[D] = new Node(10)| {A:A', B:B', C:C', D:D'}           |
      |  E   | mp[E] = new Node(1) | {A:A', B:B', C:C', D:D', E:E'}     |
      temp = null, pass 1 ends. Five copies exist, all with null pointers.
    --------------------------------------------------------------------------
    Pass 2: connect the copies
      | temp | mp[temp]->random = mp[temp->random] | mp[temp]->next = mp[temp->next] |
      |------|-------------------------------------|---------------------------------|
      |  A   | mp[null]  -> null            | mp[B] -> B'              |
      |  B   | mp[A]     -> A'              | mp[C] -> C'              |
      |  C   | mp[E]     -> E'              | mp[D] -> D'              |
      |  D   | mp[C]     -> C'              | mp[E] -> E'              |
      |  E   | mp[A]     -> A'              | mp[null]  -> null        |
      (each row sets the pointers of the COPY of temp, e.g. row A sets
       A'.random = null and A'.next = B')
      Note C: its random E comes LATER in the list, yet E' already exists
      because pass 1 created every copy first. That is the whole reason for
      two passes.
    --------------------------------------------------------------------------

    RETURN mp[A] = A'

      A' ---> B' ---> C' ---> D' ---> E' ---> null
      random: A'=null, B'=A', C'=E', D'=C', E'=A'
      -> [[7,null],[13,0],[11,4],[10,2],[1,0]]       same shape, all new nodes

    Summary table
    | stage  | what exists                                  | pointers set        |
    |--------|----------------------------------------------|---------------------|
    | start  | A B C D E                                    | -                   |
    | pass 1 | A B C D E + A' B' C' D' E'                   | none on the copies  |
    | pass 2 | same ten nodes                               | all copy pointers   |

    ==========================================================================
    Why the map is keyed by address: list = [[3,null],[3,0],[3,null]]
    ==========================================================================
    All three nodes hold 3. A map keyed by VALUE would collapse them into one
    entry and every pointer would end up at the same copy. Keyed by address
    each node gets its own entry, so the three copies stay distinct.

    Edge cases
    - empty list      : both loops are skipped; mp[head] with head == nullptr
                        returns nullptr.
    - random is null  : mp[nullptr] is a null pointer, so the copy's random is
                        null too.
    - random is self  : mp[temp->random] is mp[temp], the node's own copy.
*/
