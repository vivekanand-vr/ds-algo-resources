#include <bits/stdc++.h>
using namespace std;

// Q: A network has n nodes labelled 1 .. n. times[i] = [u, v, w] means a
//    signal sent from u reaches v after w units of time (a directed edge).
//    A signal is sent from node k. Return the minimum time it takes for ALL
//    n nodes to receive it, or -1 if some node can never receive it.
//
// Example:
//        1          1
//   1 <------ 2 ------> 3 ------> 4
//                              1
// times = [[2,1,1], [2,3,1], [3,4,1]], n = 4, k = 2  ->  2
//   (1 and 3 hear it at time 1, and 4 at time 2)
//
// times = [[1,2,1]], n = 2, k = 1  ->  1
//
// times = [[1,2,1]], n = 2, k = 2  ->  -1   (nothing leaves 2, so 1 never hears it)
//
//            4
//      1 ---------> 2
//      |          ^ |
//    1 |       2 /  | 1
//      v        /   v
//      3 ----- /    4
//       \           ^
//        +----------+
//              5
// times = [[1,2,4], [1,3,1], [3,2,2], [2,4,1], [3,4,5]], n = 4, k = 1  ->  4
//   (2 is heard at 3 via 1 -> 3 -> 2, not 4 directly; then 4 at 3 + 1 = 4)

/*
    Approach: Dijkstra from k, then take the LARGEST shortest distance

    - The signal spreads along every edge at once, so each node first hears
      it at the time of its shortest path from k. The network is done when
      the LAST node hears it: the answer is the maximum over all nodes of
      their shortest distance from k.
    - Edge weights are non-negative times, so Dijkstra's algorithm (see
      03-dijkstras_algorithm.cpp) gives every shortest distance from k: pop
      the closest unsettled node from a min-heap, relax its outgoing edges,
      and push any improved distance.
    - The heap can not update an entry already inside it, so an improved
      distance is pushed as a new pair and the old pair goes stale. When a
      popped d is larger than dist[ver], a shorter path to ver was already
      handled: skip it instead of relaxing ver's edges again.
    - If any node still has dist = INF at the end, it is unreachable from k
      and never hears the signal: return -1.
    - Nodes are labelled 1 .. n, so adj and dist have n + 1 slots and index 0
      is left unused (and skipped when taking the maximum).
    - Alternative (not applied here): Bellman-Ford, n - 1 rounds relaxing
      every edge - O(n * E), simpler but slower.

    Algorithm Steps
    ----------------
    1. Build adj (size n + 1): for each [u, v, w], append (v, w) to adj[u].
    2. Set dist to INF for nodes 1 .. n, dist[k] = 0, and push (0, k).
    3. While the heap is not empty, pop the smallest pair (d, ver):
         a. if d > dist[ver], the pair is stale: skip it;
         b. for each (nbr, wt) in adj[ver]: if d + wt < dist[nbr], set
            dist[nbr] = d + wt and push (dist[nbr], nbr).
    4. maxTime = the largest dist over nodes 1 .. n. Return -1 if it is INF,
       otherwise maxTime.

    Time Complexity: O((n + E) log n) for E = times.size() - at most E pushes
                     and pops, each O(log n), plus an O(n) scan at the end
    Space Complexity: O(n + E) - the adjacency list, dist, and the heap
*/
int networkDelayTime(vector<vector<int>>& times, int n, int k) {
  vector<vector<pair<int, int>>> adj(n + 1);  // nodes are 1 .. n; index 0 unused
  for (auto& t : times) {
    adj[t[0]].push_back({t[1], t[2]});  // (neighbour, travel time)
  }

  vector<int> dist(n + 1, INT_MAX);  // earliest time each node hears the signal

  // min-heap of (time, node): the top is always the earliest pair
  priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
  dist[k] = 0;
  pq.push({0, k});

  while (!pq.empty()) {
    auto [d, ver] = pq.top();
    pq.pop();

    // stale entry: ver was already reached sooner, and that pair was handled first
    if (d > dist[ver]) continue;

    for (auto& [nbr, wt] : adj[ver]) {
      if (d + wt < dist[nbr]) {
        dist[nbr] = d + wt;
        pq.push({dist[nbr], nbr});  // the old pair for nbr (if any) becomes stale
      }
    }
  }

  // the network is done when the LAST node hears it; begin + 1 skips the unused 0
  int maxTime = *max_element(begin(dist) + 1, end(dist));
  return maxTime == INT_MAX ? -1 : maxTime;  // INF: some node is unreachable
}

int main() {
  vector<vector<int>> times = {{2, 1, 1}, {2, 3, 1}, {3, 4, 1}};
  cout << "times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2" << endl;
  cout << "delay: " << networkDelayTime(times, 4, 2) << endl;  // 2

  times = {{1, 2, 1}};
  cout << "\ntimes = [[1,2,1]], n = 2, k = 1" << endl;
  cout << "delay: " << networkDelayTime(times, 2, 1) << endl;  // 1

  cout << "\ntimes = [[1,2,1]], n = 2, k = 2" << endl;
  cout << "delay: " << networkDelayTime(times, 2, 2) << endl;  // -1

  times = {{1, 2, 4}, {1, 3, 1}, {3, 2, 2}, {2, 4, 1}, {3, 4, 5}};
  cout << "\ntimes = [[1,2,4],[1,3,1],[3,2,2],[2,4,1],[3,4,5]], n = 4, k = 1" << endl;
  cout << "delay: " << networkDelayTime(times, 4, 1) << endl;  // 4

  return 0;
}

/*
    ==========================================================================
    DRY RUN: times = [[1,2,4],[1,3,1],[3,2,2],[2,4,1],[3,4,5]], n = 4, k = 1
             (answer = 4)
    ==========================================================================

      adj (as (nbr, wt)):
        1: [(2,4), (3,1)]
        2: [(4,1)]
        3: [(2,2), (4,5)]
        4: []

    Tracked state:
      pq   - (time, node) pairs, listed smallest first
      dist - earliest known time each node hears the signal; INF = not yet

                       node:     1    2    3    4
    Initial state:     dist:     0   INF  INF  INF      pq = {(0,1)}

    --------------------------------------------------------------------------
    pop (0,1)   d = 0 = dist[1], process
      1 -> 2 (4):  0 + 4 = 4 < INF  -> dist[2] = 4, push (4,2)
      1 -> 3 (1):  0 + 1 = 1 < INF  -> dist[3] = 1, push (1,3)
                       dist:     0    4    1   INF
      pq = {(1,3) (4,2)}
    --------------------------------------------------------------------------
    pop (1,3)   d = 1 = dist[3], process
      3 -> 2 (2):  1 + 2 = 3 < 4    -> dist[2] = 3, push (3,2)   ((4,2) is now stale)
      3 -> 4 (5):  1 + 5 = 6 < INF  -> dist[4] = 6, push (6,4)
                       dist:     0    3    1    6
      pq = {(3,2) (4,2) (6,4)}
    --------------------------------------------------------------------------
    pop (3,2)   d = 3 = dist[2], process
      2 -> 4 (1):  3 + 1 = 4 < 6    -> dist[4] = 4, push (4,4)   ((6,4) is now stale)
                       dist:     0    3    1    4
      pq = {(4,2) (4,4) (6,4)}
    --------------------------------------------------------------------------
    pop (4,2)   d = 4 > dist[2] = 3   -> STALE, skip
      pq = {(4,4) (6,4)}
    --------------------------------------------------------------------------
    pop (4,4)   d = 4 = dist[4], process
      no outgoing edges
      pq = {(6,4)}
    --------------------------------------------------------------------------
    pop (6,4)   d = 6 > dist[4] = 4   -> STALE, skip
      pq = {}
    --------------------------------------------------------------------------
    maxTime = max(0, 3, 1, 4) = 4, not INF
    RETURN 4

    Summary table (when each node hears the signal)
    | node | first estimate | final time | final path      |
    |------|----------------|------------|-----------------|
    |  1   |       0        |     0      | (source)        |
    |  2   |  4 (1 -> 2)    |     3      | 1 -> 3 -> 2     |
    |  3   |  1 (1 -> 3)    |     1      | 1 -> 3          |
    |  4   |  6 (3 -> 4)    |     4      | 1 -> 3 -> 2 -> 4 |

    Both the direct edges 1 -> 2 (4) and 3 -> 4 (5) gave first estimates that
    were later beaten by a detour with more edges but less time. Each beaten
    estimate left a stale pair in the heap - (4,2) and (6,4) - and the
    `d > dist[ver]` check threw both away when they surfaced. The answer is
    the slowest node, 4, not the sum of anything.

    Step count backing O((n + E) log n): 6 pushes (1 for k + 5 successful
    relaxations), 6 pops, 2 of them stale, 4 nodes processed.
*/
