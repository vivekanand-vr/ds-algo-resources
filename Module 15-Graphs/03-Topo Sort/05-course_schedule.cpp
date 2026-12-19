#include <bits/stdc++.h>
using namespace std;

// Q: There are n courses labelled 0 .. n - 1. prerequisites[i] = [a, b] means
//    course b must be taken before course a. Return true if it is possible to
//    finish all the courses, and false otherwise.
//
// Example:
// n = 2, prerequisites = [[1, 0]]  ->  true    (take 0, then 1)
//
// n = 2, prerequisites = [[1, 0], [0, 1]]  ->  false
//   (1 needs 0 and 0 needs 1: neither can be taken first)
//
// n = 4, prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]  ->  true
//   (take 0, then 1 and 2, then 3)

/*
    Approach: Build the course graph, then detect a cycle with a three-state DFS

    - Model the courses as a directed graph: for every pair [a, b], add the
      edge b -> a ("b comes before a"). Taking all the courses means putting
      them in an order where every edge points forward - a topological order.
    - A topological order exists exactly when the graph has no cycle. On a
      cycle, every course waits for the one before it, so none can be taken
      first. So the answer is simply: "is this graph acyclic?"
    - Detect a cycle with the three-state DFS (see
      03-cycle_detection_directed_dfs.cpp):
        0 - not visited yet
        1 - on the current recursion path
        2 - done: fully explored, no cycle reachable through it
      An edge to a state-1 vertex goes back into the current path - a cycle.
      An edge to a state-2 vertex only meets a branch explored earlier - fine.
    - The courses may form several unrelated groups, so start a DFS from every
      course still in state 0.
    - The edge direction does not affect the answer (a cycle is a cycle either
      way), but b -> a is the natural one: it is also the order in which the
      courses would be taken, which Course Schedule II asks for.
    - Alternative: Kahn's algorithm (see 04-cycle_detection_directed_bfs.cpp) -
      all courses can be finished exactly when every course reaches
      in-degree 0.

    Algorithm Steps
    ----------------
    1. Build adj with n empty lists; for each [a, b] in prerequisites, append a
       to adj[b].
    2. Create vis with n zeros.
    3. For every course from 0 to n - 1: if vis is 0 and dfs(course) finds a
       cycle, return false.
    4. dfs(ver): set vis[ver] = 1. For each nbr in adj[ver]: if vis[nbr] is 1,
       return true; if vis[nbr] is 0 and dfs(nbr) returns true, return true.
       Set vis[ver] = 2 and return false.
    5. Return true.

    Time Complexity: O(n + P) - building adj takes O(P) for P prerequisites,
                     and the DFS visits each course once and each edge once
    Space Complexity: O(n + P) - the adjacency list, plus O(n) for vis and the
                      recursion stack
*/
bool dfs(int ver, vector<vector<int>>& adj, vector<int>& vis) {
  vis[ver] = 1;  // on the current path

  for (int nbr : adj[ver]) {
    if (vis[nbr] == 1) return true;  // edge back into the current path: a cycle
    if (vis[nbr] == 0 && dfs(nbr, adj, vis)) return true;
    // vis[nbr] == 2: explored earlier with no cycle, safe to skip
  }

  vis[ver] = 2;  // leaving the path: done
  return false;
}

bool canFinish(int n, vector<vector<int>>& prereq) {
  vector<vector<int>> adj(n);
  for (auto& p : prereq) {
    adj[p[1]].push_back(p[0]);  // [a, b]: b must come before a, so edge b -> a
  }

  // the courses can all be taken exactly when this graph has no cycle
  vector<int> vis(n, 0);  // 0 = unvisited, 1 = on current path, 2 = done
  for (int ver = 0; ver < n; ++ver) {
    if (vis[ver] == 0 && dfs(ver, adj, vis)) return false;
  }

  return true;
}

int main() {
  vector<vector<int>> prereq = {{1, 0}};
  cout << "n = 2, prerequisites = [[1,0]]" << endl;
  cout << "can finish: " << (canFinish(2, prereq) ? "true" : "false") << endl;  // true

  prereq = {{1, 0}, {0, 1}};
  cout << "\nn = 2, prerequisites = [[1,0],[0,1]]" << endl;
  cout << "can finish: " << (canFinish(2, prereq) ? "true" : "false") << endl;  // false

  prereq = {{1, 0}, {2, 0}, {3, 1}, {3, 2}};
  cout << "\nn = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]" << endl;
  cout << "can finish: " << (canFinish(4, prereq) ? "true" : "false") << endl;  // true

  return 0;
}

/*
    ==========================================================================
    DRY RUN 1: n = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]   (answer = true)
    ==========================================================================

    Step 1: build the graph (each [a, b] becomes b -> a)
      [1, 0] -> 0 -> 1          adj[0] = [1, 2]
      [2, 0] -> 0 -> 2          adj[1] = [3]
      [3, 1] -> 1 -> 3          adj[2] = [3]
      [3, 2] -> 2 -> 3          adj[3] = []

             +---> 1 ---+
             |          v
             0          3
             |          ^
             +---> 2 ---+

    Tracked state:
      dfs(v) - the recursive call on course v (indent = recursion depth)
      vis    - per course: 0 unvisited, 1 on current path, 2 done

                             course:   0  1  2  3
    Initial state:           vis:      0  0  0  0

    --------------------------------------------------------------------------
    ver = 0   vis 0 -> dfs(0)
    dfs(0)   vis[0] = 1                vis:      1  0  0  0
      nbr 1: state 0 -> dfs(1)
        dfs(1)   vis[1] = 1            vis:      1  1  0  0
          nbr 3: state 0 -> dfs(3)
            dfs(3)   vis[3] = 1        vis:      1  1  0  1
              no neighbours
              vis[3] = 2, return false vis:      1  1  0  2
          vis[1] = 2, return false     vis:      1  2  0  2
      nbr 2: state 0 -> dfs(2)
        dfs(2)   vis[2] = 1            vis:      1  2  1  2
          nbr 3: state 2 -> done earlier, skip   (NOT a cycle)
          vis[2] = 2, return false     vis:      1  2  2  2
      vis[0] = 2, return false         vis:      2  2  2  2
    --------------------------------------------------------------------------
    ver = 1, 2, 3   state 2 -> skip
    --------------------------------------------------------------------------
    no cycle found -> RETURN true

    ==========================================================================
    DRY RUN 2: n = 2, prerequisites = [[1,0],[0,1]]   (answer = false)
    ==========================================================================

      [1, 0] -> 0 -> 1          adj[0] = [1]
      [0, 1] -> 1 -> 0          adj[1] = [0]

             0 <---> 1

                             course:   0  1
    Initial state:           vis:      0  0

    --------------------------------------------------------------------------
    ver = 0   vis 0 -> dfs(0)
    dfs(0)   vis[0] = 1                vis:      1  0
      nbr 1: state 0 -> dfs(1)
        dfs(1)   vis[1] = 1            vis:      1  1
          nbr 0: state 1 -> on the current path -> CYCLE
          -> return true
      -> true
    --------------------------------------------------------------------------
    cycle found -> RETURN false

    Summary table (every neighbour check)
    | run | call   | nbr | state of nbr | outcome          |
    |-----|--------|-----|--------------|------------------|
    |  1  | dfs(0) |  1  |      0       | recurse          |
    |  1  | dfs(1) |  3  |      0       | recurse          |
    |  1  | dfs(0) |  2  |      0       | recurse          |
    |  1  | dfs(2) |  3  |      2       | skip             |
    |  2  | dfs(0) |  1  |      0       | recurse          |
    |  2  | dfs(1) |  0  |      1       | cycle -> false   |

    Course 3 needs both 1 and 2, so it is reached twice in run 1 - the diamond
    shape that a plain visited array would wrongly call a cycle. When dfs(2)
    reaches it, 3 is in state 2 (finished on the earlier branch through 1),
    not state 1, so it is skipped. In run 2, 0 is still in state 1 when 1
    points back to it: the two courses wait on each other.

    Step count backing O(n + P): run 1 makes 4 dfs calls (one per course) and
    4 neighbour checks (one per prerequisite).
*/
