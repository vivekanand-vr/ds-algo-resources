#include <bits/stdc++.h>
using namespace std;

// Q: (GfG M-Coloring Problem) Given an undirected graph consisting of V
// vertices numbered from 0 to V - 1, represented by an adjacency list adj[][],
// and an integer m, check whether the graph can be colored using at most m
// different colors such that no two adjacent vertices have the same color.
// Note: The graph may be connected or disconnected.
//
// Example:
// V = 4, edges = (0,1) (1,3) (2,3) (3,0) (0,2), m = 3  ->  true
// V = 4, edges = (0,1) (1,3) (2,3) (3,0) (0,2), m = 2  ->  false
//        (0, 1 and 3 are all joined to each other - a triangle needs 3 colors)
// V = 3, no edges, m = 1                             ->  true

/*
    Approach: Backtracking - color the vertices one at a time

    - Go through the vertices in order 0, 1, ..., V-1. For vertex node, try
      each color 1..m. A color is allowed when no neighbour already has it
      (neighbours with a higher number are still 0, uncolored, so they never
      clash).
    - Give node the first allowed color and recurse on node + 1. If that
      recursion fails, take the color back (set 0) and try the next color.
    - If no color works for node, return false: some earlier choice must
      change, so the caller tries its next color.
    - Base case: node == V - every vertex has a color and no edge joins two
      equal colors: true.
    - A disconnected graph needs nothing special: vertices are visited by
      number, not by following edges, so every component is colored.

    Algorithm Steps
    ----------------
    graphColoring(V, adj, m):
    1. color[0..V-1] = 0.
    2. Return solve(0).

    solve(node):
    1. If node == V, return true.
    2. For col = 1..m:
         if isSafe(node, col): color[node] = col;
                               if solve(node + 1) return true;
                               color[node] = 0.
    3. Return false.

    isSafe(node, col): false if any neighbour of node has color col.

    Time Complexity: O(m^V * V) in the worst case - each of the V vertices can
                      try m colors, and each try checks up to V neighbours
                      (O(m^V * E) summed more tightly over the edges).
    Space Complexity: O(V) - the color array and a recursion depth of V.
*/

bool isSafe(int node, int col, vector<vector<int>>& adj, vector<int>& color) {
  for (int nb : adj[node]) {
    if (color[nb] == col) return false;   // a neighbour already has this color
  }
  return true;
}

bool solve(int node, int V, int m, vector<vector<int>>& adj, vector<int>& color) {
  if (node == V) return true;   // every vertex is colored

  for (int col = 1; col <= m; ++col) {
    if (isSafe(node, col, adj, color)) {
      color[node] = col;
      if (solve(node + 1, V, m, adj, color)) return true;
      color[node] = 0;          // undo: this color led to a dead end
    }
  }
  return false;                 // no color fits - an earlier choice must change
}

bool graphColoring(int V, vector<vector<int>>& adj, int m) {
  vector<int> color(V, 0);      // 0 = not colored yet
  return solve(0, V, m, adj, color);
}

vector<vector<int>> buildAdj(int V, vector<pair<int, int>> edges) {
  vector<vector<int>> adj(V);
  for (auto [a, b] : edges) {
    adj[a].push_back(b);
    adj[b].push_back(a);
  }
  return adj;
}

int main() {
  vector<pair<int, int>> edges = {{0, 1}, {1, 3}, {2, 3}, {3, 0}, {0, 2}};
  vector<vector<int>> adj = buildAdj(4, edges);
  cout << "V = 4, m = 3  ->  " << (graphColoring(4, adj, 3) ? "true" : "false") << endl;
  cout << "V = 4, m = 2  ->  " << (graphColoring(4, adj, 2) ? "true" : "false") << endl;

  vector<vector<int>> none = buildAdj(3, {});
  cout << "V = 3, no edges, m = 1  ->  " << (graphColoring(3, none, 1) ? "true" : "false") << endl;
  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 4, edges (0,1) (1,3) (2,3) (3,0) (0,2), m = 2  (answer false)
    ==========================================================================

      adj[0] = 1, 3, 2      adj[1] = 0, 3      adj[2] = 3, 0      adj[3] = 1, 2, 0

    Tracked state: color[0..3], 0 meaning uncolored.

    solve(0): col 1 safe            color = 1 0 0 0
      solve(1): col 1 clashes with 0; col 2 safe      color = 1 2 0 0
        solve(2): col 1 clashes with 0; col 2 safe    color = 1 2 2 0
          solve(3): col 1 clashes with 0; col 2 clashes with 1 -> false
        undo 2 -> no colors left for 2 -> false
      undo 1 -> no colors left for 1 -> false
    undo 0; col 2 safe              color = 2 0 0 0
      solve(1): col 1 safe          color = 2 1 0 0
        solve(2): col 1 safe        color = 2 1 1 0
          solve(3): col 1 clashes with 1; col 2 clashes with 0 -> false
        undo 2; col 2 clashes with 0 -> false
      undo 1; col 2 clashes with 0 -> false
    undo 0 -> no colors left -> false

    RETURN false

    Summary table
    | vertex | colors tried | why each failed                       |
    |--------|--------------|---------------------------------------|
    | 3      | 1, 2         | 0 and 1 (a triangle) use both colors  |
    | 2      | 1, 2         | every choice leaves 3 stuck            |
    | 1      | 1, 2         | every choice leaves 3 stuck            |
    | 0      | 1, 2         | every choice leaves 3 stuck            |

    With m = 3, vertex 3 takes color 3 on the first path:
    color = 1 2 2 3 -> true.

    Edge cases
    - no edges: every vertex takes color 1 with no clash, true for any m >= 1.
    - a vertex joined to itself is not expected; it could never be colored.
*/
