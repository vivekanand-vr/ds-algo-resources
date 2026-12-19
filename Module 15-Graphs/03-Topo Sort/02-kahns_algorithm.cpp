#include <bits/stdc++.h>
using namespace std;

// Q: Given a Directed Acyclic Graph (DAG) with V vertices (numbered 0 .. V - 1)
//    as an adjacency list adj, where adj[u] lists every v with an edge u -> v,
//    return a topological ordering of its vertices using BFS (Kahn's
//    algorithm): a linear order in which, for every edge u -> v, u comes
//    before v.
//
// Example:
//   5 ----> 0 <---- 4
//   |               |
//   v               v
//   2 ----> 3 ----> 1
// V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}
//   ->  [4, 5, 0, 2, 3, 1]   (one valid answer; [5, 4, 2, 3, 1, 0] is another)
//
// V = 4, adj = {0: [], 1: [0], 2: [0], 3: [0]}
//   ->  [1, 2, 3, 0]   (1, 2 and 3 only need to come before 0)
//
// V = 3, adj = {0: [1], 1: [2], 2: [0]}
//   ->  []   (0 -> 1 -> 2 -> 0 is a cycle: no topological order exists)

/*
    Approach: Kahn's algorithm - BFS that keeps removing vertices with in-degree 0

    - The in-degree of a vertex is the number of edges pointing INTO it, i.e.
      the number of vertices that must come before it. A vertex with in-degree
      0 has nothing that must come before it, so it can go first.
    - Every DAG has at least one vertex with in-degree 0 (if every vertex had
      an incoming edge, walking those edges backwards would eventually repeat
      a vertex - a cycle). So there is always somewhere to start.
    - Take such a vertex, append it to the order, and delete it from the graph:
      for each edge ver -> nbr, decrease indeg[nbr] by 1. Any nbr whose
      in-degree drops to 0 now has all its predecessors placed, so it becomes
      ready too. A queue holds the ready vertices.
    - "Deleting" a vertex never touches adj - only the indeg counts change.
      A vertex enters the queue exactly once: when its count reaches 0.
    - Unlike the DFS version, this one detects cycles for free. Vertices on a
      cycle wait on each other, so their in-degree never reaches 0 and they
      never enter the queue. If the order ends up shorter than V, the graph
      has a cycle and no topological order exists.
    - The order Kahn's produces is usually different from the DFS version's -
      both are correct, because a DAG can have many topological orders.

    Algorithm Steps
    ----------------
    1. Compute indeg: for every edge u -> v, indeg[v]++.
    2. Push every vertex with indeg 0 into a queue.
    3. While the queue is not empty: pop ver, append it to the order, and for
       each nbr in adj[ver]: decrease indeg[nbr]; if it is now 0, push nbr.
    4. If the order has V vertices, return it; otherwise the graph has a cycle,
       so return an empty list.

    Time Complexity: O(V + E) - computing indeg scans every edge once, every
                     vertex is pushed and popped once, and every edge is
                     relaxed once when its source is popped
    Space Complexity: O(V) - the indeg array and the queue
*/
vector<int> topoSort(int V, vector<int> adj[]) {
  vector<int> indeg(V, 0);  // number of edges coming into each vertex
  for (int u = 0; u < V; ++u) {
    for (int v : adj[u]) indeg[v]++;
  }

  queue<int> q;
  for (int ver = 0; ver < V; ++ver) {
    if (indeg[ver] == 0) q.push(ver);  // nothing has to come before it
  }

  vector<int> order;
  while (!q.empty()) {
    int ver = q.front();
    q.pop();
    order.push_back(ver);

    for (int nbr : adj[ver]) {
      // "remove" the edge ver -> nbr; at 0 every predecessor of nbr is placed
      if (--indeg[nbr] == 0) q.push(nbr);
    }
  }

  // vertices on a cycle never reach in-degree 0, so they are missing
  if (order.size() < V) return {};

  return order;
}

// checks that every edge u -> v has u before v in the order
bool isValidOrder(int V, vector<int> adj[], const vector<int>& order) {
  if (order.size() != V) return false;
  vector<int> pos(V);
  for (int i = 0; i < V; ++i) pos[order[i]] = i;
  for (int u = 0; u < V; ++u) {
    for (int v : adj[u]) {
      if (pos[u] > pos[v]) return false;
    }
  }
  return true;
}

void printOrder(const vector<int>& order) {
  cout << "order: ";
  if (order.empty()) cout << "(none - the graph has a cycle)";
  for (int ver : order) cout << ver << " ";
  cout << endl;
}

int main() {
  int V = 6;
  vector<int> adj[6] = {{}, {}, {3}, {1}, {0, 1}, {0, 2}};
  cout << "V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}" << endl;
  vector<int> order = topoSort(V, adj);
  printOrder(order);  // 4 5 0 2 3 1
  cout << "valid: " << (isValidOrder(V, adj, order) ? "true" : "false") << endl;

  V = 4;
  vector<int> adj2[4] = {{}, {0}, {0}, {0}};
  cout << "\nV = 4, adj = {0: [], 1: [0], 2: [0], 3: [0]}" << endl;
  order = topoSort(V, adj2);
  printOrder(order);  // 1 2 3 0
  cout << "valid: " << (isValidOrder(V, adj2, order) ? "true" : "false") << endl;

  V = 3;
  vector<int> adj3[3] = {{1}, {2}, {0}};
  cout << "\nV = 3, adj = {0: [1], 1: [2], 2: [0]}" << endl;
  printOrder(topoSort(V, adj3));  // (none - the graph has a cycle)

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}
             (answer = [4, 5, 0, 2, 3, 1])
    ==========================================================================

      5 ----> 0 <---- 4
      |               |
      v               v
      2 ----> 3 ----> 1

    Tracked state:
      indeg - incoming edges not yet removed, per vertex
      q     - ready vertices (in-degree 0), front on the left
      order - the answer so far

    Step 1: count incoming edges
      5 -> 0, 4 -> 0           indeg[0] = 2
      4 -> 1, 3 -> 1           indeg[1] = 2
      5 -> 2                   indeg[2] = 1
      2 -> 3                   indeg[3] = 1
      (nothing points to 4)    indeg[4] = 0
      (nothing points to 5)    indeg[5] = 0

    Step 2: push the in-degree-0 vertices (in index order)
      q = [4, 5]

                       vertex:   0  1  2  3  4  5
    Initial state:     indeg:    2  2  1  1  0  0

    --------------------------------------------------------------------------
    pop 4      order = [4]
      nbr 0: indeg 2 -> 1
      nbr 1: indeg 2 -> 1
      q = [5]                    indeg:    1  1  1  1  0  0
    --------------------------------------------------------------------------
    pop 5      order = [4, 5]
      nbr 0: indeg 1 -> 0   -> push 0
      nbr 2: indeg 1 -> 0   -> push 2
      q = [0, 2]                 indeg:    0  1  0  1  0  0
    --------------------------------------------------------------------------
    pop 0      order = [4, 5, 0]
      no neighbours
      q = [2]
    --------------------------------------------------------------------------
    pop 2      order = [4, 5, 0, 2]
      nbr 3: indeg 1 -> 0   -> push 3
      q = [3]                    indeg:    0  1  0  0  0  0
    --------------------------------------------------------------------------
    pop 3      order = [4, 5, 0, 2, 3]
      nbr 1: indeg 1 -> 0   -> push 1
      q = [1]                    indeg:    0  0  0  0  0  0
    --------------------------------------------------------------------------
    pop 1      order = [4, 5, 0, 2, 3, 1]
      no neighbours
      q = []
    --------------------------------------------------------------------------
    order.size() = 6 = V  -> no cycle
    RETURN [4, 5, 0, 2, 3, 1]

    Summary table (when each vertex became ready)
    | vertex | initial indeg | reached 0 when popping | position in order |
    |--------|---------------|------------------------|-------------------|
    |   4    |       0       | (start)                |         0         |
    |   5    |       0       | (start)                |         1         |
    |   0    |       2       | 5 (after 4 and 5)      |         2         |
    |   2    |       1       | 5                      |         3         |
    |   3    |       1       | 2                      |         4         |
    |   1    |       2       | 3 (after 4 and 3)      |         5         |

    Vertex 1 has two predecessors, 4 and 3. Popping 4 only lowered its count
    to 1 - it had to wait until 3 was placed as well. That waiting is the whole
    algorithm: a vertex is released only after its LAST predecessor is placed.

    The third main() case, the cycle 0 -> 1 -> 2 -> 0: every vertex starts
    with in-degree 1, so step 2 pushes nothing, the loop never runs, and the
    order is empty. 0 < 3 = V -> cycle -> return [].

    Step count backing O(V + E): six pops (one per vertex) and six in-degree
    decrements (one per edge).
*/
