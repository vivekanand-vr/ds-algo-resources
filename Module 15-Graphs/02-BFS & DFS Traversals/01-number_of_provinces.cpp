#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 547) There are n cities. Some of them are connected, directly
//    or indirectly: if city a is connected to city b, and city b is connected
//    to city c, then a is connected to c. A province is a group of directly or
//    indirectly connected cities, with no other city outside the group
//    connected to it. You are given an n x n matrix isConnected where
//    isConnected[i][j] = 1 if cities i and j are directly connected, and 0
//    otherwise. Return the total number of provinces.
//
// Example:
// isConnected = {{1, 1, 0},
//                {1, 1, 0},
//                {0, 0, 1}}   ->  2     provinces {0, 1} and {2}
//
// isConnected = {{1, 0, 0},
//                {0, 1, 0},
//                {0, 0, 1}}   ->  3     every city is on its own
//
// isConnected = {{1, 1, 0, 0},
//                {1, 1, 1, 0},
//                {0, 1, 1, 0},
//                {0, 0, 0, 1}}   ->  2   provinces {0, 1, 2} (0-1 and 1-2) and {3}

/*
    Approach: Count connected components with DFS

    - Treat the cities as vertices and every 1 in the matrix as an undirected
      edge. A province is then exactly a connected component of this graph:
      a set of cities reachable from each other, and from no city outside it.
      The answer is the number of connected components.
    - Convert the matrix into an adjacency list first. For every pair (i, j)
      with i != j and isConnected[i][j] == 1, add j to the list of i and i to
      the list of j. The diagonal (a city connected to itself) is skipped.
    - Then scan the cities in order. A city that is not yet visited belongs to
      a province nobody has explored: count one more province and run a DFS
      from it. That DFS visits every city reachable from it, which is the whole
      province, and marks them all visited, so the same province is never
      counted again when the scan reaches its other cities.
    - So the number of DFS calls started from the main loop - not the number of
      recursive calls - is the number of provinces.
    - The matrix is symmetric, so each connection (i, j) is met twice, from i
      and from j, and each adjacency list therefore holds that neighbour twice.
      The repeats are harmless: the visited array stops the search from using
      them.
    - Alternative (not applied here): run the DFS straight on the matrix, using
      the row of a city as its list of neighbours, which needs no adjacency
      list. Or a Union-Find structure, which merges cities and counts the
      remaining groups.

    Algorithm Steps
    ----------------
    1. n = number of cities. Create adj with n empty lists and a visited array
       of n zeros.
    2. For every i, j with isConnected[i][j] == 1 and i != j: append j to
       adj[i] and i to adj[j].
    3. provinces = 0. For every city from 0 to n - 1:
         a. If it is not visited: provinces = provinces + 1 and call
            dfs(city).
    4. dfs(city): mark city visited; for each neighbour in adj[city], if it is
       not visited, call dfs(neighbour).
    5. Return provinces.

    Time Complexity: O(n^2) - building the lists scans the whole matrix, and
                     the DFS work is proportional to the number of list
                     entries, at most n^2
    Space Complexity: O(n^2) in the worst case - the adjacency lists of a fully
                      connected graph; plus O(n) for the visited array and the
                      recursion
*/
void dfs(int city, const vector<vector<int>>& adj, vector<int>& visited) {
  visited[city] = 1;  // mark visited
  for (int neighbour : adj[city]) {
    if (!visited[neighbour]) dfs(neighbour, adj, visited);
  }
}

int findCircleNum(vector<vector<int>>& isConnected) {
  int n = isConnected.size();
  vector<vector<int>> adj(n);
  vector<int> visited(n, 0);
  int provinces = 0;

  // convert the adjacency matrix into an adjacency list: adj[x] holds every neighbour of x
  for (int i = 0; i < n; ++i) {
    for (int j = 0; j < n; ++j) {
      // a 1 at [i][j] means cities i and j are directly connected (i == j is a city with itself: ignored)
      if (isConnected[i][j] == 1 && i != j) {
        adj[i].push_back(j);  // j is a neighbour of i
        adj[j].push_back(i);  // undirected: i is also a neighbour of j
      }
    }
  }

  for (int city = 0; city < n; ++city) {
    if (!visited[city]) {
      provinces++;  // an unexplored province starts here
      dfs(city, adj, visited);
    }
  }

  return provinces;
}

int main() {
  vector<vector<int>> isConnected = {{1, 1, 0}, {1, 1, 0}, {0, 0, 1}};
  cout << "isConnected = {{1,1,0},{1,1,0},{0,0,1}}" << endl;
  cout << "provinces: " << findCircleNum(isConnected) << endl;  // 2

  isConnected = {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}};
  cout << "\nisConnected = {{1,0,0},{0,1,0},{0,0,1}}" << endl;
  cout << "provinces: " << findCircleNum(isConnected) << endl;  // 3

  isConnected = {{1, 1, 0, 0}, {1, 1, 1, 0}, {0, 1, 1, 0}, {0, 0, 0, 1}};
  cout << "\nisConnected = {{1,1,0,0},{1,1,1,0},{0,1,1,0},{0,0,0,1}}" << endl;
  cout << "provinces: " << findCircleNum(isConnected) << endl;  // 2

  return 0;
}

/*
    ==========================================================================
    DRY RUN: isConnected = {{1,1,0},{1,1,0},{0,0,1}}   (n = 3, answer = 2)
    ==========================================================================

      cities:   0 --- 1        2

    Tracked state:
      adj       - the neighbour lists built from the matrix
      visited   - cities already reached by a DFS
      provinces - the count so far

    BUILD THE ADJACENCY LIST   (the diagonal is skipped)
    --------------------------------------------------------------------------
      i = 0: j = 1 -> matrix[0][1] = 1   adj[0] = [1],     adj[1] = [0]
             j = 2 -> 0, nothing
      i = 1: j = 0 -> matrix[1][0] = 1   adj[1] = [0, 0],  adj[0] = [1, 1]
             j = 2 -> 0, nothing
      i = 2: j = 0, j = 1 -> 0, nothing
      adj = {0: [1, 1], 1: [0, 0], 2: []}
      (the connection 0-1 is met twice, once from each side, so each list
       holds the neighbour twice; the repeats are skipped by visited)

    COUNT THE PROVINCES
    --------------------------------------------------------------------------
      city = 0   not visited -> provinces = 1, dfs(0)
        dfs(0)   mark 0
          neighbour 1 not visited -> dfs(1)
            dfs(1)   mark 1
              neighbour 0 visited, neighbour 0 visited -> return
          neighbour 1 visited -> skip (the repeated entry)
        visited = {0, 1}
      city = 1   visited -> skip
      city = 2   not visited -> provinces = 2, dfs(2)
        dfs(2)   mark 2; no neighbours
        visited = {0, 1, 2}
    --------------------------------------------------------------------------
    RETURN provinces = 2

    ==========================================================================
    Summary table
    ==========================================================================

    | city | visited before? | action                      | provinces | visited after |
    |------|-----------------|-----------------------------|-----------|---------------|
    |  0   |       no        | start DFS: reaches 0 and 1  |     1     | {0, 1}        |
    |  1   |      yes        | skip                        |     1     | {0, 1}        |
    |  2   |       no        | start DFS: reaches 2        |     2     | {0, 1, 2}     |

    Each DFS started from the main loop swallows a whole province at once, so
    the main loop only starts a new DFS when it meets a city from a province
    it has not seen: 2 starts, 2 provinces.

    The third main() case, {{1,1,0,0},{1,1,1,0},{0,1,1,0},{0,0,0,1}}:
      the DFS from city 0 goes 0 -> 1 -> 2 (2 is reached through 1, although
      0 and 2 are not directly connected), so the three cities form ONE
      province; city 3 starts a second one -> 2.

    Step count backing O(n^2):
      the matrix scan reads n * n entries; the DFS marks each city once and
      scans each list once, and the lists hold at most n * (n - 1) entries
      in total.
*/
