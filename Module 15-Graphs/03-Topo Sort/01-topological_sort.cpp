#include <bits/stdc++.h>
using namespace std;

// Q: Given a Directed Acyclic Graph (DAG) with V vertices (numbered 0 .. V - 1)
//    as an adjacency list adj, where adj[u] lists every v with an edge u -> v,
//    return any topological ordering of its vertices: a linear order in which,
//    for every edge u -> v, u comes before v.
//
// Example:
//   5 ----> 0 <---- 4
//   |               |
//   v               v
//   2 ----> 3 ----> 1
// V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}
//   ->  [5, 4, 2, 3, 1, 0]   (one valid answer; [4, 5, 2, 3, 1, 0] is another)
//
// V = 4, adj = {0: [], 1: [0], 2: [0], 3: [0]}
//   ->  [3, 2, 1, 0]   (1, 2 and 3 only need to come before 0)

/*
    Approach: DFS, pushing a vertex onto a stack once all its descendants are done

    - The naive attempt prints vertices in the order a DFS first reaches them.
      That fails: in the example, starting the DFS loops at vertex 0 prints
      0, 1, 2, 3, 4, 5 - which puts 1 ahead of 3 although 3 -> 1 is an edge,
      and 0 ahead of 5 although 5 -> 0 is one.
    - The fix is to look at when a vertex FINISHES instead of when it starts.
      dfs(u) only returns after dfs has finished every vertex reachable from u.
      So when u finishes, everything that must come AFTER u is already done.
    - Push each vertex onto a stack the moment its DFS finishes. Every vertex
      that must come after u has been pushed before u, so it sits below u in
      the stack. Popping the stack therefore gives u before all of them: a
      valid topological order.
    - This also holds for an edge u -> v where v was finished by an earlier
      DFS (from another start vertex): v is already in the stack, u is pushed
      later, so u is popped first. In a DAG there is no third case - v can not
      be "started but not finished" when u looks at it, because that would mean
      v reaches u, and with u -> v that is a cycle.
    - The graph may be disconnected, so start a DFS from every vertex that is
      not visited yet, exactly as in a connected-components count.
    - Alternative (not applied here): Kahn's algorithm, a BFS that repeatedly
      removes vertices with in-degree 0. It also detects cycles: if not every
      vertex gets removed, the graph is not a DAG.

    Algorithm Steps
    ----------------
    1. Create a visited array of V false values and an empty stack.
    2. For every vertex from 0 to V - 1: if it is not visited, call dfs(vertex).
    3. dfs(vertex): mark vertex visited; for each neighbour in adj[vertex] that
       is not visited, call dfs(neighbour); finally push vertex onto the stack.
    4. Pop the stack into the result until it is empty, and return the result.

    Time Complexity: O(V + E) - each vertex's dfs runs once, and each adjacency
                     list is scanned once (E entries in total)
    Space Complexity: O(V) - the visited array, the stack and the recursion
                      stack (as deep as the longest path, at most V)
*/
void dfs(int ver, vector<int> adj[], vector<bool>& vis, stack<int>& st) {
  vis[ver] = true;

  for (int nbr : adj[ver]) {
    if (!vis[nbr]) dfs(nbr, adj, vis, st);
  }

  // every vertex reachable from here is already on the stack, below this one
  st.push(ver);
}

vector<int> topoSort(int V, vector<int> adj[]) {
  vector<bool> vis(V, false);
  stack<int> st;  // vertices in the order their DFS completed

  for (int ver = 0; ver < V; ++ver) {
    if (!vis[ver]) dfs(ver, adj, vis, st);  // graph may be disconnected
  }

  // the vertex that finished LAST has nothing left that must come before it
  vector<int> order;
  while (!st.empty()) {
    order.push_back(st.top());
    st.pop();
  }

  return order;
}

// checks that every edge u -> v has u before v in the order
bool isValidOrder(int V, vector<int> adj[], const vector<int>& order) {
  if (order.size() != V) return false;
  vector<int> pos(V);
  for (int i = 0; i < V; ++i) pos[order[i]] = i;
  for (int u = 0; u < V; ++u) {
    for (int v : adj[u]) {
      if (pos[u] > pos[v]) return false;
    }
  }
  return true;
}

void printOrder(const vector<int>& order) {
  cout << "order: ";
  for (int ver : order) cout << ver << " ";
  cout << endl;
}

int main() {
  int V = 6;
  vector<int> adj[6] = {{}, {}, {3}, {1}, {0, 1}, {0, 2}};
  cout << "V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}" << endl;
  vector<int> order = topoSort(V, adj);
  printOrder(order);  // 5 4 2 3 1 0
  cout << "valid: " << (isValidOrder(V, adj, order) ? "true" : "false") << endl;

  V = 4;
  vector<int> adj2[4] = {{}, {0}, {0}, {0}};
  cout << "\nV = 4, adj = {0: [], 1: [0], 2: [0], 3: [0]}" << endl;
  order = topoSort(V, adj2);
  printOrder(order);  // 3 2 1 0
  cout << "valid: " << (isValidOrder(V, adj2, order) ? "true" : "false") << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 6, adj = {0: [], 1: [], 2: [3], 3: [1], 4: [0, 1], 5: [0, 2]}
             (answer = [5, 4, 2, 3, 1, 0])
    ==========================================================================

      5 ----> 0 <---- 4
      |               |
      v               v
      2 ----> 3 ----> 1

    Tracked state:
      dfs(v)   - the recursive call on vertex v (indent = recursion depth)
      vis      - vertices whose call has started
      st       - the stack, bottom on the left, top on the right

    --------------------------------------------------------------------------
    vertex = 0   not visited -> dfs(0)
    dfs(0)   mark 0
      no neighbours
      push 0                                  st = [0]
    --------------------------------------------------------------------------
    vertex = 1   not visited -> dfs(1)
    dfs(1)   mark 1
      no neighbours
      push 1                                  st = [0, 1]
    --------------------------------------------------------------------------
    vertex = 2   not visited -> dfs(2)
    dfs(2)   mark 2
      neighbour 3: not visited -> dfs(3)
        dfs(3)   mark 3
          neighbour 1: already visited (finished earlier) -> skip
          push 3                              st = [0, 1, 3]
      push 2                                  st = [0, 1, 3, 2]
    --------------------------------------------------------------------------
    vertex = 3   already visited -> skip
    --------------------------------------------------------------------------
    vertex = 4   not visited -> dfs(4)
    dfs(4)   mark 4
      neighbour 0: already visited -> skip
      neighbour 1: already visited -> skip
      push 4                                  st = [0, 1, 3, 2, 4]
    --------------------------------------------------------------------------
    vertex = 5   not visited -> dfs(5)
    dfs(5)   mark 5
      neighbour 0: already visited -> skip
      neighbour 2: already visited -> skip
      push 5                                  st = [0, 1, 3, 2, 4, 5]
    --------------------------------------------------------------------------
    Pop the stack (top first):   5, 4, 2, 3, 1, 0
    RETURN [5, 4, 2, 3, 1, 0]

    Summary table (every edge, checked against the answer)
    | edge   | position of u | position of v | u before v? |
    |--------|---------------|---------------|-------------|
    | 5 -> 0 |       0       |       5       |     yes     |
    | 5 -> 2 |       0       |       2       |     yes     |
    | 4 -> 0 |       1       |       5       |     yes     |
    | 4 -> 1 |       1       |       4       |     yes     |
    | 2 -> 3 |       2       |       3       |     yes     |
    | 3 -> 1 |       3       |       4       |     yes     |

    The edge 3 -> 1 is the interesting one: 1 was finished by its own DFS long
    before 3 was even visited. That is fine - 1 was pushed first, so it sits
    deeper in the stack and is popped after 3. Whether v is finished inside
    u's DFS or by an earlier one, it is always pushed before u.

    Step count backing O(V + E): six dfs calls (one per vertex), six neighbour
    checks (one per edge), six pops.
*/
