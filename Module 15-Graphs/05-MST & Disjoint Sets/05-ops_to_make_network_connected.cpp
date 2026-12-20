#include <bits/stdc++.h>
using namespace std;

// Q: There are n computers numbered 0 .. n - 1, connected by ethernet cables
//    con, where con[i] = [a, b] connects computers a and b. Any computer can
//    reach any other directly or through other computers.
//    In one operation you may remove a cable between two directly connected
//    computers and plug it in between any pair of disconnected computers.
//    Return the minimum number of operations needed to connect all the
//    computers, or -1 if it is not possible.
//
// Example:
//   n = 4, con = [[0,1], [0,2], [1,2]]  ->  1
//       0 --- 1                  0 --- 1
//        \   /         ->         \
//          2      3                 2 --- 3
//     (move the spare cable 1 - 2 to connect 3)
//
//   n = 6, con = [[0,1], [0,2], [0,3], [1,2], [1,3]]  ->  2
//     (3 groups {0,1,2,3} {4} {5}, and 2 spare cables to join them)
//
//   n = 6, con = [[0,1], [0,2], [0,3], [1,2]]  ->  -1
//     (only 4 cables, but connecting 6 computers needs at least 5)

/*
    Approach: count the connected components with a DSU

    - Connecting n computers needs at least n - 1 cables (a spanning tree).
      Moving cables never adds any, so if there are fewer than n - 1 cables
      the answer is -1.
    - Otherwise the answer is (number of components) - 1: each operation can
      join two components into one, and one operation per extra component
      is also the minimum, because a single cable can only join two of them.
    - Counting components with a DSU: start with n separate sets. Each cable
      whose ends are in different sets merges two sets (unionSet returns
      true); each such merge lowers the count by 1. So
          components = n - merges.
    - Why there are always enough spare cables once cables >= n - 1: a cable
      that does not merge anything is spare (its ends were already
      connected), so spare = cables - merges = cables - (n - components).
      With cables >= n - 1 this is at least components - 1 - exactly the
      number of moves needed. That is why the code never counts spares.
    - The same count could come from a DFS / BFS over the graph; the DSU
      just needs no adjacency list.

    Algorithm Steps
    ----------------
    1. If the number of cables < n - 1, return -1.
    2. Make a DSU over 0 .. n - 1; merges = 0.
    3. For every cable [a, b]: if unionSet(a, b) merged two sets, merges++.
    4. Return (n - merges) - 1.

    Time Complexity: O(n + E * alpha(n)) - building the DSU plus one
                     unionSet per cable, nearly O(n + E)
    Space Complexity: O(n) - the DSU arrays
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
    if (rx == ry) return false;  // already connected: this cable is spare

    // union by size: rx becomes the bigger root, ry's smaller set hangs under it
    if (size[rx] < size[ry]) swap(rx, ry);
    parent[ry] = rx;
    size[rx] += size[ry];
    return true;
  }
};

int makeConnected(int n, vector<vector<int>>& con) {
  // fewer than n - 1 cables can never connect n computers
  if ((int)con.size() < n - 1) return -1;

  MyDSU dsu(n);
  int merges = 0;
  for (auto& c : con) {
    if (dsu.unionSet(c[0], c[1])) merges++;  // joined two separate groups
  }

  int comps = n - merges;  // every merge turned two groups into one
  return comps - 1;        // one moved cable joins two groups
}

int main() {
  vector<vector<int>> con = {{0, 1}, {0, 2}, {1, 2}};
  cout << "n = 4, con = [[0,1],[0,2],[1,2]]" << endl;
  cout << "operations: " << makeConnected(4, con) << endl;  // 1

  con = {{0, 1}, {0, 2}, {0, 3}, {1, 2}, {1, 3}};
  cout << "\nn = 6, con = [[0,1],[0,2],[0,3],[1,2],[1,3]]" << endl;
  cout << "operations: " << makeConnected(6, con) << endl;  // 2

  con = {{0, 1}, {0, 2}, {0, 3}, {1, 2}};
  cout << "\nn = 6, con = [[0,1],[0,2],[0,3],[1,2]]" << endl;
  cout << "operations: " << makeConnected(6, con) << endl;  // -1

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 6, con = [[0,1],[0,2],[0,3],[1,2],[1,3]]   (answer = 2)
    ==========================================================================

    Tracked state:
      sets   - the DSU groups (root listed first)
      merges - cables that joined two separate groups
      spare  - cables whose ends were already connected (not tracked by the
               code, shown here to check there are enough)

    Check: 5 cables >= n - 1 = 5 -> possible, continue.

    Initial state:
      sets = {0} {1} {2} {3} {4} {5}     merges = 0

    --------------------------------------------------------------------------
    [0,1]: find(0) = 0, find(1) = 1 -> different, merge (1 under 0)
           sets = {0,1} {2} {3} {4} {5}          merges = 1
    --------------------------------------------------------------------------
    [0,2]: find(0) = 0, find(2) = 2 -> different, merge (2 under 0)
           sets = {0,1,2} {3} {4} {5}            merges = 2
    --------------------------------------------------------------------------
    [0,3]: find(0) = 0, find(3) = 3 -> different, merge (3 under 0)
           sets = {0,1,2,3} {4} {5}              merges = 3
    --------------------------------------------------------------------------
    [1,2]: find(1) = 0, find(2) = 0 -> same set, spare cable #1
           sets = {0,1,2,3} {4} {5}              merges = 3
    --------------------------------------------------------------------------
    [1,3]: find(1) = 0, find(3) = 0 -> same set, spare cable #2
           sets = {0,1,2,3} {4} {5}              merges = 3

    --------------------------------------------------------------------------
    comps = n - merges = 6 - 3 = 3        ({0,1,2,3}, {4}, {5})
    answer = comps - 1 = 2

    Summary:

      Cable  | find(a) | find(b) | Result | merges | comps
      -------+---------+---------+--------+--------+------
      [0,1]  |    0    |    1    | merge  |   1    |  5
      [0,2]  |    0    |    2    | merge  |   2    |  4
      [0,3]  |    0    |    3    | merge  |   3    |  3
      [1,2]  |    0    |    0    | spare  |   3    |  3
      [1,3]  |    0    |    0    | spare  |   3    |  3

    Final: 3 groups need 2 joins; the 2 spare cables (1-2 and 1-3) can be
    moved to, e.g., 0 - 4 and 0 - 5. Answer = 2.

    Note: spare = cables - merges = 5 - 3 = 2 = comps - 1, so there were just
    enough. The n - 1 check at the start guarantees this is never short.
*/
