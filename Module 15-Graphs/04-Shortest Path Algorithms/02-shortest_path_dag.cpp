#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted Directed Acyclic Graph (DAG) with V vertices (numbered
//    0 .. V - 1) and a list of edges, where edges[i] = [u, v, wt] is an edge
//    u -> v of weight wt, return the shortest distance from vertex 0 to every
//    vertex. Use -1 for a vertex that can not be reached from 0.
//
// Example:
//          2         3
//     0 -----> 1 -----> 2 -----> 3
//     |                 ^   6    ^
//   1 |               2 |        | 1
//     v                 |        |
//     4 ----------------+        |
//     |                          |
//     +----------> 5 ------------+
//           4
// V = 6, edges = [[0,1,2], [0,4,1], [4,5,4], [4,2,2], [1,2,3], [2,3,6], [5,3,1]]
//   ->  [0, 2, 3, 6, 1, 5]
//   (to 2: 0 -> 4 -> 2 costs 1 + 2 = 3, cheaper than 0 -> 1 -> 2 at 2 + 3 = 5;
//    to 3: 0 -> 4 -> 5 -> 3 costs 1 + 4 + 1 = 6)
//
// V = 4, edges = [[0,1,2], [0,2,1]]  ->  [0, 2, 1, -1]   (nothing reaches 3)

/*
    Approach: Topological sort, then relax the edges in topological order

    - BFS's "first arrival is the shortest" rule (see
      01-shortest_path_undirected_graph.cpp) breaks with weights: in the
      example, 2 is first reached through 1 at cost 5, but the route through 4
      costs only 3. A vertex's distance can only be trusted once EVERY edge
      into it has been tried.
    - Relaxing an edge ver -> nbr of weight wt means: if going through ver is
      cheaper than the best known way to nbr, take it -
          dist[nbr] = min(dist[nbr], dist[ver] + wt).
    - In a topological order, every vertex comes after all the vertices with
      an edge into it. So process the vertices in that order: when ver's turn
      comes, every edge into ver has already been relaxed, its dist is final,
      and relaxing ver's outgoing edges passes on a correct value.
    - Each edge is relaxed exactly once, so this is O(V + E) - faster than
      Dijkstra's O((V + E) log V) - and, unlike Dijkstra, it is correct even
      with negative weights. It needs the graph to be acyclic, though: a cycle
      has no topological order.
    - The topological order comes from the DFS + stack method
      (03-Topo Sort/01-topological_sort.cpp): push a vertex once all its
      descendants are finished, and pop the stack for the order.
    - Vertices before 0 in the order, or in parts of the graph 0 can not
      reach, still have dist = INF when their turn comes; they are skipped,
      because "INF + wt" must not be used as a real distance (and would
      overflow). Whatever stays INF at the end is reported as -1.

    Algorithm Steps
    ----------------
    1. Build adj: for each [u, v, wt], append (v, wt) to adj[u].
    2. Run a DFS from every unvisited vertex; push each vertex onto st once all
       its neighbours are finished.
    3. Set dist to INF everywhere and dist[0] = 0.
    4. Pop st until empty. For each popped ver with dist[ver] != INF, and each
       (nbr, wt) in adj[ver]: dist[nbr] = min(dist[nbr], dist[ver] + wt).
    5. Replace every INF in dist with -1 and return dist.

    Time Complexity: O(V + E) - the DFS visits every vertex and edge once, and
                     the relaxation pass pops every vertex once and relaxes
                     every edge once
    Space Complexity: O(V + E) - the adjacency list, plus O(V) for vis, the
                      stack, dist and the recursion stack
*/
void dfs(int ver, vector<vector<pair<int, int>>>& adj, vector<bool>& vis, stack<int>& st) {
  vis[ver] = true;
  for (auto& [nbr, wt] : adj[ver]) {
    if (!vis[nbr]) dfs(nbr, adj, vis, st);
  }
  st.push(ver);  // all descendants are already on the stack, below this one
}

vector<int> shortestPath(int V, vector<vector<int>>& edges) {
  vector<vector<pair<int, int>>> adj(V);  // adj[u] = list of (v, wt)
  for (auto& e : edges) {
    adj[e[0]].push_back({e[1], e[2]});
  }

  // topological order: popping st gives every vertex before its successors
  stack<int> st;
  vector<bool> vis(V, false);
  for (int ver = 0; ver < V; ++ver) {
    if (!vis[ver]) dfs(ver, adj, vis, st);
  }

  vector<int> dist(V, INT_MAX);  // INT_MAX = not reached from 0 yet
  dist[0] = 0;

  while (!st.empty()) {
    int ver = st.top();
    st.pop();

    // not reachable from 0 (yet, or at all): it has nothing to pass on
    if (dist[ver] == INT_MAX) continue;

    // every edge into ver was relaxed earlier, so dist[ver] is final here
    for (auto& [nbr, wt] : adj[ver]) {
      dist[nbr] = min(dist[nbr], dist[ver] + wt);
    }
  }

  for (int ver = 0; ver < V; ++ver) {
    if (dist[ver] == INT_MAX) dist[ver] = -1;
  }

  return dist;
}

void printDist(const vector<int>& dist) {
  cout << "dist: ";
  for (int d : dist) cout << d << " ";
  cout << endl;
}

int main() {
  vector<vector<int>> edges = {{0, 1, 2}, {0, 4, 1}, {4, 5, 4}, {4, 2, 2},
                               {1, 2, 3}, {2, 3, 6}, {5, 3, 1}};
  cout << "V = 6, edges = [[0,1,2],[0,4,1],[4,5,4],[4,2,2],[1,2,3],[2,3,6],[5,3,1]]" << endl;
  printDist(shortestPath(6, edges));  // 0 2 3 6 1 5

  edges = {{0, 1, 2}, {0, 2, 1}};
  cout << "\nV = 4, edges = [[0,1,2],[0,2,1]]" << endl;
  printDist(shortestPath(4, edges));  // 0 2 1 -1

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 6, edges = [[0,1,2],[0,4,1],[4,5,4],[4,2,2],[1,2,3],[2,3,6],[5,3,1]]
             (answer = [0, 2, 3, 6, 1, 5])
    ==========================================================================

      adj (as (nbr, wt)):
        0: [(1,2), (4,1)]      2: [(3,6)]      4: [(5,4), (2,2)]
        1: [(2,3)]             3: []           5: [(3,1)]

    Tracked state:
      st   - the DFS finish stack, bottom on the left, top on the right
      dist - best known distance from 0; INF = not reached yet

    ==========================================================================
    PHASE 1: topological sort   (indent = recursion depth)
    --------------------------------------------------------------------------
    ver = 0   not visited -> dfs(0)
    dfs(0)
      nbr 1 -> dfs(1)
        nbr 2 -> dfs(2)
          nbr 3 -> dfs(3)
            no neighbours, push 3              st = [3]
          push 2                               st = [3, 2]
        push 1                                 st = [3, 2, 1]
      nbr 4 -> dfs(4)
        nbr 5 -> dfs(5)
          nbr 3: visited, skip
          push 5                               st = [3, 2, 1, 5]
        nbr 2: visited, skip
        push 4                                 st = [3, 2, 1, 5, 4]
      push 0                                   st = [3, 2, 1, 5, 4, 0]
    ver = 1 .. 5: all visited, skip

    Pop order (topological): 0, 4, 5, 1, 2, 3

    ==========================================================================
    PHASE 2: relax edges in that order
                       vertex:   0    1    2    3    4    5
    Initial state:     dist:     0   INF  INF  INF  INF  INF
    --------------------------------------------------------------------------
    pop 0   dist = 0
      0 -> 1 (2):  min(INF, 0 + 2) = 2
      0 -> 4 (1):  min(INF, 0 + 1) = 1
                       dist:     0    2   INF  INF   1   INF
    --------------------------------------------------------------------------
    pop 4   dist = 1
      4 -> 5 (4):  min(INF, 1 + 4) = 5
      4 -> 2 (2):  min(INF, 1 + 2) = 3
                       dist:     0    2    3   INF   1    5
    --------------------------------------------------------------------------
    pop 5   dist = 5
      5 -> 3 (1):  min(INF, 5 + 1) = 6
                       dist:     0    2    3    6    1    5
    --------------------------------------------------------------------------
    pop 1   dist = 2
      1 -> 2 (3):  min(3, 2 + 3) = 3      no change
    --------------------------------------------------------------------------
    pop 2   dist = 3
      2 -> 3 (6):  min(6, 3 + 6) = 6      no change
    --------------------------------------------------------------------------
    pop 3   dist = 6
      no outgoing edges
    --------------------------------------------------------------------------
    no INF left
    RETURN [0, 2, 3, 6, 1, 5]

    Summary table (the edge that set each final distance)
    | vertex | final dist | set by edge | other edges in, tried later  |
    |--------|------------|-------------|------------------------------|
    |   0    |     0      | (source)    | -                            |
    |   1    |     2      | 0 -> 1      | -                            |
    |   2    |     3      | 4 -> 2      | 1 -> 2 gives 5, no change    |
    |   3    |     6      | 5 -> 3      | 2 -> 3 gives 9, no change    |
    |   4    |     1      | 0 -> 4      | -                            |
    |   5    |     5      | 4 -> 5      | -                            |

    Vertex 2 has two edges in, from 4 and from 1. Both 4 and 1 come before 2
    in the order, so both edges were relaxed before 2's own turn - by then
    dist[2] = 3 was final, and the 6 it passes on to 3 is correct. That is the
    guarantee the topological order gives, and why one pass is enough.

    Step count backing O(V + E): six dfs calls and seven edge checks in phase
    1, then six pops and seven relaxations in phase 2.
*/
