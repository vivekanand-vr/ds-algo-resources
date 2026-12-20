#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted, directed graph with n vertices (0 .. n - 1) as an
//    n x n adjacency matrix dist, where dist[i][j] is the weight of the edge
//    i -> j, dist[i][j] = 1e8 if there is no such edge, and dist[i][i] = 0,
//    find the shortest distance between EVERY pair of vertices. Modify dist
//    in place so that dist[i][j] becomes the shortest distance from i to j
//    (1e8 if j can not be reached from i). Weights may be negative, but the
//    graph has no negative-weight cycle.
//
// Example:
//   edges: 0 -> 1 (-1), 0 -> 2 (2), 1 -> 0 (1), 2 -> 0 (3), 2 -> 1 (1)
//
//   dist = [[0, -1,   2],        ->   [[0, -1, 2],
//           [1,  0, INF],              [1,  0, 3],    (1 -> 0 -> 2 = 1 + 2)
//           [3,  1,   0]]              [2,  1, 0]]    (2 -> 1 -> 0 = 1 + 1, beats 3)
//
// dist = [[0, 2], [INF, 0]]  ->  [[0, 2], [INF, 0]]   (nothing reaches 0 from 1)

/*
    Approach: Floyd-Warshall - allow one more "via" vertex per round

    - Running Dijkstra or Bellman-Ford from every vertex would also give all
      pairs, but Floyd-Warshall does it with three plain loops over the
      matrix, and it handles negative edges.
    - Idea: after round k, dist[i][j] is the shortest path from i to j that
      only passes THROUGH vertices 0 .. k (the endpoints can be anything).
      Round k asks, for every pair: is it cheaper to go i -> k -> j?
          dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
      Both halves i -> k and k -> j only use vertices 0 .. k - 1 in between,
      and those were already made shortest by the earlier rounds.
    - After round n - 1 every vertex is allowed in between, so dist holds the
      true shortest distances.
    - The via loop k MUST be the outermost loop. Putting i or j outside would
      use dist[i][k] or dist[k][j] before they are final.
    - Updating dist in place (no second matrix) is safe: in round k, row k and
      column k do not change, because dist[k][k] = 0 means going "via k" to
      or from k itself adds nothing. So the values read in a round are the
      same before and after the updates of that round.
    - The INF guard matters with negative weights: INF + (-1) is less than
      INF, so without it a missing edge could look like a real path.
    - Negative cycle check (not needed here, but often asked): after the
      loops, a vertex i on a negative cycle has dist[i][i] < 0 - it found a
      way back to itself that costs less than 0.

    Algorithm Steps
    ----------------
    1. For each via vertex k = 0 .. n - 1:
         for each pair (i, j): if dist[i][k] and dist[k][j] are both not INF,
         set dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).
    2. dist now holds every shortest distance.
    3. (Optional) If any dist[i][i] < 0, the graph has a negative cycle.

    Time Complexity: O(n^3) - n rounds, each looking at all n * n pairs
    Space Complexity: O(1) extra - dist is updated in place
*/
const int INF = 1e8;  // the problem's value for "no edge / not reachable"

void floydWarshall(vector<vector<int>>& dist) {
  int n = dist.size();

  // k = the vertex newly allowed in the middle of a path; it must be the outer loop
  for (int k = 0; k < n; ++k) {
    for (int i = 0; i < n; ++i) {
      for (int j = 0; j < n; ++j) {
        // both halves must exist: with negative weights INF + wt < INF
        if (dist[i][k] != INF && dist[k][j] != INF)
          dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
      }
    }
  }
}

// run after floydWarshall: a vertex that reaches itself below 0 lies on a negative cycle
bool hasNegCycle(const vector<vector<int>>& dist) {
  for (int i = 0; i < (int)dist.size(); ++i)
    if (dist[i][i] < 0) return true;
  return false;
}

void printMatrix(const vector<vector<int>>& dist) {
  for (auto& row : dist) {
    for (int d : row) {
      if (d == INF) cout << "INF ";
      else cout << d << " ";
    }
    cout << endl;
  }
}

int main() {
  vector<vector<int>> dist = {{0, -1, 2}, {1, 0, INF}, {3, 1, 0}};
  cout << "dist = [[0,-1,2],[1,0,INF],[3,1,0]]" << endl;
  floydWarshall(dist);
  printMatrix(dist);  // 0 -1 2 / 1 0 3 / 2 1 0

  dist = {{0, 4, INF, 5, INF},
          {INF, 0, 1, INF, 6},
          {2, INF, 0, 3, INF},
          {INF, INF, 1, 0, 2},
          {1, INF, INF, 4, 0}};
  cout << "\ndist = [[0,4,INF,5,INF],[INF,0,1,INF,6],[2,INF,0,3,INF],"
       << "[INF,INF,1,0,2],[1,INF,INF,4,0]]" << endl;
  floydWarshall(dist);
  printMatrix(dist);  // 0 4 5 5 7 / 3 0 1 4 6 / 2 6 0 3 5 / 3 7 1 0 2 / 1 5 5 4 0

  dist = {{0, 2}, {INF, 0}};
  cout << "\ndist = [[0,2],[INF,0]]" << endl;
  floydWarshall(dist);
  printMatrix(dist);  // 0 2 / INF 0

  // 0 -> 1 -> 2 -> 0 sums to 1 - 1 - 1 = -1: a negative cycle
  dist = {{0, 1, INF}, {INF, 0, -1}, {-1, INF, 0}};
  cout << "\ndist = [[0,1,INF],[INF,0,-1],[-1,INF,0]]" << endl;
  floydWarshall(dist);
  cout << "negative cycle: " << (hasNegCycle(dist) ? "yes" : "no") << endl;  // yes

  return 0;
}

/*
    ==========================================================================
    DRY RUN: dist = [[0,-1,2],[1,0,INF],[3,1,0]]
             (answer = [[0,-1,2],[1,0,3],[2,1,0]])
    ==========================================================================

    Tracked state:
      k          - the vertex allowed in the middle in this round
      dist[i][j] - shortest i -> j using only 0 .. k in between

    Initial state (no vertex allowed in between: just the direct edges):
             to:   0    1    2
      from 0:      0   -1    2
      from 1:      1    0  INF
      from 2:      3    1    0

    --------------------------------------------------------------------------
    k = 0  (try i -> 0 -> j)        column 0 = [0, 1, 3],  row 0 = [0, -1, 2]
      i = 0: dist[0][0] = 0, so 0 + dist[0][j] = dist[0][j]   -> no change
      i = 1: dist[1][0] = 1
               j = 0: 1 + 0  = 1  vs 1                         -> no change
               j = 1: 1 - 1  = 0  vs 0                         -> no change
               j = 2: 1 + 2  = 3  vs INF                       -> dist[1][2] = 3
      i = 2: dist[2][0] = 3
               j = 0: 3 + 0  = 3  vs 3                         -> no change
               j = 1: 3 - 1  = 2  vs 1                         -> no change
               j = 2: 3 + 2  = 5  vs 0                         -> no change

             to:   0    1    2
      from 0:      0   -1    2
      from 1:      1    0    3      <- 1 -> 0 -> 2 is now known
      from 2:      3    1    0
    --------------------------------------------------------------------------
    k = 1  (try i -> 1 -> j)        column 1 = [-1, 0, 1], row 1 = [1, 0, 3]
      i = 0: dist[0][1] = -1
               j = 0: -1 + 1 = 0  vs 0                         -> no change
               j = 1: -1 + 0 = -1 vs -1                        -> no change
               j = 2: -1 + 3 = 2  vs 2                         -> no change (tie)
      i = 1: dist[1][1] = 0, so nothing can improve           -> no change
      i = 2: dist[2][1] = 1
               j = 0: 1 + 1  = 2  vs 3                         -> dist[2][0] = 2
               j = 1: 1 + 0  = 1  vs 1                         -> no change
               j = 2: 1 + 3  = 4  vs 0                         -> no change

             to:   0    1    2
      from 0:      0   -1    2
      from 1:      1    0    3
      from 2:      2    1    0      <- 2 -> 1 -> 0 beats the direct edge 2 -> 0
    --------------------------------------------------------------------------
    k = 2  (try i -> 2 -> j)        column 2 = [2, 3, 0],  row 2 = [2, 1, 0]
      i = 0: dist[0][2] = 2
               j = 0: 2 + 2  = 4  vs 0                         -> no change
               j = 1: 2 + 1  = 3  vs -1                        -> no change
      i = 1: dist[1][2] = 3
               j = 0: 3 + 2  = 5  vs 1                         -> no change
               j = 1: 3 + 1  = 4  vs 0                         -> no change
      i = 2: dist[2][2] = 0, so nothing can improve           -> no change
      (j = 2 for i = 0, 1 just adds dist[2][2] = 0: no change either)

    --------------------------------------------------------------------------
    Summary:

      k  | allowed in between | cells changed
      ---+--------------------+--------------------------------
      0  | {0}                | dist[1][2]: INF -> 3  (1->0->2)
      1  | {0, 1}             | dist[2][0]: 3   -> 2  (2->1->0)
      2  | {0, 1, 2}          | none

    Final:
             to:   0    1    2
      from 0:      0   -1    2
      from 1:      1    0    3
      from 2:      2    1    0

    Note: notice that in each round, row k and column k never changed (the
    "row k" / "column k" values listed at the top of each round stay the
    same throughout it). That is why the in-place update is safe: every
    dist[i][k] and dist[k][j] read in round k is the value from before it.
*/
