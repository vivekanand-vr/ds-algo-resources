#include <bits/stdc++.h>
using namespace std;

// Q: Given a directed graph with V vertices (numbered 0 .. V - 1) as an
//    adjacency list adj, where adj[u] lists every v with an edge u -> v,
//    check whether the graph contains a cycle, using DFS. The graph may be
//    disconnected and may contain self-loops.
//
// Example:
//   0 ---> 1 ---> 2
//          ^      |
//          |      v
//          +----- 3 ---> 4
// adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}  ->  true   (1 -> 2 -> 3 -> 1)
//
// adj = {0: [1], 1: [2], 2: [], 3: [2]}  ->  false
//   (0 -> 1 -> 2 <- 3: two paths meet at 2, but none loops back)
//
// adj = {0: [0]}  ->  true   (a self-loop is a cycle of length 1)

/*
    Approach: DFS with three states - a cycle is an edge back into the current path

    - The undirected check (a visited neighbour that is not the parent) fails
      on directed graphs. In 0 -> 1 -> 2 <- 3, the DFS from 0 visits 2, and
      later the DFS from 3 finds 2 already visited - but there is no cycle.
      Two paths meeting at a vertex is not the same as a path looping back.
    - What makes a cycle is an edge to a vertex that is still on the CURRENT
      recursion path: the DFS went ver -> ... -> x and now finds an edge
      x -> ver, which closes the loop.
    - So "visited" alone is not enough; each vertex needs one of three states:
        0 - not visited yet
        1 - on the current path: its dfs call has started but not returned
        2 - done: its dfs returned, everything reachable from it is explored
    - For each neighbour of ver:
        state 1 -> it is an ancestor on the current path: a back edge -> cycle;
        state 0 -> recurse into it, and pass a found cycle upwards;
        state 2 -> skip it. It was fully explored without finding a cycle, and
                   it can not lead back to ver (otherwise that earlier DFS would
                   have reached ver and found it on its own path).
    - When dfs(ver) returns without a cycle, set its state to 2: it leaves the
      current path. This is the step that tells "meeting an old branch"
      (state 2, harmless) apart from "looping back" (state 1, a cycle).
    - A self-loop ver -> ver is caught immediately: ver is in state 1 when its
      own neighbour list is scanned.
    - The graph may be disconnected, so start a DFS from every vertex that is
      still in state 0.
    - Alternative: Kahn's algorithm (see 04-cycle_detection_directed_bfs.cpp),
      which counts how many vertices reach in-degree 0 and reports a cycle if
      fewer than V do.

    Algorithm Steps
    ----------------
    1. Create vis with V zeros.
    2. For every vertex from 0 to V - 1: if vis is 0 and dfs(vertex) returns
       true, return true.
    3. dfs(ver): set vis[ver] = 1. For each nbr in adj[ver]:
         a. if vis[nbr] == 1, return true;
         b. if vis[nbr] == 0 and dfs(nbr) returns true, return true.
       Set vis[ver] = 2 and return false.
    4. Return false.

    Time Complexity: O(V + E) - each vertex's dfs runs at most once, and each
                     adjacency list is scanned at most once
    Space Complexity: O(V) - the vis array and the recursion stack (as deep as
                      the longest path, at most V)
*/
bool dfs(int ver, vector<vector<int>>& adj, vector<int>& vis) {
  vis[ver] = 1;  // on the current path

  for (int nbr : adj[ver]) {
    if (vis[nbr] == 1) return true;  // edge back into the current path: a cycle
    if (vis[nbr] == 0 && dfs(nbr, adj, vis)) return true;
    // vis[nbr] == 2: fully explored earlier with no cycle, safe to skip
  }

  vis[ver] = 2;  // leaving the path: done, no cycle through it
  return false;
}

bool isCyclic(vector<vector<int>>& adj) {
  int V = adj.size();
  vector<int> vis(V, 0);  // 0 = unvisited, 1 = on current path, 2 = done

  for (int ver = 0; ver < V; ++ver) {
    if (vis[ver] == 0 && dfs(ver, adj, vis)) return true;  // graph may be disconnected
  }

  return false;
}

int main() {
  vector<vector<int>> adj = {{1}, {2}, {3}, {1, 4}, {}};
  cout << "adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // true

  adj = {{1}, {2}, {}, {2}};
  cout << "\nadj = {0: [1], 1: [2], 2: [], 3: [2]}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // false

  adj = {{0}};
  cout << "\nadj = {0: [0]}" << endl;
  cout << "has a cycle: " << (isCyclic(adj) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN 1: adj = {0: [1], 1: [2], 2: [3], 3: [1, 4], 4: []}   (answer = true)
    ==========================================================================

      0 ---> 1 ---> 2
             ^      |
             |      v
             +----- 3 ---> 4

    Tracked state:
      dfs(v) - the recursive call on vertex v (indent = recursion depth)
      vis    - per vertex: 0 unvisited, 1 on current path, 2 done

                             vertex:   0  1  2  3  4
    Initial state:           vis:      0  0  0  0  0

    --------------------------------------------------------------------------
    ver = 0   vis 0 -> dfs(0)
    dfs(0)   vis[0] = 1                vis:      1  0  0  0  0
      nbr 1: state 0 -> dfs(1)
        dfs(1)   vis[1] = 1            vis:      1  1  0  0  0
          nbr 2: state 0 -> dfs(2)
            dfs(2)   vis[2] = 1        vis:      1  1  1  0  0
              nbr 3: state 0 -> dfs(3)
                dfs(3)   vis[3] = 1    vis:      1  1  1  1  0
                  nbr 1: state 1 -> on the current path -> CYCLE
                  -> return true
              -> true
          -> true
      -> true
    --------------------------------------------------------------------------
    RETURN true

    When dfs(3) looks at 1, the current path is 0 -> 1 -> 2 -> 3, all in
    state 1. The edge 3 -> 1 points back into it, closing 1 -> 2 -> 3 -> 1.
    Vertex 4 is never visited - the answer is known before 3 gets to it.

    ==========================================================================
    DRY RUN 2: adj = {0: [1], 1: [2], 2: [], 3: [2]}   (answer = false)
    ==========================================================================

      0 ---> 1 ---> 2 <--- 3

                             vertex:   0  1  2  3
    Initial state:           vis:      0  0  0  0

    --------------------------------------------------------------------------
    ver = 0   vis 0 -> dfs(0)
    dfs(0)   vis[0] = 1                vis:      1  0  0  0
      nbr 1: state 0 -> dfs(1)
        dfs(1)   vis[1] = 1            vis:      1  1  0  0
          nbr 2: state 0 -> dfs(2)
            dfs(2)   vis[2] = 1        vis:      1  1  1  0
              no neighbours
              vis[2] = 2, return false vis:      1  1  2  0
          vis[1] = 2, return false     vis:      1  2  2  0
      vis[0] = 2, return false         vis:      2  2  2  0
    --------------------------------------------------------------------------
    ver = 1, 2   state 2 -> skip
    --------------------------------------------------------------------------
    ver = 3   vis 0 -> dfs(3)
    dfs(3)   vis[3] = 1                vis:      2  2  2  1
      nbr 2: state 2 -> done earlier, skip   (NOT a cycle)
      vis[3] = 2, return false         vis:      2  2  2  2
    --------------------------------------------------------------------------
    RETURN false

    Summary table (every neighbour check)
    | run | call   | nbr | state of nbr | outcome          |
    |-----|--------|-----|--------------|------------------|
    |  1  | dfs(0) |  1  |      0       | recurse          |
    |  1  | dfs(1) |  2  |      0       | recurse          |
    |  1  | dfs(2) |  3  |      0       | recurse          |
    |  1  | dfs(3) |  1  |      1       | cycle -> true    |
    |  2  | dfs(0) |  1  |      0       | recurse          |
    |  2  | dfs(1) |  2  |      0       | recurse          |
    |  2  | dfs(3) |  2  |      2       | skip             |

    The last row is the whole point of the third state. With a plain
    true/false visited array, dfs(3) would see 2 as "visited" and wrongly
    report a cycle. State 2 says 2 was finished on an earlier, separate path,
    so reaching it again closes no loop.

    Step count backing O(V + E): dry run 2 makes 4 dfs calls (one per vertex)
    and 3 neighbour checks (one per edge).
*/
