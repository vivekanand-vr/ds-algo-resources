#include <bits/stdc++.h>
using namespace std;

// Q: Given a connected undirected graph as an adjacency list adj with V
//    vertices (numbered 0 .. V - 1), return the depth-first traversal of the
//    graph starting from vertex 0. Visit the neighbours of each vertex in the
//    order they appear in its list, and visit every vertex exactly once.
//
// Example:
//        0
//       /|\  //
//      2 3 1
//      |
//      4
// adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}  ->  [0, 2, 4, 3, 1]
//
// adj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}  ->  [0, 1, 3, 2, 4]
// adj = {0: []}  ->  [0]

/*
    Approach: Recursion - go as deep as possible, then come back

    - Depth-first search follows one path as far as it can before trying
      anything else: from a vertex it takes the first unvisited neighbour,
      from there the first unvisited neighbour of that, and so on, until it
      reaches a vertex with nothing new to visit. Then it backs up to the
      most recent vertex that still has an unvisited neighbour and continues
      from there.
    - Recursion gives that "back up" for free: the call stack remembers where
      each vertex's neighbour loop stands. dfs(u) records u, then loops over
      its neighbours and calls dfs(v) on each one that is not yet visited.
      When a call returns, the loop in the caller resumes with the next
      neighbour.
    - The visited array does the same job as in BFS: cycles and the two-way
      edges of an undirected graph would otherwise send the search back where
      it came from. A vertex is marked visited the moment its call starts.
      Note that the check happens inside the loop, at the time the neighbour
      is reached: a neighbour that was unvisited when the loop started may
      have been visited by an earlier branch of the same loop.
    - Compare with BFS: the same visited array and the same traversal of the
      lists, but a stack (here the recursion) instead of a queue. Swapping the
      queue for a stack changes "closest first" into "deepest first".
    - Like BFS, this visits only the vertices REACHABLE from 0; for a graph that
      may be disconnected, start a new DFS from every vertex that is still
      unvisited.
    - Recursion depth can reach V (a graph that is a single long path), so a
      very large path graph can overflow the call stack. An explicit stack
      avoids that: push 0; pop a vertex; if it is unvisited, mark and record
      it and push its neighbours in REVERSE order, so that the first neighbour
      is popped first and the order matches the recursive one.

    Algorithm Steps
    ----------------
    1. Create a visited array of size V, all false, and an empty result.
    2. dfs(u):
         a. Mark u visited and append it to the result.
         b. For each neighbour v of u, in list order: if v is not visited,
            call dfs(v).
    3. Call dfs(0) and return the result.

    Time Complexity: O(V + E) - every vertex is visited once, and each
                     adjacency list is scanned once, so every edge is looked
                     at twice (once from each end)
    Space Complexity: O(V) - the visited array, plus the recursion stack, which
                      is up to V frames deep (the result is O(V) as well)
*/
void dfs(int u, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& result) {
  visited[u] = true;
  result.push_back(u);

  for (int v : adj[u]) {
    if (!visited[v]) dfs(v, adj, visited, result);  // dive into the first unvisited neighbour
  }
}

vector<int> dfsOfGraph(int V, const vector<vector<int>>& adj) {
  vector<int> result;
  vector<bool> visited(V, false);

  dfs(0, adj, visited, result);

  return result;
}

void printVector(const vector<int>& values) {
  cout << "[";
  for (int i = 0; i < (int)values.size(); ++i) {
    cout << values[i] << (i + 1 < (int)values.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  // adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}
  vector<vector<int>> adj = {{2, 3, 1}, {0}, {0, 4}, {0}, {2}};
  cout << "adj = {0: [2, 3, 1], 1: [0], 2: [0, 4], 3: [0], 4: [2]}" << endl;
  cout << "DFS from 0: ";
  printVector(dfsOfGraph(5, adj));  // [0, 2, 4, 3, 1]

  // the graph from the representation file
  adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
  cout << "\nadj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}" << endl;
  cout << "DFS from 0: ";
  printVector(dfsOfGraph(5, adj));  // [0, 1, 3, 2, 4]

  // a single vertex
  adj = vector<vector<int>>(1);  // one vertex, no neighbours
  cout << "\nadj = {0: []}" << endl;
  cout << "DFS from 0: ";
  printVector(dfsOfGraph(1, adj));  // [0]

  return 0;
}

/*
    ==========================================================================
    DRY RUN: adj = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3]}
             (answer = [0, 1, 3, 2, 4])
    ==========================================================================

          0
         / \
        1   2
         \ /
          3
          |
          4

    Tracked state:
      dfs(x)  - the recursive call on vertex x (indent = recursion depth)
      visited - vertices whose call has started
      result  - the DFS order so far

    Initial state: visited = {}, result = []

    --------------------------------------------------------------------------
    dfs(0)    visit 0                                  result = [0]
      neighbours of 0: [1, 2]
      1 is unvisited -> dfs(1)
        dfs(1)  visit 1                                result = [0, 1]
          neighbours of 1: [0, 3]
          0 is visited -> skip
          3 is unvisited -> dfs(3)
            dfs(3)  visit 3                            result = [0, 1, 3]
              neighbours of 3: [1, 2, 4]
              1 is visited -> skip
              2 is unvisited -> dfs(2)
                dfs(2)  visit 2                        result = [0, 1, 3, 2]
                  neighbours of 2: [0, 3]
                  0 is visited -> skip
                  3 is visited -> skip
                  return
              4 is unvisited -> dfs(4)
                dfs(4)  visit 4                        result = [0, 1, 3, 2, 4]
                  neighbours of 4: [3]
                  3 is visited -> skip
                  return
              return
          return
      2 is visited (it was reached through 3) -> skip
      return
    --------------------------------------------------------------------------
    RETURN [0, 1, 3, 2, 4]

    ==========================================================================
    Summary table
    ==========================================================================

    | call   | reached from | visited so far     | action                        |
    |--------|--------------|--------------------|-------------------------------|
    | dfs(0) | start        | {}                 | visit 0, go to 1              |
    | dfs(1) | 0            | {0}                | visit 1, go to 3              |
    | dfs(3) | 1            | {0, 1}             | visit 3, go to 2, then 4      |
    | dfs(2) | 3            | {0, 1, 3}          | visit 2, nothing new          |
    | dfs(4) | 3            | {0, 1, 3, 2}       | visit 4, nothing new          |

    Back at the top level, 0's second neighbour (2) was already visited, so the
    loop skipped it: the check `!visited[v]` is made when the loop REACHES the
    neighbour, not when the loop starts.

    Compare with BFS on this graph: [0, 1, 2, 3, 4]. DFS dived 0 -> 1 -> 3 and
    only then went back for 2, instead of finishing both neighbours of 0
    first.

    The first main() example, adj = {0: [2, 3, 1], ...}:
      dfs(0) takes 2 first, 2 leads to 4, then control returns to 0 which takes
      3 and finally 1 -> [0, 2, 4, 3, 1].

    Step count backing O(V + E):
      each vertex's call runs once (a vertex is marked as soon as its call
      starts, so it can never be called again), and its neighbour loop scans
      the list once; 2E list entries in total.
*/
