#include <bits/stdc++.h>
using namespace std;

// Q: Given a connected undirected graph as an adjacency list adj with V
//    vertices (numbered 0 .. V - 1), return the breadth-first traversal of the
//    graph starting from vertex 0. Visit the neighbours of each vertex in the
//    order they appear in its list, and visit every vertex exactly once.
//
// Example:
//        0
//       /|\  //
//      2 3 1
//      |
//      4
// adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}  ->  [0, 2, 3, 1, 4]
//
// adj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}  ->  [0, 1, 2, 3, 4]
// adj = {0: []}  ->  [0]

/*
    Approach: BFS with a queue and a visited array

    - Breadth-first search explores the graph in rings around the start vertex:
      first the start, then everything one edge away, then everything two
      edges away, and so on. A queue produces exactly that order, because it
      hands back the OLDEST item first, and a vertex's neighbours are always
      added after the vertex itself.
    - Start by pushing vertex 0. Repeatedly pop the front vertex, record it, and
      push each of its neighbours that has not been seen yet.
    - A graph can have cycles and an undirected edge shows up in both lists, so
      without a memory of what was seen, the search would go round and round
      (0 -> 1 -> 0 -> 1 ...). A visited array records that.
    - Mark a vertex visited when it is PUSHED, not when it is popped. If it were
      marked on the pop, a vertex reachable from two different vertices could
      be pushed twice before its first copy is popped, and then be recorded
      twice. Marking on the push guarantees every vertex enters the queue
      exactly once.
    - The neighbours are pushed in the order of their list, so the output
      follows the adjacency list order; a different list order gives a
      different (equally valid) BFS order.
    - This visits only the vertices REACHABLE from 0. The problem says the graph
      is connected, so that is all of them. For a graph that may be
      disconnected, wrap the search in a loop over every vertex and start a new
      BFS from each vertex that is still unvisited.

    Algorithm Steps
    ----------------
    1. Create a visited array of size V, all false, and an empty queue.
    2. Push 0 and mark it visited.
    3. While the queue is not empty:
         a. Pop the front vertex u and append it to the result.
         b. For each neighbour v of u: if v is not visited, mark it visited
            and push it.
    4. Return the result.

    Time Complexity: O(V + E) - every vertex is pushed and popped once, and each
                     adjacency list is scanned once, so every edge is looked
                     at twice (once from each end)
    Space Complexity: O(V) - the visited array, the queue and the result
*/
vector<int> bfsOfGraph(int V, const vector<vector<int>>& adj) {
  vector<int> result;
  vector<bool> visited(V, false);
  queue<int> q;

  q.push(0);
  visited[0] = true;  // marked when pushed, so no vertex enters the queue twice

  while (!q.empty()) {
    int u = q.front();
    q.pop();
    result.push_back(u);

    for (int v : adj[u]) {
      if (!visited[v]) {
        visited[v] = true;
        q.push(v);
      }
    }
  }

  return result;
}

void printVector(const vector<int>& values) {
  cout << "[";
  for (int i = 0; i < (int)values.size(); ++i) {
    cout << values[i] << (i + 1 < (int)values.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}
  vector<vector<int>> adj = {{2, 3, 1}, {0}, {0, 4}, {0}, {2}};
  cout << "adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}" << endl;
  cout << "BFS from 0: ";
  printVector(bfsOfGraph(5, adj));  // [0, 2, 3, 1, 4]

  // the graph from the representation file
  adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
  cout << "\nadj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}" << endl;
  cout << "BFS from 0: ";
  printVector(bfsOfGraph(5, adj));  // [0, 1, 2, 3, 4]

  // a single vertex
  adj = vector<vector<int>>(1);  // one vertex, no neighbours
  cout << "\nadj = {0: []}" << endl;
  cout << "BFS from 0: ";
  printVector(bfsOfGraph(1, adj));  // [0]

  return 0;
}

/*
    ==========================================================================
    DRY RUN: adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}
             (answer = [0, 2, 3, 1, 4])
    ==========================================================================

            0
           /|\
          2 3 1
          |
          4

    Tracked state:
      q       - vertices waiting to be processed; written front -> back
      visited - vertices already pushed
      result  - the BFS order so far

    Initial state: q = [0], visited = {0}, result = []

    --------------------------------------------------------------------------
    pop 0     record 0                                result = [0]
              neighbours 2, 3, 1 are all new -> push 2, 3, 1
              q = [2, 3, 1]        visited = {0, 2, 3, 1}

    pop 2     record 2                                result = [0, 2]
              neighbour 0 is visited; neighbour 4 is new -> push 4
              q = [3, 1, 4]        visited = {0, 2, 3, 1, 4}

    pop 3     record 3                                result = [0, 2, 3]
              neighbour 0 is visited
              q = [1, 4]

    pop 1     record 1                                result = [0, 2, 3, 1]
              neighbour 0 is visited
              q = [4]

    pop 4     record 4                                result = [0, 2, 3, 1, 4]
              neighbour 2 is visited
              q = []
    --------------------------------------------------------------------------
    Queue empty -> RETURN [0, 2, 3, 1, 4]

    ==========================================================================
    Summary table
    ==========================================================================

    | popped | neighbours (new ones pushed) | queue after | result after        |
    |--------|------------------------------|-------------|---------------------|
    |   0    | 2, 3, 1                      | [2, 3, 1]   | [0]                 |
    |   2    | 4 (0 already visited)        | [3, 1, 4]   | [0, 2]              |
    |   3    | -                            | [1, 4]      | [0, 2, 3]           |
    |   1    | -                            | [4]         | [0, 2, 3, 1]        |
    |   4    | -                            | []          | [0, 2, 3, 1, 4]     |

    The vertices come out in rings: 0 (distance 0), then 2, 3, 1 (distance 1),
    then 4 (distance 2). Vertex 4 had to wait behind all of the distance-1
    vertices, because it was pushed after them.

    Why "mark on push" matters, in the second main() example
    {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}:
      3 is a neighbour of both 1 and 2. Popping 1 pushes 3 and marks it. When 2
      is popped later, 3 is already marked, so it is not pushed a second time.
      Marking only on the pop would have put 3 into the queue twice.

    Step count backing O(V + E):
      each vertex is pushed once and popped once (constant work each), and the
      neighbour loop runs once per list entry, 2E entries in total.
*/
