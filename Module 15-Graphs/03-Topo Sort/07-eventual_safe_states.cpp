#include <bits/stdc++.h>
using namespace std;

// Q: A directed graph of n nodes (labelled 0 .. n - 1) is given as graph,
//    where graph[i] lists every node j with an edge i -> j. A node is a
//    terminal node if it has no outgoing edges. A node is safe if every
//    possible path starting from it leads to a terminal node (or to another
//    safe node). Return all the safe nodes in ascending order.
//
// Example:
//   +--------------------+
//   v                    |
//   0 ----> 1 ----> 3 ---+
//   |       |
//   |       v
//   +-----> 2 ----> 5 <---- 4        6
//
// graph = [[1, 2], [2, 3], [5], [0], [5], [], []]  ->  [2, 4, 5, 6]
//   (0 -> 1 -> 3 -> 0 is a cycle, so 0, 1 and 3 each have a path that never
//    ends; 5 and 6 are terminal, and 2 and 4 only lead to 5)
//
// graph = [[1, 2, 3, 4], [1, 2], [3, 4], [0, 4], []]  ->  [4]
//   (1 has a self-loop, and 0 -> 3 -> 0 is a cycle; only 4 is terminal)

/*
    Approach: Kahn's algorithm on the REVERSED graph, using out-degrees

    - A node is unsafe exactly when some path from it can go on forever, i.e.
      it can reach a cycle. Safe nodes are the ones from which every path
      runs out at a terminal node.
    - Terminal nodes (out-degree 0) are safe by definition. A node becomes
      safe once ALL of its outgoing edges lead to safe nodes. That is Kahn's
      algorithm run backwards: instead of "every incoming edge is done", the
      rule is "every outgoing edge is done".
    - So track outdeg[v] = outgoing edges that do not (yet) lead to a known
      safe node. Start a queue with the terminal nodes. When a node becomes
      safe, every node with an edge INTO it has one less unresolved edge -
      and to find those predecessors quickly, build the reversed graph radj
      (edge i -> j stored as j -> i). A predecessor whose outdeg drops to 0
      has all its edges leading to safe nodes, so it is safe too.
    - Nodes on a cycle, or with any path into one, keep at least one edge that
      is never resolved, so their outdeg never reaches 0 and they are never
      marked.
    - The answer must be in ascending order. Rather than collecting the safe
      nodes and sorting them (O(n log n)), mark them in a bool array and read
      it from 0 to n - 1, which is already in order.
    - Alternative: the three-state DFS from 03-cycle_detection_directed_dfs.cpp.
      A node whose dfs finishes in state 2 (no cycle reachable) is exactly a
      safe node; nodes left in state 1 are on, or lead into, a cycle.

    Algorithm Steps
    ----------------
    1. For each node i: outdeg[i] = graph[i].size(); for each j in graph[i],
       append i to radj[j].
    2. Push every node with outdeg 0 (the terminal nodes) into a queue.
    3. While the queue is not empty: pop ver and mark it safe; for each pred in
       radj[ver], decrease outdeg[pred], and push pred if it is now 0.
    4. Collect every node marked safe, from 0 to n - 1, and return them.

    Time Complexity: O(n + E) - building radj scans every edge once, every node
                     is pushed and popped at most once, and every reversed edge
                     is relaxed at most once; the final scan is O(n)
    Space Complexity: O(n + E) - the reversed graph, plus O(n) for outdeg, the
                      queue and the safe array
*/
vector<int> eventualSafeNodes(vector<vector<int>>& graph) {
  int n = graph.size();
  vector<int> outdeg(n, 0);    // outgoing edges not yet known to lead to safety
  vector<vector<int>> radj(n);  // reversed graph: radj[j] lists every i with i -> j

  for (int i = 0; i < n; ++i) {
    outdeg[i] = graph[i].size();
    for (int j : graph[i]) radj[j].push_back(i);
  }

  queue<int> q;
  for (int ver = 0; ver < n; ++ver) {
    if (outdeg[ver] == 0) q.push(ver);  // terminal node: safe by definition
  }

  vector<bool> safe(n, false);
  while (!q.empty()) {
    int ver = q.front();
    q.pop();
    safe[ver] = true;

    for (int pred : radj[ver]) {
      // the edge pred -> ver now leads to safety; at 0, every edge of pred does
      if (--outdeg[pred] == 0) q.push(pred);
    }
  }

  // reading the marks from 0 upwards gives ascending order without a sort
  vector<int> res;
  for (int ver = 0; ver < n; ++ver) {
    if (safe[ver]) res.push_back(ver);
  }
  return res;
}

void printNodes(const vector<int>& nodes) {
  cout << "safe: ";
  for (int ver : nodes) cout << ver << " ";
  cout << endl;
}

int main() {
  vector<vector<int>> graph = {{1, 2}, {2, 3}, {5}, {0}, {5}, {}, {}};
  cout << "graph = [[1,2],[2,3],[5],[0],[5],[],[]]" << endl;
  printNodes(eventualSafeNodes(graph));  // 2 4 5 6

  graph = {{1, 2, 3, 4}, {1, 2}, {3, 4}, {0, 4}, {}};
  cout << "\ngraph = [[1,2,3,4],[1,2],[3,4],[0,4],[]]" << endl;
  printNodes(eventualSafeNodes(graph));  // 4

  return 0;
}

/*
    ==========================================================================
    DRY RUN: graph = [[1,2],[2,3],[5],[0],[5],[],[]]   (answer = [2, 4, 5, 6])
    ==========================================================================

      Edges: 0 -> 1, 0 -> 2, 1 -> 2, 1 -> 3, 2 -> 5, 3 -> 0, 4 -> 5

    Step 1: out-degrees and the reversed graph
      node   graph[i]   outdeg      reversed edges added
       0     [1, 2]       2         radj[1] += 0, radj[2] += 0
       1     [2, 3]       2         radj[2] += 1, radj[3] += 1
       2     [5]          1         radj[5] += 2
       3     [0]          1         radj[0] += 3
       4     [5]          1         radj[5] += 4
       5     []           0         -
       6     []           0         -

      radj = {0: [3], 1: [0], 2: [0, 1], 3: [1], 4: [], 5: [2, 4], 6: []}

    Tracked state:
      outdeg - outgoing edges not yet known to lead to safety, per node
      q      - nodes just proven safe, front on the left
      safe   - nodes marked safe so far

    Step 2: push the terminal nodes
      q = [5, 6]

                       node:     0  1  2  3  4  5  6
    Initial state:     outdeg:   2  2  1  1  1  0  0

    --------------------------------------------------------------------------
    pop 5      safe = {5}
      pred 2: outdeg 1 -> 0   -> push 2
      pred 4: outdeg 1 -> 0   -> push 4
      q = [6, 2, 4]              outdeg:   2  2  0  1  0  0  0
    --------------------------------------------------------------------------
    pop 6      safe = {5, 6}
      no predecessors
      q = [2, 4]
    --------------------------------------------------------------------------
    pop 2      safe = {5, 6, 2}
      pred 0: outdeg 2 -> 1     not 0, do not push
      pred 1: outdeg 2 -> 1     not 0, do not push
      q = [4]                    outdeg:   1  1  0  1  0  0  0
    --------------------------------------------------------------------------
    pop 4      safe = {5, 6, 2, 4}
      no predecessors
      q = []
    --------------------------------------------------------------------------
    Step 4: read safe[] from 0 to 6   ->   2, 4, 5, 6
    RETURN [2, 4, 5, 6]

    Summary table
    | node | edges        | unresolved edge left | safe? |
    |------|--------------|----------------------|-------|
    |  0   | -> 1, -> 2   | -> 1                 |  no   |
    |  1   | -> 2, -> 3   | -> 3                 |  no   |
    |  2   | -> 5         | -                    |  yes  |
    |  3   | -> 0         | -> 0                 |  no   |
    |  4   | -> 5         | -                    |  yes  |
    |  5   | (terminal)   | -                    |  yes  |
    |  6   | (terminal)   | -                    |  yes  |

    0 and 1 each have one edge into safe node 2, which lowered their counts
    to 1 - but their other edge (0 -> 1 and 1 -> 3) leads into the cycle
    0 -> 1 -> 3 -> 0, and that edge is never resolved. One path that never
    ends is enough to make a node unsafe, which is why the rule waits for
    outdeg to reach 0 rather than for any single safe neighbour.

    Step count backing O(n + E): four pops (one per safe node), two out-degree
    decrements, and one final scan of 7 nodes.
*/
