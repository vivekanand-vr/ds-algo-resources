#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted, undirected and connected graph with V vertices as an
//    adjacency list adj, where adj[u] lists pairs [v, wt] (an edge u - v of
//    weight wt), and a source vertex src, return the shortest distance from
//    src to every vertex. All edge weights are non-negative.
//
// Example:
//        1
//   0 ------- 1
//    \       /
//   6 \     / 3
//      \   /
//        2
// V = 3, edges: 0-1 (1), 0-2 (6), 1-2 (3), src = 2  ->  [4, 3, 0]
//   (to 0: 2 -> 1 -> 0 costs 3 + 1 = 4, cheaper than the direct edge 6)
//
//        4         1
//   0 ------- 1 ------- 3 ------- 4
//    \       /         /     3
//   1 \     / 2       / 5
//      \   /         /
//        2 ---------+
// V = 5, edges: 0-1 (4), 0-2 (1), 2-1 (2), 1-3 (1), 2-3 (5), 3-4 (3), src = 0
//   ->  [0, 3, 1, 4, 7]

/*
    Approach: Dijkstra's algorithm - always settle the closest unsettled vertex

    - Plain BFS (01-shortest_path_undirected_graph.cpp) fails with weights:
      the path with the fewest edges is not always the cheapest one. And the
      DAG method (02-shortest_path_dag.cpp) needs a topological order, which
      an undirected graph does not have.
    - Key fact: with non-negative weights, the unsettled vertex with the
      SMALLEST tentative distance can not be improved any more - any other
      route to it would pass through a vertex that is already at least as far,
      and adding non-negative edges can only make it longer. So that distance
      is final.
    - So repeatedly take the closest unsettled vertex from a min-heap
      (priority_queue with greater<>) of (distance, vertex) pairs, and relax
      its edges: if dist[ver] + wt beats dist[nbr], update dist[nbr] and push
      the new pair.
    - The heap can not lower the key of a pair already inside it, so an
      improved distance is pushed as a NEW pair and the old one stays behind.
      Those leftovers are "stale": when one is popped, d > dist[ver], because
      a shorter distance to ver was already found and handled. Skipping them
      keeps each vertex's edges from being relaxed again with an out-of-date
      distance.
    - Negative weights break the key fact: a vertex could be settled and then
      reached more cheaply through a negative edge later. Use Bellman-Ford for
      those.
    - Alternative (not applied here): a set<pair<int,int>> instead of the
      heap, erasing the old pair when a distance improves - no stale entries,
      but each erase costs another O(log V).

    Algorithm Steps
    ----------------
    1. Set dist to INF everywhere, dist[src] = 0, and push (0, src).
    2. While the heap is not empty: pop the smallest pair (d, ver).
         a. If d > dist[ver], the pair is stale: skip it.
         b. For each [nbr, wt] in adj[ver]: if d + wt < dist[nbr], set
            dist[nbr] = d + wt and push (dist[nbr], nbr).
    3. Return dist.

    Time Complexity: O((V + E) log V) - each successful relaxation pushes one
                     pair (at most E pushes), and every push and pop costs
                     O(log of the heap size) = O(log E) = O(log V)
    Space Complexity: O(V + E) - dist, plus up to E pairs in the heap
*/
vector<int> dijkstra(vector<vector<vector<int>>>& adj, int src) {
  const int INF = 1e9;
  int V = adj.size();
  vector<int> dist(V, INF);  // best known distance from src

  // min-heap of (distance, vertex): the top is always the closest pair
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
  dist[src] = 0;
  pq.push({0, src});

  while (!pq.empty()) {
    int d = pq.top().first;
    int ver = pq.top().second;
    pq.pop();

    // stale entry: a shorter path to ver was found (and pushed) after this pair,
    // so ver was already processed with the better distance - skip it
    if (d > dist[ver]) continue;

    for (auto& e : adj[ver]) {
      int nbr = e[0];
      int wt = e[1];

      if (d + wt < dist[nbr]) {
        dist[nbr] = d + wt;
        pq.push({dist[nbr], nbr});  // the old pair for nbr (if any) becomes stale
      }
    }
  }

  return dist;
}

// builds the undirected adjacency list adj[u] = [[v, wt], ...]
vector<vector<vector<int>>> buildGraph(int V, const vector<array<int, 3>>& edges) {
  vector<vector<vector<int>>> adj(V);
  for (auto& [u, v, wt] : edges) {
    adj[u].push_back({v, wt});
    adj[v].push_back({u, wt});
  }
  return adj;
}

void printDist(const vector<int>& dist) {
  cout << "dist: ";
  for (int d : dist) cout << d << " ";
  cout << endl;
}

int main() {
  auto adj = buildGraph(3, {{0, 1, 1}, {0, 2, 6}, {1, 2, 3}});
  cout << "V = 3, edges 0-1 (1), 0-2 (6), 1-2 (3), src = 2" << endl;
  printDist(dijkstra(adj, 2));  // 4 3 0

  adj = buildGraph(5, {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}, {2, 3, 5}, {3, 4, 3}});
  cout << "\nV = 5, edges 0-1 (4), 0-2 (1), 2-1 (2), 1-3 (1), 2-3 (5), 3-4 (3), src = 0" << endl;
  printDist(dijkstra(adj, 0));  // 0 3 1 4 7

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 5, edges 0-1 (4), 0-2 (1), 2-1 (2), 1-3 (1), 2-3 (5), 3-4 (3)
             src = 0   (answer = [0, 3, 1, 4, 7])
    ==========================================================================

      adj (as [nbr, wt], in edge-list order):
        0: [1,4] [2,1]                 3: [1,1] [2,5] [4,3]
        1: [0,4] [2,2] [3,1]           4: [3,3]
        2: [0,1] [1,2] [3,5]

    Tracked state:
      pq   - (distance, vertex) pairs, listed smallest first
      dist - best known distance from src; INF = not reached yet

                       vertex:   0    1    2    3    4
    Initial state:     dist:     0   INF  INF  INF  INF      pq = {(0,0)}

    --------------------------------------------------------------------------
    pop (0,0)   d = 0 = dist[0], process
      nbr 1 (4):  0 + 4 = 4 < INF -> dist[1] = 4, push (4,1)
      nbr 2 (1):  0 + 1 = 1 < INF -> dist[2] = 1, push (1,2)
                       dist:     0    4    1   INF  INF
      pq = {(1,2) (4,1)}
    --------------------------------------------------------------------------
    pop (1,2)   d = 1 = dist[2], process
      nbr 0 (1):  1 + 1 = 2, not < 0
      nbr 1 (2):  1 + 2 = 3 < 4   -> dist[1] = 3, push (3,1)   ((4,1) is now stale)
      nbr 3 (5):  1 + 5 = 6 < INF -> dist[3] = 6, push (6,3)
                       dist:     0    3    1    6   INF
      pq = {(3,1) (4,1) (6,3)}
    --------------------------------------------------------------------------
    pop (3,1)   d = 3 = dist[1], process
      nbr 0 (4):  3 + 4 = 7, not < 0
      nbr 2 (2):  3 + 2 = 5, not < 1
      nbr 3 (1):  3 + 1 = 4 < 6   -> dist[3] = 4, push (4,3)   ((6,3) is now stale)
                       dist:     0    3    1    4   INF
      pq = {(4,1) (4,3) (6,3)}
    --------------------------------------------------------------------------
    pop (4,1)   d = 4 > dist[1] = 3   -> STALE, skip
      pq = {(4,3) (6,3)}
    --------------------------------------------------------------------------
    pop (4,3)   d = 4 = dist[3], process
      nbr 1 (1):  4 + 1 = 5, not < 3
      nbr 2 (5):  4 + 5 = 9, not < 1
      nbr 4 (3):  4 + 3 = 7 < INF -> dist[4] = 7, push (7,4)
                       dist:     0    3    1    4    7
      pq = {(6,3) (7,4)}
    --------------------------------------------------------------------------
    pop (6,3)   d = 6 > dist[3] = 4   -> STALE, skip
      pq = {(7,4)}
    --------------------------------------------------------------------------
    pop (7,4)   d = 7 = dist[4], process
      nbr 3 (3):  7 + 3 = 10, not < 4
      pq = {}
    --------------------------------------------------------------------------
    RETURN [0, 3, 1, 4, 7]

    Summary table (every pop)
    | pop   | dist[ver] at pop | stale? | improved            |
    |-------|------------------|--------|---------------------|
    | (0,0) |        0         |   no   | 1 -> 4, 2 -> 1      |
    | (1,2) |        1         |   no   | 1 -> 3, 3 -> 6      |
    | (3,1) |        3         |   no   | 3 -> 4              |
    | (4,1) |        3         |  yes   | -                   |
    | (4,3) |        4         |   no   | 4 -> 7              |
    | (6,3) |        4         |  yes   | -                   |
    | (7,4) |        7         |   no   | -                   |

    The two stale pops are what the `if (d > dist[ver]) continue;` line is
    for. (4,1) was pushed when 0 -> 1 looked best, but 0 -> 2 -> 1 at 3 was
    found and processed first. Without the skip, vertex 1's edges would be
    relaxed again using d = 4 - harmless here (nothing improves), but wasted
    work that can add up to many extra relaxations on large graphs.

    Step count backing O((V + E) log V): 7 pushes (1 for src + 6 successful
    relaxations), 7 pops, 2 of them stale; 5 vertices processed, each
    scanning its adjacency list once.
*/
