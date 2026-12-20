#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted, undirected, connected graph with V vertices
//    (0 .. V - 1) and a list of edges, where edges[i] = [u, v, wt] is an
//    edge u - v of weight wt (each edge listed once), return the sum of the
//    edge weights of its Minimum Spanning Tree (MST).
//    A spanning tree connects all V vertices using exactly V - 1 edges and
//    no cycle; the MST is the spanning tree with the smallest total weight.
//
// Example:
//                   4
//           +---------------+
//           |  2          3 |
//   V = 5:  0 ----- 1 ----- 2
//           |     / |      /
//         6 |  8 /  | 5   / 7
//           |  /    |    /
//           3 ----- 4 --+
//              9
// edges = [[0,1,2], [0,2,4], [0,3,6], [1,2,3], [1,3,8], [1,4,5], [2,4,7],
//          [3,4,9]]
//   ->  16   (MST edges: 0-1 (2), 1-2 (3), 1-4 (5), 0-3 (6))
//
// V = 3, edges = [[0,1,5], [1,2,3], [0,2,1]]  ->  4   (edges 0-2 (1), 1-2 (3))
// V = 2, edges = [[0,1,5]]                     ->  5

/*
    Approach: Kruskal's algorithm - cheapest edges first, skip any that
              would close a cycle

    - Prim (01-minimum_spanning_tree_prims_algorithm.cpp) grows ONE tree
      outwards. Kruskal looks at the whole edge list instead: sort the edges
      by weight and take them cheapest first, skipping an edge if its two
      ends are already connected (adding it would close a cycle).
    - Why the cheapest usable edge is safe: if u and v are in different
      components, the edge u - v crosses from u's component to the rest of
      the graph. Every cheaper edge has already been looked at, so no
      cheaper edge crosses there - by the cut property it belongs to an MST.
    - "Are u and v already connected?" is exactly what a DSU answers
      (03-disjoint_set_union_by_size.cpp): find(u) == find(v) means the same
      component. Taking an edge merges the two components with unionSet.
    - unionSet returns whether it merged anything, so one call both checks
      for a cycle and joins the components.
    - Early stop: a spanning tree has exactly V - 1 edges, so once that many
      are taken every later edge would be skipped anyway.
    - Edges are copied into (wt, u, v) tuples so the input is not reordered
      and the default tuple sort orders by weight first.

    Algorithm Steps
    ----------------
    1. Copy the edges as (wt, u, v) and sort them by weight.
    2. Make a DSU over the V vertices; sum = 0, taken = 0.
    3. For each (wt, u, v) in sorted order:
         if unionSet(u, v) merged two components, add wt to sum and
         increment taken; stop once taken == V - 1.
    4. Return sum.

    Time Complexity: O(E log E) - sorting the edges; the E DSU operations
                     cost O(E * alpha(V)), nearly O(E)
    Space Complexity: O(V + E) - the DSU arrays and the sorted edge copy
*/
class MyDSU {
  vector<int> parent, size;

 public:
  MyDSU(int n) {
    parent.resize(n + 1);
    size.resize(n + 1, 1);  // every element starts alone: a set of size 1
    for (int i = 0; i <= n; ++i) parent[i] = i;  // each element is its own root
  }

  int find(int x) {
    if (parent[x] == x) return x;
    // path compression: point x straight at the root on the way back
    return parent[x] = find(parent[x]);
  }

  // merges x's and y's sets; returns false if they were already one set
  bool unionSet(int x, int y) {
    int rx = find(x), ry = find(y);
    if (rx == ry) return false;  // already connected: this edge would be a cycle

    // union by size: rx becomes the bigger root, ry's smaller set hangs under it
    if (size[rx] < size[ry]) swap(rx, ry);
    parent[ry] = rx;
    size[rx] += size[ry];
    return true;
  }
};

int kruskalsMST(int V, vector<vector<int>>& edges) {
  // (wt, u, v): sorting tuples orders by wt first
  vector<tuple<int, int, int>> sorted;
  for (auto& e : edges) sorted.push_back({e[2], e[0], e[1]});
  sort(sorted.begin(), sorted.end());

  MyDSU dsu(V);
  int sum = 0, taken = 0;

  for (auto& [wt, u, v] : sorted) {
    if (!dsu.unionSet(u, v)) continue;  // u and v already connected: skip (cycle)
    sum += wt;
    if (++taken == V - 1) break;  // a spanning tree is complete with V - 1 edges
  }

  return sum;
}

int main() {
  vector<vector<int>> edges = {{0, 1, 2}, {0, 2, 4}, {0, 3, 6}, {1, 2, 3},
                               {1, 3, 8}, {1, 4, 5}, {2, 4, 7}, {3, 4, 9}};
  cout << "V = 5, edges = [[0,1,2],[0,2,4],[0,3,6],[1,2,3],[1,3,8],[1,4,5],"
       << "[2,4,7],[3,4,9]]" << endl;
  cout << "MST weight: " << kruskalsMST(5, edges) << endl;  // 16

  edges = {{0, 1, 5}, {1, 2, 3}, {0, 2, 1}};
  cout << "\nV = 3, edges = [[0,1,5],[1,2,3],[0,2,1]]" << endl;
  cout << "MST weight: " << kruskalsMST(3, edges) << endl;  // 4

  edges = {{0, 1, 5}};
  cout << "\nV = 2, edges = [[0,1,5]]" << endl;
  cout << "MST weight: " << kruskalsMST(2, edges) << endl;  // 5

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 5, edges = [[0,1,2],[0,2,4],[0,3,6],[1,2,3],[1,3,8],
                              [1,4,5],[2,4,7],[3,4,9]]   (answer = 16)
    ==========================================================================

    Tracked state:
      sets  - the DSU components (root listed first)
      sum   - total weight taken so far
      taken - number of MST edges taken; stop at V - 1 = 4

    Sorted edges (wt, u, v):
      (2,0,1) (3,1,2) (4,0,2) (5,1,4) (6,0,3) (7,2,4) (8,1,3) (9,3,4)

    Initial state:
      sets = {0} {1} {2} {3} {4}     sum = 0     taken = 0

    --------------------------------------------------------------------------
    (2,0,1): find(0) = 0, find(1) = 1 -> different, take it
             sizes 1 vs 1 -> 1 under 0
             sets = {0,1} {2} {3} {4}            sum = 2     taken = 1
    --------------------------------------------------------------------------
    (3,1,2): find(1) = 0, find(2) = 2 -> different, take it
             sizes 2 vs 1 -> 2 under 0
             sets = {0,1,2} {3} {4}              sum = 5     taken = 2
    --------------------------------------------------------------------------
    (4,0,2): find(0) = 0, find(2) = 0 -> SAME set, skip
             (0 - 1 - 2 already connects them; 0 - 2 would close a cycle)
             sets = {0,1,2} {3} {4}              sum = 5     taken = 2
    --------------------------------------------------------------------------
    (5,1,4): find(1) = 0, find(4) = 4 -> different, take it
             sizes 3 vs 1 -> 4 under 0
             sets = {0,1,2,4} {3}                sum = 10    taken = 3
    --------------------------------------------------------------------------
    (6,0,3): find(0) = 0, find(3) = 3 -> different, take it
             sizes 4 vs 1 -> 3 under 0
             sets = {0,1,2,3,4}                  sum = 16    taken = 4
             taken == V - 1 -> stop
    --------------------------------------------------------------------------
    (7,2,4), (8,1,3), (9,3,4) are never looked at: every vertex is already in
    one set, so each of them would have been skipped as a cycle.

    --------------------------------------------------------------------------
    Summary:

      Edge     | find(u) | find(v) | Action | sum | taken
      ---------+---------+---------+--------+-----+------
      (2,0,1)  |    0    |    1    | take   |  2  |  1
      (3,1,2)  |    0    |    2    | take   |  5  |  2
      (4,0,2)  |    0    |    0    | skip   |  5  |  2
      (5,1,4)  |    0    |    4    | take   | 10  |  3
      (6,0,3)  |    0    |    3    | take   | 16  |  4   -> stop

    Final: MST weight = 16, edges 0-1, 1-2, 1-4, 0-3.

    Note: the cheap edge 0 - 2 (weight 4) was skipped even though it is
    cheaper than two edges that were taken. Kruskal does not take an edge
    just because it is cheap - only if it joins two separate components.
    Prim (01) builds the same tree, but adds the edges in a different order.
*/
