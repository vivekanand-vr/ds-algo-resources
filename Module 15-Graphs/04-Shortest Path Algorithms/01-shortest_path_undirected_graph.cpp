#include <bits/stdc++.h>
using namespace std;

// Q: Given an undirected graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list adj, where every edge has weight 1, return the length of
//    the shortest path from src to dest (the fewest edges). Return -1 if dest
//    can not be reached from src.
//
// Example:
//   0 --- 1 --- 2 -----------+
//   |   /                    |
//   |  /                     |
//   3 --- 4 --- 5 ---------- 6 --- 7
//                            |   /
//                            |  /
//                            8
//   (edges: 0-1, 0-3, 1-2, 1-3, 2-6, 3-4, 4-5, 5-6, 6-7, 6-8, 7-8)
// src = 0, dest = 6  ->  3   (0 -> 1 -> 2 -> 6)
//
// V = 4, edges: 0-1, 2-3, src = 0, dest = 3  ->  -1   (different components)
//
// src = dest = 2  ->  0

/*
    Approach: BFS from src - with unit weights, BFS order IS distance order

    - The naive attempt, DFS, finds A path but not the shortest one: it goes
      deep along the first neighbour and may reach dest the long way round
      (0 -> 3 -> 4 -> 5 -> 6 is 4 edges, while 0 -> 1 -> 2 -> 6 is 3).
    - BFS explores the graph in rings: first every vertex 1 edge from src, then
      every vertex 2 edges away, and so on. The queue always holds vertices in
      non-decreasing order of distance, so the FIRST time a vertex is reached,
      it is reached by a shortest path. That first distance is final.
    - dist[v] = -1 marks a vertex not reached yet, so dist doubles as the
      visited array. When ver is popped, each unreached nbr gets
      dist[nbr] = dist[ver] + 1 and joins the queue.
    - Return as soon as dest is popped - its distance is already final, and
      nothing explored later can be closer. If the queue runs out first, dest
      is in another component: return -1.
    - This only works because every edge costs the same. With different
      weights, a path with more edges can be cheaper, and the first arrival is
      no longer the best - that needs Dijkstra's algorithm.

    Algorithm Steps
    ----------------
    1. Create dist with V values of -1; set dist[src] = 0 and push src.
    2. While the queue is not empty, pop ver:
         a. if ver == dest, return dist[ver];
         b. for each nbr in adj[ver] with dist[nbr] == -1: set
            dist[nbr] = dist[ver] + 1 and push nbr.
    3. Return -1 (dest was never reached).

    Time Complexity: O(V + E) - every vertex is pushed at most once, and each
                     adjacency list is scanned at most once (2E entries)
    Space Complexity: O(V) - the dist array and the queue
*/
int shortestPath(vector<vector<int>>& adj, int src, int dest) {
  int V = adj.size();
  vector<int> dist(V, -1);  // -1 = not reached yet; also serves as "visited"
  queue<int> q;

  dist[src] = 0;
  q.push(src);

  while (!q.empty()) {
    int ver = q.front();
    q.pop();

    if (ver == dest) return dist[ver];  // BFS order: the first arrival is the shortest

    for (int nbr : adj[ver]) {
      if (dist[nbr] == -1) {
        dist[nbr] = dist[ver] + 1;  // reached for the first time: final distance
        q.push(nbr);
      }
    }
  }

  return -1;  // queue emptied without reaching dest: another component
}

// builds an undirected adjacency list from an edge list
vector<vector<int>> buildGraph(int V, const vector<pair<int, int>>& edges) {
  vector<vector<int>> adj(V);
  for (auto& [u, v] : edges) {
    adj[u].push_back(v);
    adj[v].push_back(u);
  }
  return adj;
}

int main() {
  vector<vector<int>> adj = buildGraph(9, {{0, 1}, {0, 3}, {1, 2}, {1, 3}, {2, 6}, {3, 4},
                                           {4, 5}, {5, 6}, {6, 7}, {6, 8}, {7, 8}});
  cout << "V = 9, src = 0, dest = 6" << endl;
  cout << "shortest path: " << shortestPath(adj, 0, 6) << endl;  // 3

  cout << "\nV = 9, src = 2, dest = 2" << endl;
  cout << "shortest path: " << shortestPath(adj, 2, 2) << endl;  // 0

  vector<vector<int>> adj2 = buildGraph(4, {{0, 1}, {2, 3}});
  cout << "\nV = 4, edges 0-1, 2-3, src = 0, dest = 3" << endl;
  cout << "shortest path: " << shortestPath(adj2, 0, 3) << endl;  // -1

  return 0;
}

/*
    ==========================================================================
    DRY RUN: the 9-vertex graph, src = 0, dest = 6   (answer = 3)
    ==========================================================================

      adj (in edge-list order):
        0: [1, 3]          3: [0, 1, 4]       6: [2, 5, 7, 8]
        1: [0, 2, 3]       4: [3, 5]          7: [6, 8]
        2: [1, 6]          5: [4, 6]          8: [6, 7]

    Tracked state:
      dist - fewest edges from src; -1 = not reached yet
      q    - vertices waiting to be expanded, front on the left

                       vertex:   0  1  2  3  4  5  6  7  8
    Initial state:     dist:     0 -1 -1 -1 -1 -1 -1 -1 -1      q = [0]

    --------------------------------------------------------------------------
    pop 0   (d = 0)   not dest
      nbr 1: -1 -> dist = 1, push
      nbr 3: -1 -> dist = 1, push
      q = [1, 3]       dist:     0  1 -1  1 -1 -1 -1 -1 -1
    --------------------------------------------------------------------------
    pop 1   (d = 1)   not dest
      nbr 0: already reached, skip
      nbr 2: -1 -> dist = 2, push
      nbr 3: already reached, skip
      q = [3, 2]       dist:     0  1  2  1 -1 -1 -1 -1 -1
    --------------------------------------------------------------------------
    pop 3   (d = 1)   not dest
      nbr 0, 1: already reached, skip
      nbr 4: -1 -> dist = 2, push
      q = [2, 4]       dist:     0  1  2  1  2 -1 -1 -1 -1
    --------------------------------------------------------------------------
    pop 2   (d = 2)   not dest
      nbr 1: already reached, skip
      nbr 6: -1 -> dist = 3, push
      q = [4, 6]       dist:     0  1  2  1  2 -1  3 -1 -1
    --------------------------------------------------------------------------
    pop 4   (d = 2)   not dest
      nbr 3: already reached, skip
      nbr 5: -1 -> dist = 3, push
      q = [6, 5]       dist:     0  1  2  1  2  3  3 -1 -1
    --------------------------------------------------------------------------
    pop 6   (d = 3)   == dest
    RETURN 3

    Summary table (the rings BFS explored)
    | distance | vertices reached | reached from |
    |----------|------------------|--------------|
    |    0     | 0                | (src)        |
    |    1     | 1, 3             | 0            |
    |    2     | 2, 4             | 1, 3         |
    |    3     | 6, 5             | 2, 4         |

    Vertex 6 can also be reached as 0 -> 3 -> 4 -> 5 -> 6 (4 edges). BFS never
    gets to try it: 6 is first reached from 2 at distance 3, and from then on
    dist[6] != -1, so the longer route through 5 is ignored. Vertices 7 and 8
    are never touched - the search stops as soon as dest is popped.

    Step count backing O(V + E): six pops and twelve neighbour checks here;
    in the worst case (dest unreachable) every vertex is popped once and every
    adjacency entry is checked once.
*/
