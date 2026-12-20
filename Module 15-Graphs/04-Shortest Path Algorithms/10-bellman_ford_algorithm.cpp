#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted, directed graph with V vertices (0 .. V - 1) as a list
//    of edges, where edges[i] = [u, v, wt] is an edge u -> v of weight wt
//    (weights may be NEGATIVE), and a source src, return the shortest
//    distance from src to every vertex. Use 1e8 for a vertex that can not be
//    reached. If the graph contains a negative-weight cycle reachable from
//    src, return [-1] instead.
//
// Example:
//              5          1          1
//   V = 5:  0 ----> 1 ----> 2 ----> 4
//                   |               |
//                 2 |               | -1
//                   v               |
//                   3 <-------------+
// edges = [[1,3,2], [4,3,-1], [2,4,1], [1,2,1], [0,1,5]], src = 0
//   ->  [0, 5, 6, 6, 7]
//   (to 3: 0 -> 1 -> 2 -> 4 -> 3 costs 5 + 1 + 1 - 1 = 6, beating 0 -> 1 -> 3 at 7)
//
//              4         -6
//   V = 4:  0 ----> 1 ----> 2
//                   ^       |
//                -2 |       | 5
//                   |       v
//                   +------ 3
// edges = [[0,1,4], [1,2,-6], [2,3,5], [3,1,-2]], src = 0  ->  [-1]
//   (1 -> 2 -> 3 -> 1 sums to -6 + 5 - 2 = -3: every lap makes it cheaper)

/*
    Approach: Bellman-Ford - relax every edge, V - 1 times, then check once more

    - Dijkstra (03-dijkstras_algorithm.cpp) settles the closest vertex for
      good, which is only safe when extending a path can never make it
      cheaper. A negative edge breaks that: a vertex settled early can still
      be reached more cheaply through a negative edge found later.
    - Bellman-Ford never settles anything. It just relaxes EVERY edge, over
      and over:  if dist[u] + wt < dist[v], set dist[v] = dist[u] + wt.
    - Why V - 1 rounds are enough: without a negative cycle, every shortest
      path is simple, so it has at most V - 1 edges. After round 1, every
      shortest path of 1 edge is correct; after round i, every shortest path
      of up to i edges is correct (its last edge gets relaxed in round i, on
      top of a prefix that was already correct). After V - 1 rounds, all are.
    - Negative cycle check: run ONE more pass. If any edge can still be
      relaxed, some path keeps getting cheaper beyond V - 1 edges - which is
      only possible by going round a negative cycle. Shortest distances do
      not exist then, so return [-1].
    - The dist[u] != INF guard matters with negative weights: INF + (-1) is
      less than INF, so without it an unreachable u would "reach" v.
    - Early stop: if a whole round changes nothing, every later round would
      change nothing too (they see the same dist), so the loop can end. On
      many graphs this finishes far sooner than V - 1 rounds.
    - The order of the edge list only affects how many rounds are needed, not
      the answer. The first example's order is the worst case: its longest
      shortest path, 0 -> 1 -> 2 -> 4 -> 3, gains exactly one edge per round.

    Algorithm Steps
    ----------------
    1. Set dist to INF everywhere and dist[src] = 0.
    2. Repeat V - 1 times: relax every edge [u, v, wt] with dist[u] != INF;
       stop early if no dist changed in this round.
    3. Relax every edge once more; if any dist would change, return [-1].
    4. Return dist.

    Time Complexity: O(V * E) - up to V - 1 rounds over all E edges, plus the
                     final check
    Space Complexity: O(V) - the dist array (the edge list is the input)
*/
const int INF = 1e8;  // the problem's value for "not reachable"

// relaxes every edge once; returns true if any distance changed
bool relax(vector<vector<int>>& edges, vector<int>& dist) {
  bool changed = false;
  for (auto& e : edges) {
    int u = e[0], v = e[1], wt = e[2];
    // u must be reachable: with negative wt, INF + wt would look smaller than INF
    if (dist[u] != INF && dist[u] + wt < dist[v]) {
      dist[v] = dist[u] + wt;
      changed = true;
    }
  }
  return changed;
}

vector<int> bellmanFord(int V, vector<vector<int>>& edges, int src) {
  vector<int> dist(V, INF);
  dist[src] = 0;

  // a shortest path has at most V - 1 edges, and round i fixes paths of i edges
  for (int round = 1; round <= V - 1; ++round) {
    if (!relax(edges, dist)) break;  // nothing changed: later rounds would not either
  }

  // a V-th round that still improves something means a negative cycle
  if (relax(edges, dist)) return {-1};

  return dist;
}

void printDist(const vector<int>& dist) {
  cout << "dist: ";
  for (int d : dist) cout << d << " ";
  cout << endl;
}

int main() {
  vector<vector<int>> edges = {{1, 3, 2}, {4, 3, -1}, {2, 4, 1}, {1, 2, 1}, {0, 1, 5}};
  cout << "V = 5, edges = [[1,3,2],[4,3,-1],[2,4,1],[1,2,1],[0,1,5]], src = 0" << endl;
  printDist(bellmanFord(5, edges, 0));  // 0 5 6 6 7

  edges = {{0, 1, 4}, {1, 2, -6}, {2, 3, 5}, {3, 1, -2}};
  cout << "\nV = 4, edges = [[0,1,4],[1,2,-6],[2,3,5],[3,1,-2]], src = 0" << endl;
  printDist(bellmanFord(4, edges, 0));  // -1

  edges = {{0, 1, 3}};
  cout << "\nV = 3, edges = [[0,1,3]], src = 0" << endl;
  printDist(bellmanFord(3, edges, 0));  // 0 3 100000000

  return 0;
}

/*
    ==========================================================================
    DRY RUN 1: V = 5, edges = [[1,3,2],[4,3,-1],[2,4,1],[1,2,1],[0,1,5]], src = 0
               (answer = [0, 5, 6, 6, 7])
    ==========================================================================

    Tracked state:
      dist  - best known distance from src; INF = not reached
      round - which pass over the edge list this is

                       vertex:   0    1    2    3    4
    Initial state:     dist:     0   INF  INF  INF  INF

    --------------------------------------------------------------------------
    Round 1
      [1,3,2]   dist[1] = INF            -> skip
      [4,3,-1]  dist[4] = INF            -> skip
      [2,4,1]   dist[2] = INF            -> skip
      [1,2,1]   dist[1] = INF            -> skip
      [0,1,5]   0 + 5 = 5 < INF          -> dist[1] = 5
                       dist:     0    5   INF  INF  INF      changed
    --------------------------------------------------------------------------
    Round 2
      [1,3,2]   5 + 2 = 7 < INF          -> dist[3] = 7
      [4,3,-1]  dist[4] = INF            -> skip
      [2,4,1]   dist[2] = INF            -> skip
      [1,2,1]   5 + 1 = 6 < INF          -> dist[2] = 6
      [0,1,5]   0 + 5 = 5, not < 5
                       dist:     0    5    6    7   INF      changed
    --------------------------------------------------------------------------
    Round 3
      [1,3,2]   7, not < 7
      [4,3,-1]  dist[4] = INF            -> skip
      [2,4,1]   6 + 1 = 7 < INF          -> dist[4] = 7
      [1,2,1]   6, not < 6
      [0,1,5]   5, not < 5
                       dist:     0    5    6    7    7       changed
    --------------------------------------------------------------------------
    Round 4  (= V - 1, the last allowed round)
      [1,3,2]   7, not < 7
      [4,3,-1]  7 - 1 = 6 < 7            -> dist[3] = 6
      [2,4,1]   7, not < 7
      [1,2,1]   6, not < 6
      [0,1,5]   5, not < 5
                       dist:     0    5    6    6    7       changed
    --------------------------------------------------------------------------
    Check pass
      [1,3,2]   7, not < 6       [4,3,-1]  6, not < 6       [2,4,1]  7, not < 7
      [1,2,1]   6, not < 6       [0,1,5]   5, not < 5
      nothing changed -> no negative cycle
    --------------------------------------------------------------------------
    RETURN [0, 5, 6, 6, 7]

    Summary table (the round each vertex got its final distance)
    | vertex | final dist | shortest path         | edges | fixed in round |
    |--------|------------|-----------------------|-------|----------------|
    |   0    |     0      | (source)              |   0   |       -        |
    |   1    |     5      | 0 -> 1                |   1   |       1        |
    |   2    |     6      | 0 -> 1 -> 2           |   2   |       2        |
    |   4    |     7      | 0 -> 1 -> 2 -> 4      |   3   |       3        |
    |   3    |     6      | 0 -> 1 -> 2 -> 4 -> 3 |   4   |       4        |

    Each vertex was fixed in exactly the round matching its path's edge
    count - the guarantee behind V - 1 rounds. Vertex 3 shows why a vertex
    can not be trusted early: round 2 gave it 7 (via 0 -> 1 -> 3), and only
    round 4 found the cheaper path that ends with the -1 edge.

    ==========================================================================
    DRY RUN 2: V = 4, edges = [[0,1,4],[1,2,-6],[2,3,5],[3,1,-2]], src = 0
               (answer = [-1])
    ==========================================================================

                       vertex:   0    1    2    3
    Initial state:     dist:     0   INF  INF  INF

    Round 1   [0,1,4] -> 4,  [1,2,-6] -> -2,  [2,3,5] -> 3,  [3,1,-2] -> 1
                       dist:     0    1   -2    3
    Round 2   [1,2,-6] -> -5,  [2,3,5] -> 0,  [3,1,-2] -> -2
                       dist:     0   -2   -5    0
    Round 3   [1,2,-6] -> -8,  [2,3,5] -> -3,  [3,1,-2] -> -5
                       dist:     0   -5   -8   -3
    --------------------------------------------------------------------------
    Check pass
      [0,1,4]   0 + 4 = 4, not < -5
      [1,2,-6]  -5 - 6 = -11 < -8  -> still improving -> NEGATIVE CYCLE
    RETURN [-1]

    Every round, 1, 2 and 3 each drop by 3 - one more lap of the cycle
    1 -> 2 -> 3 -> 1, whose weights sum to -3. It would never stop, which is
    exactly what the extra pass detects.

    Step count backing O(V * E): dry run 1 used all 4 rounds plus the check,
    5 passes x 5 edges = 25 relaxation attempts.
*/
