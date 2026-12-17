#include <bits/stdc++.h>
using namespace std;

// Q: Given an undirected graph with V vertices (numbered 0 .. V - 1) and a
//    list of edges, where each edge is a pair {u, v}, find all its connected
//    components. A connected component is a maximal set of vertices in which
//    every vertex can be reached from every other one. Return the components,
//    each as a list of its vertices.
//
// Example:
// V = 5, edges = {{0, 1}, {2, 1}, {3, 4}}
//      0 --- 1 --- 2        3 --- 4
//   ->  [[0, 1, 2], [3, 4]]
//
// V = 7, edges = {{0, 6}, {1, 2}, {1, 4}, {3, 5}}
//   ->  [[0, 6], [1, 2, 4], [3, 5]]
//
// V = 3, edges = {}  ->  [[0], [1], [2]]   (three isolated vertices)

/*
    Approach: DFS from every vertex that has not been visited yet

    - The input is an edge list, but a DFS needs to ask "who are the neighbours
      of this vertex?" quickly. So convert it to an adjacency list first: for
      every edge {u, v}, add v to the list of u and u to the list of v (the
      graph is undirected, so every edge works in both directions).
    - Then scan the vertices in order. A vertex that is not visited yet belongs
      to a component that has not been explored: start a DFS from it. The DFS
      reaches every vertex of that component, marking each one visited and
      appending it to a fresh list. When the DFS returns, that list is one
      complete component.
    - Vertices met later in the scan that were already visited by an earlier
      DFS are skipped, so every vertex ends up in exactly one component. An
      isolated vertex has an empty list, so its DFS reaches only itself and
      gives a component of size 1.
    - The vertices of a component appear in DFS visiting order, and the
      components appear in the order of their smallest vertex.
    - Same idea as counting the provinces: there the DFS calls were only
      counted, here each one also collects the vertices it visits.
    - Alternative (not applied here): the same loop with BFS (a queue) instead
      of DFS, or a Union-Find structure that groups the vertices.

    Algorithm Steps
    ----------------
    1. Create adj with V empty lists, a visited array of V false values, and an
       empty result.
    2. For every edge {u, v}: append v to adj[u] and u to adj[v].
    3. For every vertex from 0 to V - 1:
         a. If it is not visited: create an empty list `component`, call
            dfs(vertex, component), and append `component` to the result.
    4. dfs(vertex, component): mark vertex visited, append it to component, and
       for each neighbour in adj[vertex] that is not visited, call
       dfs(neighbour, component).
    5. Return the result.

    Time Complexity: O(V + E) - every vertex is visited once, and every
                     adjacency list is scanned once (2E entries in total)
    Space Complexity: O(V + E) - the adjacency lists, plus O(V) for the visited
                      array, the output and the recursion
*/
void dfs(int vertex, const vector<vector<int>>& adj, vector<bool>& visited, vector<int>& component) {
  visited[vertex] = true;
  component.push_back(vertex);

  for (int neighbour : adj[vertex]) {
    if (!visited[neighbour]) {
      dfs(neighbour, adj, visited, component);
    }
  }
}

vector<vector<int>> getComponents(int V, vector<vector<int>>& edges) {
  vector<vector<int>> components;
  vector<bool> visited(V, false);

  // convert the edge list into an adjacency list: adj[x] holds every neighbour of x
  vector<vector<int>> adj(V);
  for (auto& edge : edges) {
    int u = edge[0];  // one endpoint of the edge
    int v = edge[1];  // the other endpoint

    adj[u].push_back(v);  // v is a neighbour of u
    adj[v].push_back(u);  // undirected: u is also a neighbour of v
  }

  for (int vertex = 0; vertex < V; ++vertex) {
    if (!visited[vertex]) {
      vector<int> component;  // everything this DFS reaches is one component
      dfs(vertex, adj, visited, component);
      components.push_back(component);
    }
  }

  return components;
}

void printComponents(const vector<vector<int>>& components) {
  cout << "[";
  for (int i = 0; i < (int)components.size(); ++i) {
    cout << "[";
    for (int j = 0; j < (int)components[i].size(); ++j) {
      cout << components[i][j] << (j + 1 < (int)components[i].size() ? ", " : "");
    }
    cout << "]" << (i + 1 < (int)components.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  vector<vector<int>> edges = {{0, 1}, {2, 1}, {3, 4}};
  cout << "V = 5, edges = {{0,1},{2,1},{3,4}}" << endl;
  cout << "components: ";
  printComponents(getComponents(5, edges));  // [[0, 1, 2], [3, 4]]

  edges = {{0, 6}, {1, 2}, {1, 4}, {3, 5}};
  cout << "\nV = 7, edges = {{0,6},{1,2},{1,4},{3,5}}" << endl;
  cout << "components: ";
  printComponents(getComponents(7, edges));  // [[0, 6], [1, 2, 4], [3, 5]]

  edges = {};
  cout << "\nV = 3, edges = {}" << endl;
  cout << "components: ";
  printComponents(getComponents(3, edges));  // [[0], [1], [2]]

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 5, edges = {{0,1}, {2,1}, {3,4}}   (answer = [[0, 1, 2], [3, 4]])
    ==========================================================================

      0 --- 1 --- 2        3 --- 4

    Tracked state:
      adj        - the adjacency list built from the edges
      visited    - vertices already reached by a DFS
      components - the finished components

    BUILD THE ADJACENCY LIST   (each edge is stored at both ends)
    --------------------------------------------------------------------------
      edge {0, 1}   adj[0] = [1]      adj[1] = [0]
      edge {2, 1}   adj[2] = [1]      adj[1] = [0, 2]
      edge {3, 4}   adj[3] = [4]      adj[4] = [3]
      adj = {0: [1], 1: [0, 2], 2: [1], 3: [4], 4: [3]}

    FIND THE COMPONENTS
    --------------------------------------------------------------------------
      vertex = 0   not visited -> start a component
        dfs(0)   mark 0                    component = [0]
          neighbour 1 not visited -> dfs(1)
            dfs(1)   mark 1                component = [0, 1]
              neighbour 0 visited -> skip
              neighbour 2 not visited -> dfs(2)
                dfs(2)   mark 2            component = [0, 1, 2]
                  neighbour 1 visited -> skip
        components = [[0, 1, 2]]
      vertex = 1   visited -> skip
      vertex = 2   visited -> skip
      vertex = 3   not visited -> start a component
        dfs(3)   mark 3                    component = [3]
          neighbour 4 not visited -> dfs(4)
            dfs(4)   mark 4                component = [3, 4]
              neighbour 3 visited -> skip
        components = [[0, 1, 2], [3, 4]]
      vertex = 4   visited -> skip
    --------------------------------------------------------------------------
    RETURN [[0, 1, 2], [3, 4]]

    ==========================================================================
    Summary table
    ==========================================================================

    | vertex | visited before? | action                       | components after       |
    |--------|-----------------|------------------------------|------------------------|
    |   0    |       no        | DFS collects 0, 1, 2         | [[0, 1, 2]]            |
    |   1    |      yes        | skip                         | [[0, 1, 2]]            |
    |   2    |      yes        | skip                         | [[0, 1, 2]]            |
    |   3    |       no        | DFS collects 3, 4            | [[0, 1, 2], [3, 4]]    |
    |   4    |      yes        | skip                         | [[0, 1, 2], [3, 4]]    |

    Vertex 2 is in the first component although no edge joins it to 0: it was
    reached through 1 (0 - 1 - 2), which is what "connected" means.

    The third main() case, V = 3 with no edges: every adjacency list is empty,
    so each DFS marks just its own vertex -> [[0], [1], [2]].

    Step count backing O(V + E):
      each vertex starts or joins exactly one DFS and is marked visited once;
      the neighbour loop scans each list once, 2E entries in total.
*/
