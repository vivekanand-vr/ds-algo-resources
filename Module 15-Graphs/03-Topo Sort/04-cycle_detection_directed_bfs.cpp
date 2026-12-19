#include <bits/stdc++.h>
using namespace std;

// Q: Given a directed graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list adj, where adj[u] lists every v with an edge u -> v,
//    check whether the graph contains a cycle, using BFS (Kahn's algorithm).
//    The graph may be disconnected and may contain self-loops.
//
// Example:
//   0 ---> 1 ---> 2
//          ^      |
//          |      v
//          +----- 3 ---> 4
// adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}  ->  true   (1 -> 2 -> 3 -> 1)
//
// adj = {0: [1], 1: [2], 2: [], 3: [2]}  ->  false
//   (0 -> 1 -> 2 <- 3: two paths meet at 2, but none loops back)
//
// adj = {0: [0]}  ->  true   (a self-loop is a cycle of length 1)

/*
    Approach: Kahn's algorithm - a cycle is whatever never reaches in-degree 0

    - The undirected trick (a visited neighbour that is not the parent) does
      NOT work here. In 0 -> 1 -> 2 <- 3, vertex 2 is reached twice, from 1
      and from 3, but there is no cycle: two paths may meet without either
      leading back to where it came from. Directed cycles need a different test.
    - Kahn's algorithm builds a topological order: it keeps removing vertices
      whose in-degree (number of incoming edges not yet removed) is 0, and
      each removal lowers the in-degree of the vertex's neighbours.
    - A topological order exists exactly when the graph has no cycle. On a
      cycle every vertex has an incoming edge from the vertex before it on the
      cycle, and that vertex can only be removed after it - so none of them
      can ever go first. Their in-degrees never reach 0, they never enter the
      queue, and Kahn's stalls.
    - So run Kahn's and count how many vertices it removes. If it removes all
      V, the graph is acyclic; if fewer, the rest are stuck on a cycle (or
      downstream of one, waiting for a vertex that is stuck), so return true.
    - Only the count matters, so the order itself is never stored.
    - A self-loop u -> u counts towards indeg[u], so u is stuck by its own
      edge and is reported as a cycle without any special case.
    - Alternative: DFS with three states per vertex (see
      03-cycle_detection_directed_dfs.cpp). Meeting a neighbour that is still
      on the current recursion path means a back edge, i.e. a cycle.

    Algorithm Steps
    ----------------
    1. Compute indeg: for every edge u -> v, indeg[v]++.
    2. Push every vertex with indeg 0 into a queue.
    3. While the queue is not empty: pop ver and increase cnt; for each nbr in
       adj[ver], decrease indeg[nbr], and push nbr if it is now 0.
    4. Return cnt < V (true means some vertices were never removed: a cycle).

    Time Complexity: O(V + E) - computing indeg scans every edge once, every
                     vertex is pushed and popped at most once, and every edge
                     is relaxed at most once
    Space Complexity: O(V) - the indeg array and the queue
*/
bool isCyclic(vector<vector<int>>& adj) {
  int V = adj.size();
  vector<int> indeg(V, 0);  // number of edges coming into each vertex

  for (int u = 0; u < V; ++u) {
    for (int v : adj[u]) indeg[v]++;
  }

  queue<int> q;
  for (int ver = 0; ver < V; ++ver) {
    if (indeg[ver] == 0) q.push(ver);  // nothing points to it: it can go first
  }

  int cnt = 0;  // vertices removed so far
  while (!q.empty()) {
    int ver = q.front();
    q.pop();
    cnt++;

    for (int nbr : adj[ver]) {
      // "remove" the edge ver -> nbr; at 0 every predecessor of nbr is removed
      if (--indeg[nbr] == 0) q.push(nbr);
    }
  }

  // vertices on (or after) a cycle never reach in-degree 0, so they are not counted
  return cnt < V;
}

int main() {
  vector<vector<int>> adj = {{1}, {2}, {3}, {1, 4}, {}};
  cout << "adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // true

  adj = {{1}, {2}, {}, {2}};
  cout << "\nadj = {0: [1], 1: [2], 2: [], 3: [2]}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // false

  adj = {{0}};
  cout << "\nadj = {0: [0]}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN 1: adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}   (answer = true)
    ==========================================================================

      0 ---> 1 ---> 2
             ^      |
             |      v
             +----- 3 ---> 4

    Tracked state:
      indeg - incoming edges not yet removed, per vertex
      q     - vertices with in-degree 0, front on the left
      cnt   - vertices removed so far

    Step 1: count incoming edges
      0 -> 1, 3 -> 1           indeg[1] = 2
      1 -> 2                   indeg[2] = 1
      2 -> 3                   indeg[3] = 1
      3 -> 4                   indeg[4] = 1
      (nothing points to 0)    indeg[0] = 0

                       vertex:   0  1  2  3  4
    Initial state:     indeg:    0  2  1  1  1        q = [0]   cnt = 0

    --------------------------------------------------------------------------
    pop 0      cnt = 1
      nbr 1: indeg 2 -> 1     not 0, do not push
      q = []                     indeg:    0  1  1  1  1
    --------------------------------------------------------------------------
    q is empty -> stop
    cnt = 1 < 5 = V   -> RETURN true

    Vertices 1, 2 and 3 each still have one incoming edge, and each of those
    edges comes from another of the three: 3 -> 1, 1 -> 2, 2 -> 3. None can be
    removed first, so the whole cycle is stuck. Vertex 4 is not on the cycle,
    but its only predecessor, 3, is stuck, so it is never released either.
    That does not affect the answer: any shortfall in cnt means a cycle.

    ==========================================================================
    DRY RUN 2: adj = {0: [1], 1: [2], 2: [], 3: [2]}   (answer = false)
    ==========================================================================

      0 ---> 1 ---> 2 <--- 3

                       vertex:   0  1  2  3
    Initial state:     indeg:    0  1  2  0           q = [0, 3]   cnt = 0

    --------------------------------------------------------------------------
    pop 0      cnt = 1
      nbr 1: indeg 1 -> 0   -> push 1
      q = [3, 1]                 indeg:    0  0  2  0
    --------------------------------------------------------------------------
    pop 3      cnt = 2
      nbr 2: indeg 2 -> 1     not 0, do not push
      q = [1]                    indeg:    0  0  1  0
    --------------------------------------------------------------------------
    pop 1      cnt = 3
      nbr 2: indeg 1 -> 0   -> push 2
      q = [2]                    indeg:    0  0  0  0
    --------------------------------------------------------------------------
    pop 2      cnt = 4
      no neighbours
      q = []
    --------------------------------------------------------------------------
    cnt = 4 = V   -> RETURN false

    Summary table
    | graph                       | V | cnt | stuck vertices | cycle? |
    |-----------------------------|---|-----|----------------|--------|
    | 0->1->2->3->1, 3->4         | 5 |  1  | 1, 2, 3, 4     |  true  |
    | 0->1->2<-3                  | 4 |  4  | -              |  false |
    | 0->0                        | 1 |  0  | 0              |  true  |

    Vertex 2 in dry run 2 is reached from two directions - the case that
    fools the undirected check - yet Kahn's handles it naturally: popping 3
    lowers indeg[2] to 1, and it waits until 1 is popped as well.

    Step count backing O(V + E): at most V pops and at most E decrements;
    dry run 2 uses exactly 4 pops and 3 decrements.
*/
