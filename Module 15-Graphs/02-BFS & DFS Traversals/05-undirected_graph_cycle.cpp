#include <bits/stdc++.h>
using namespace std;

// Q: Given an undirected graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list adj, where adj[u] lists the neighbours of u, check whether
//    the graph contains a cycle. The graph may be disconnected, and it has no
//    self-loops or repeated edges.
//
// Example:
//        0 --- 1
//         \   /  //
//           2 --- 3
// adj = {0: [1, 2], 1: [0, 2], 2: [1, 0, 3], 3: [2]}  ->  true   (the cycle 0 - 1 - 2 - 0)
//
// adj = {0: [1], 1: [0, 2], 2: [1, 3], 3: [2]}  ->  false         (a path: no cycle)
//
// adj = {0: [1], 1: [0], 2: [3, 4], 3: [2, 4], 4: [3, 2]}  ->  true
//   (two components: 0 - 1 is a plain edge, but 2 - 3 - 4 - 2 is a cycle)
//
// adj = {0: []}  ->  false   (a single vertex)

/*
    Approach: DFS that remembers the vertex it came from

    - Walk the graph with a DFS, marking the vertices that are visited. In a
      graph WITHOUT cycles, the DFS only ever meets unvisited vertices, or the
      vertex it just came from.
    - An undirected edge u - v appears in both lists, so when the DFS goes from
      u to v it will see u again in adj[v]. That neighbour is already visited,
      but it is not a cycle - it is just the edge the DFS walked along. So each
      call carries `parent`, the vertex it was entered from, and ignores it.
    - Any OTHER neighbour that is already visited is reached by a second route:
      the DFS got to it through a different path, and now there is an edge back
      to it too. Two different paths between the same pair of vertices is a
      cycle, so return true.
    - Concretely, for each neighbour of `vertex`:
        - not visited -> recurse into it with vertex as its parent; if that
          call finds a cycle, pass the answer up;
        - visited and not the parent -> a cycle;
        - visited and the parent -> skip it.
    - The graph may have several components, and a cycle may sit in any one of
      them. So start a DFS from every vertex that is not visited yet, with no
      parent (-1); a component that is a tree finishes with false and the loop
      moves on to the next.
    - The test "visited and not the parent" relies on the graph having no
      repeated edges: with two edges between the same pair, the second edge
      would be a cycle that this check cannot see. The problem excludes them.
    - Alternative (not applied here): the same search with BFS, storing the
      parent next to each queued vertex; or Union-Find, which reports a cycle
      when an edge joins two vertices that are already in the same set.

    Algorithm Steps
    ----------------
    1. Create a visited array of V false values.
    2. For every vertex from 0 to V - 1: if it is not visited and
       dfs(vertex, -1) returns true, return true.
    3. dfs(vertex, parent): mark vertex visited, then for each neighbour in
       adj[vertex]:
         a. if neighbour is not visited: if dfs(neighbour, vertex) returns true,
            return true;
         b. else if neighbour != parent: return true.
       Return false after the loop.
    4. Return false.

    Time Complexity: O(V + E) - every vertex is visited once, and every adjacency
                     list is scanned once (2E entries in total)
    Space Complexity: O(V) - the visited array and the recursion stack
*/
bool dfs(int vertex, int parent, const vector<vector<int>>& adj, vector<bool>& visited) {
  visited[vertex] = true;

  for (int neighbour : adj[vertex]) {
    if (!visited[neighbour]) {
      if (dfs(neighbour, vertex, adj, visited)) return true;
    } else if (neighbour != parent) {
      return true;  // already visited and not the vertex we came from: a second route to it
    }
  }

  return false;
}

bool isCycle(const vector<vector<int>>& adj) {
  int n = adj.size();
  vector<bool> visited(n, false);

  for (int vertex = 0; vertex < n; ++vertex) {
    if (!visited[vertex]) {
      if (dfs(vertex, -1, adj, visited)) return true;  // -1: the start of a component has no parent
    }
  }

  return false;
}

int main() {
  vector<vector<int>> adj = {{1, 2}, {0, 2}, {1, 0, 3}, {2}};
  cout << "adj = {0: [1, 2], 1: [0, 2], 2: [1, 0, 3], 3: [2]}" << endl;
  cout << "has a cycle: " << (isCycle(adj) ? "true" : "false") << endl;  // true

  adj = {{1}, {0, 2}, {1, 3}, {2}};
  cout << "\nadj = {0: [1], 1: [0, 2], 2: [1, 3], 3: [2]}" << endl;
  cout << "has a cycle: " << (isCycle(adj) ? "true" : "false") << endl;  // false

  adj = {{1}, {0}, {3, 4}, {2, 4}, {3, 2}};
  cout << "\nadj = {0: [1], 1: [0], 2: [3, 4], 3: [2, 4], 4: [3, 2]}" << endl;
  cout << "has a cycle: " << (isCycle(adj) ? "true" : "false") << endl;  // true

  adj = vector<vector<int>>(1);  // one vertex, no neighbours
  cout << "\nadj = {0: []}" << endl;
  cout << "has a cycle: " << (isCycle(adj) ? "true" : "false") << endl;  // false

  return 0;
}

/*
    ==========================================================================
    DRY RUN: adj = {0: [1, 2], 1: [0, 2], 2: [1, 0, 3], 3: [2]}   (answer = true)
    ==========================================================================

        0 --- 1
         \   /
           2 --- 3

    Tracked state:
      dfs(v, p) - the recursive call on vertex v, entered from parent p
                  (indent = recursion depth)
      visited   - vertices whose call has started

    --------------------------------------------------------------------------
    vertex = 0   not visited -> dfs(0, -1)
    dfs(0, -1)   mark 0
      neighbour 1: not visited -> dfs(1, 0)
        dfs(1, 0)   mark 1
          neighbour 0: visited, and it is the parent -> skip (the edge we came on)
          neighbour 2: not visited -> dfs(2, 1)
            dfs(2, 1)   mark 2
              neighbour 1: visited, and it is the parent -> skip
              neighbour 0: visited, and the parent is 1, not 0 -> CYCLE
              -> return true
          -> true
      -> true
    --------------------------------------------------------------------------
    RETURN true

    ==========================================================================
    Summary table
    ==========================================================================

    | call     | neighbour | visited? | is the parent? | outcome                |
    |----------|-----------|----------|----------------|------------------------|
    | dfs(0,-1)|     1     |    no    |       -        | recurse into 1         |
    | dfs(1,0) |     0     |   yes    |      yes       | skip                   |
    | dfs(1,0) |     2     |    no    |       -        | recurse into 2         |
    | dfs(2,1) |     1     |   yes    |      yes       | skip                   |
    | dfs(2,1) |     0     |   yes    |      no        | cycle -> true          |

    Vertex 2 reached 0 two ways: down the path 0 -> 1 -> 2, and through the
    direct edge 2 - 0. That second route is the cycle 0 - 1 - 2 - 0.

    The second main() case, the path 0 - 1 - 2 - 3: every visited neighbour met
    is the parent (the edge just walked), so nothing is reported -> false.

    The third case has two components; the first, 0 - 1, is a plain edge and
    its DFS returns false. The loop then reaches vertex 2, unvisited: dfs(2, -1)
    goes to 3, and from 3 the neighbour 4 is unvisited, so dfs(4, 3) runs and
    finds 3 and then 2 on its list. 2 is visited and is not the parent 3 ->
    cycle -> true.

    Step count backing O(V + E):
      each vertex's call runs once, and its neighbour loop scans each list
      entry once; the loop over the vertices adds O(V).
*/
