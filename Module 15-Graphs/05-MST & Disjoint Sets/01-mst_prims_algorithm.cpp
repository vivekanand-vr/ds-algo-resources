#include <bits/stdc++.h>
using namespace std;

// Q: Given a weighted, undirected, connected graph with V vertices
//    (0 .. V - 1) as an adjacency list adj, where each entry of adj[u] is
//    {v, wt} (an edge u - v of weight wt, listed on both sides), return the
//    sum of the edge weights of its Minimum Spanning Tree (MST).
//    A spanning tree connects all V vertices using exactly V - 1 edges and
//    no cycle; the MST is the spanning tree with the smallest total weight.
//
// Example:
//              2          3
//   V = 5:  0 ----- 1 ----- 2
//           |     / |      /
//         6 |  8 /  | 5   / 7
//           |  /    |    /
//           3 ----- 4 --+
//              9
// edges = [[0,1,2], [0,3,6], [1,2,3], [1,3,8], [1,4,5], [2,4,7], [3,4,9]]
//   ->  16   (MST edges: 0-1 (2), 1-2 (3), 1-4 (5), 0-3 (6))
//
// V = 3, edges = [[0,1,5], [1,2,3], [0,2,1]]  ->  4   (edges 0-2 (1), 1-2 (3))
// V = 2, edges = [[0,1,5]]                     ->  5

/*
    Approach: Prim's algorithm - grow one tree, always by its cheapest edge

    - Start a tree with vertex 0 alone. At each step, look at every edge that
      leaves the tree (one end inside, the other outside) and add the
      cheapest one, together with the vertex it reaches. After V - 1 such
      edges, every vertex is in the tree.
    - Why the cheapest crossing edge is always safe (the "cut property"):
      the MST must connect the tree to the rest of the graph through SOME
      edge crossing between them. If it used a more expensive one, swapping
      it for the cheapest crossing edge would give a spanning tree that is no
      heavier - so taking the cheapest edge never loses.
    - A min-heap of (wt, ver) holds the candidate edges. When a vertex joins
      the tree, push every edge from it to a vertex not yet in the tree.
    - Lazy deletion: the same vertex can be pushed several times (once per
      edge reaching it). Only the first pop - the cheapest edge - adds it to
      the tree; later pops find it already visited and are skipped.
    - It looks like Dijkstra (03-dijkstras_algorithm.cpp), but the heap key
      is different: Dijkstra orders by the whole path length from the source,
      Prim orders by the weight of the single edge into the tree.
    - The start (0, 0) is a pretend edge of weight 0 into vertex 0, so the
      first pop adds vertex 0 without adding to the sum.

    Algorithm Steps
    ----------------
    1. Push (0, 0) into a min-heap pq; vis is all false; sum = 0.
    2. While pq is not empty:
         a. Pop (wt, ver). If vis[ver], skip it (a cheaper edge already
            added ver).
         b. Mark vis[ver], add wt to sum.
         c. For every {nbr, w} in adj[ver] with !vis[nbr], push (w, nbr).
    3. Return sum.

    Time Complexity: O(E log E) - each edge is pushed at most twice (once
                     from each end) and every push/pop costs O(log E)
    Space Complexity: O(V + E) - vis, plus up to O(E) entries in the heap
*/
int primMST(vector<vector<vector<int>>>& adj) {
  int V = adj.size();
  int sum = 0;
  vector<bool> vis(V, false);

  // min-heap of (edge weight, vertex it leads to): cheapest edge on top
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
  pq.push({0, 0});  // pretend edge of weight 0 into vertex 0, to start the tree

  while (!pq.empty()) {
    auto [wt, ver] = pq.top();
    pq.pop();

    // already in the tree through a cheaper edge: this entry is stale
    if (vis[ver]) continue;
    vis[ver] = true;
    sum += wt;

    for (auto& e : adj[ver]) {
      int nbr = e[0], w = e[1];
      if (!vis[nbr]) pq.push({w, nbr});  // a new candidate edge leaving the tree
    }
  }

  return sum;
}

// builds the undirected adjacency list: each edge is stored on both ends
vector<vector<vector<int>>> buildGraph(int V, const vector<vector<int>>& edges) {
  vector<vector<vector<int>>> adj(V);
  for (auto& e : edges) {
    adj[e[0]].push_back({e[1], e[2]});
    adj[e[1]].push_back({e[0], e[2]});
  }
  return adj;
}

int main() {
  auto adj = buildGraph(5, {{0, 1, 2}, {0, 3, 6}, {1, 2, 3}, {1, 3, 8},
                            {1, 4, 5}, {2, 4, 7}, {3, 4, 9}});
  cout << "V = 5, edges = [[0,1,2],[0,3,6],[1,2,3],[1,3,8],[1,4,5],[2,4,7],[3,4,9]]"
       << endl;
  cout << "MST weight: " << primMST(adj) << endl;  // 16

  adj = buildGraph(3, {{0, 1, 5}, {1, 2, 3}, {0, 2, 1}});
  cout << "\nV = 3, edges = [[0,1,5],[1,2,3],[0,2,1]]" << endl;
  cout << "MST weight: " << primMST(adj) << endl;  // 4

  adj = buildGraph(2, {{0, 1, 5}});
  cout << "\nV = 2, edges = [[0,1,5]]" << endl;
  cout << "MST weight: " << primMST(adj) << endl;  // 5

  return 0;
}

/*
    ==========================================================================
    DRY RUN: V = 5, edges = [[0,1,2],[0,3,6],[1,2,3],[1,3,8],[1,4,5],
                              [2,4,7],[3,4,9]]   (answer = 16)
    ==========================================================================

    Tracked state:
      pq   - min-heap of (wt, ver), shown in sorted order
      vis  - vertices already in the tree
      sum  - total weight of the tree so far

    Adjacency (each edge on both ends):
      0: {1,2} {3,6}
      1: {0,2} {2,3} {3,8} {4,5}
      2: {1,3} {4,7}
      3: {0,6} {1,8} {4,9}
      4: {1,5} {2,7} {3,9}

    Initial state:
      pq = [(0,0)]   vis = {}   sum = 0

    --------------------------------------------------------------------------
    Pop (0,0): 0 not in tree -> add it            sum = 0 + 0 = 0
      push (2,1), (6,3)
      pq = [(2,1), (6,3)]                         vis = {0}
    --------------------------------------------------------------------------
    Pop (2,1): 1 not in tree -> add edge 0-1      sum = 0 + 2 = 2
      0 in tree -> skip; push (3,2), (8,3), (5,4)
      pq = [(3,2), (5,4), (6,3), (8,3)]           vis = {0,1}
    --------------------------------------------------------------------------
    Pop (3,2): 2 not in tree -> add edge 1-2      sum = 2 + 3 = 5
      1 in tree -> skip; push (7,4)
      pq = [(5,4), (6,3), (7,4), (8,3)]           vis = {0,1,2}
    --------------------------------------------------------------------------
    Pop (5,4): 4 not in tree -> add edge 1-4      sum = 5 + 5 = 10
      1, 2 in tree -> skip; push (9,3)
      pq = [(6,3), (7,4), (8,3), (9,3)]           vis = {0,1,2,4}
    --------------------------------------------------------------------------
    Pop (6,3): 3 not in tree -> add edge 0-3      sum = 10 + 6 = 16
      0, 1, 4 in tree -> nothing pushed
      pq = [(7,4), (8,3), (9,3)]                  vis = {0,1,2,3,4}
    --------------------------------------------------------------------------
    Pop (7,4): 4 already in tree -> stale, skip   (edge 2-4 would make a cycle)
    Pop (8,3): 3 already in tree -> stale, skip   (edge 1-3 would make a cycle)
    Pop (9,3): 3 already in tree -> stale, skip   (edge 3-4 would make a cycle)
    pq is empty -> return 16

    --------------------------------------------------------------------------
    Summary:

      Step | Popped | Action        | Edge added | sum
      -----+--------+---------------+------------+-----
        1  | (0,0)  | start tree    | -          |  0
        2  | (2,1)  | add 1         | 0-1        |  2
        3  | (3,2)  | add 2         | 1-2        |  5
        4  | (5,4)  | add 4         | 1-4        | 10
        5  | (6,3)  | add 3         | 0-3        | 16
        6  | (7,4)  | stale, skip   | -          | 16
        7  | (8,3)  | stale, skip   | -          | 16
        8  | (9,3)  | stale, skip   | -          | 16

    Final: MST weight = 16, using V - 1 = 4 edges.

    Note: in step 4, vertex 4 had two candidate edges in the heap, (5,4) and
    (7,4). The cheaper one came out first and added 4; the (7,4) entry stayed
    behind and was skipped later. Every skipped entry is an edge that would
    have joined two vertices already in the tree - that is, a cycle.
*/
