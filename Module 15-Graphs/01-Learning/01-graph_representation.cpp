#include <bits/stdc++.h>
using namespace std;

// Q: Given the number of vertices n (numbered 0 .. n - 1) and a list of
//    undirected edges, build the graph in the two standard representations -
//    an adjacency matrix and an adjacency list - and print both.
//
// Example:
//        0
//       / \  //
//      1   2
//       \ /  //
//        3
//        |
//        4
// n = 5, edges = {0-1, 0-2, 1-3, 2-3, 3-4}
//
// adjacency matrix:        adjacency list:
//   0 1 1 0 0                0 -> 1 2
//   1 0 0 1 0                1 -> 0 3
//   1 0 0 1 0                2 -> 0 3
//   0 1 1 0 1                3 -> 1 2 4
//   0 0 0 1 0                4 -> 3

/*
    Approach: Two ways to store the same edges

    - A graph is a set of vertices plus a set of edges. The question is how to
      store the edges so the operations a graph algorithm needs are cheap:
      "is there an edge between u and v?" and "who are the neighbours of u?".
    - Adjacency MATRIX: an n x n table where matrix[u][v] is 1 if there is an
      edge from u to v and 0 otherwise.
        - "is there an edge u-v?" is one lookup: O(1);
        - "list the neighbours of u" scans a whole row: O(n), even if u has
          only one neighbour;
        - it always takes O(n^2) space, however few edges there are.
    - Adjacency LIST: for every vertex, a list of its neighbours.
        - "list the neighbours of u" is exactly adj[u]: O(degree of u);
        - "is there an edge u-v?" scans adj[u]: O(degree of u);
        - it takes O(n + E) space, which is far smaller for a sparse graph.
      Almost every traversal and shortest-path algorithm needs "visit all the
      neighbours of u", so the adjacency list is the default choice; the
      matrix is for small or dense graphs, or when constant-time edge lookups
      matter.
    - An UNDIRECTED edge u-v is a two-way street, so it is stored in both
      directions: matrix[u][v] and matrix[v][u], adj[u] gets v and adj[v] gets
      u. A DIRECTED edge u -> v would store only the first of each pair.
    - A WEIGHTED graph stores the weight instead of 1 in the matrix, and a
      pair (neighbour, weight) instead of a plain neighbour in the list:
          vector<vector<pair<int,int>>> adj;     adj[u].push_back({v, w});
    - The list is built with push_back in the order the edges are given, so
      each neighbour list keeps that order; traversal output (BFS / DFS)
      follows it.

    Algorithm Steps
    ----------------
    Adjacency matrix:
    1. Create an n x n table filled with 0.
    2. For each edge (u, v): set matrix[u][v] = 1 and matrix[v][u] = 1.
    Adjacency list:
    1. Create n empty lists.
    2. For each edge (u, v): append v to adj[u] and u to adj[v].

    Time Complexity: matrix O(n^2 + E) - n^2 to create the table, E to fill it;
                     list O(n + E) - n empty lists, then one append per
                     direction of each edge
    Space Complexity: matrix O(n^2) always; list O(n + E)
*/
vector<vector<int>> buildAdjMatrix(int n, const vector<pair<int, int>>& edges) {
  vector<vector<int>> matrix(n, vector<int>(n, 0));

  for (const auto& edge : edges) {
    int u = edge.first;
    int v = edge.second;
    matrix[u][v] = 1;
    matrix[v][u] = 1;  // undirected: the edge works in both directions
  }

  return matrix;
}

vector<vector<int>> buildAdjList(int n, const vector<pair<int, int>>& edges) {
  vector<vector<int>> adj(n);

  for (const auto& edge : edges) {
    int u = edge.first;
    int v = edge.second;
    adj[u].push_back(v);
    adj[v].push_back(u);  // undirected: store the edge at both ends
  }

  return adj;
}

void printMatrix(const vector<vector<int>>& matrix) {
  for (const auto& row : matrix) {
    for (int value : row) cout << value << " ";
    cout << endl;
  }
}

void printList(const vector<vector<int>>& adj) {
  for (int u = 0; u < (int)adj.size(); ++u) {
    cout << u << " ->";
    for (int v : adj[u]) cout << " " << v;
    cout << endl;
  }
}

int main() {
  int n = 5;
  vector<pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
  cout << "n = 5, edges = {0-1, 0-2, 1-3, 2-3, 3-4}" << endl;

  cout << "\nadjacency matrix:" << endl;
  printMatrix(buildAdjMatrix(n, edges));

  cout << "\nadjacency list:" << endl;
  printList(buildAdjList(n, edges));

  // a graph with an isolated vertex and a vertex of degree 3
  n = 4;
  edges = {{0, 1}, {0, 2}, {0, 3}};
  cout << "\nn = 4, edges = {0-1, 0-2, 0-3}" << endl;
  cout << "adjacency list:" << endl;
  printList(buildAdjList(n, edges));

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 5, edges = {0-1, 0-2, 1-3, 2-3, 3-4}
    ==========================================================================

    Tracked state:
      matrix - the n x n table (row u, column v)
      adj    - the neighbour lists

    Initial state: matrix is all 0; adj = {0: [], 1: [], 2: [], 3: [], 4: []}

    --------------------------------------------------------------------------
    edge 0-1   matrix[0][1] = 1, matrix[1][0] = 1       adj[0] = [1]     adj[1] = [0]
    edge 0-2   matrix[0][2] = 1, matrix[2][0] = 1       adj[0] = [1, 2]  adj[2] = [0]
    edge 1-3   matrix[1][3] = 1, matrix[3][1] = 1       adj[1] = [0, 3]  adj[3] = [1]
    edge 2-3   matrix[2][3] = 1, matrix[3][2] = 1       adj[2] = [0, 3]  adj[3] = [1, 2]
    edge 3-4   matrix[3][4] = 1, matrix[4][3] = 1       adj[3] = [1, 2, 4]  adj[4] = [3]
    --------------------------------------------------------------------------

    Final matrix (row = from, column = to):

          0  1  2  3  4
       0  0  1  1  0  0
       1  1  0  0  1  0
       2  1  0  0  1  0
       3  0  1  1  0  1
       4  0  0  0  1  0

    Final adjacency list:

       0 -> 1 2
       1 -> 0 3
       2 -> 0 3
       3 -> 1 2 4
       4 -> 3

    ==========================================================================
    Summary table
    ==========================================================================

    | question                    | matrix                    | list               |
    |-----------------------------|---------------------------|--------------------|
    | edge between 1 and 3?       | matrix[1][3] -> O(1)      | scan adj[1] -> O(deg)|
    | neighbours of 3?            | scan row 3 -> O(n)        | adj[3] -> O(deg)   |
    | space for this graph        | 5 x 5 = 25 cells          | 10 entries (2E)    |

    Observations:
      - the undirected matrix is symmetric (matrix[u][v] == matrix[v][u]) and
        its diagonal is all zeros (no self-loops);
      - the sum of all list sizes is 2 * E = 10, since every edge is stored
        twice;
      - the number of entries in adj[u] is the degree of u: vertex 3 has
        degree 3, vertex 4 has degree 1.

    Cost of building:
      the matrix needs n^2 cells even for a graph with few edges, while the
      list grows only with the number of edges - which is why the list is the
      usual choice for the traversals in the next two files.
*/
