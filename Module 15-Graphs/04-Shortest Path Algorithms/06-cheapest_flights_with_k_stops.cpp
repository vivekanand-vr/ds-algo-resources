#include <bits/stdc++.h>
using namespace std;

// Q: There are n cities (0 .. n - 1) connected by flights, where
//    flights[i] = [from, to, price] is a one-way flight. Given src, dst and k,
//    return the cheapest price from src to dst with AT MOST k stops (cities
//    landed in between src and dst). Return -1 if there is no such route.
//
// Example:
//            100          600
//      0 ---------> 1 ---------> 3
//      ^            |            ^
//  100 |        100 |            | 200
//      |            v            |
//      +----------- 2 -----------+
// n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]],
// src = 0, dst = 3, k = 1  ->  700
//   (0 -> 1 -> 2 -> 3 costs only 400, but has 2 stops; 0 -> 1 -> 3 has 1)
//
// n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 1
//   ->  200   (0 -> 1 -> 2, one stop)
//
// same flights, k = 0  ->  500   (only the direct flight 0 -> 2 is allowed)

/*
    Approach: BFS level by level on the number of stops, relaxing prices

    - Plain Dijkstra by price fails here. It settles each city with its
      cheapest price - but the cheapest way to reach a city may use too many
      stops to continue. In the first example, Dijkstra settles 2 at price 200
      (via 1), then 3 at 400 via 2, which is 2 stops and not allowed; the
      allowed answer 700 uses a route that Dijkstra considered "worse".
    - The real constraint is the stop count, so order the search by stops
      instead: a BFS where level s holds the cities reached with s flights.
      Each queue entry carries its own (stops, city, cost), so different
      routes to the same city are kept apart instead of being merged.
    - stops in an entry is the number of flights taken to reach that city.
      Flying on from it makes that city a stop too, so the entry may only be
      expanded if stops <= k; anything beyond that is skipped when popped.
    - dist[v] is still kept, as a filter: a new route to v is only worth
      pushing if it is cheaper than every route to v found so far. Since the
      queue is FIFO, those earlier routes have the same or fewer stops - so a
      route that is both more expensive and not shorter can never help.
    - Note the relaxation uses the entry's own cost, not dist[ver]: dist[ver]
      may have been lowered by a route with more stops, which this entry is
      not allowed to borrow.
    - dist[dst] may be set by an entry that is never expanded (its stops
      exceed k); that is fine - landing at dst is the last flight, not a stop.
    - Alternative: Bellman-Ford limited to k + 1 rounds, copying dist at the
      start of every round so each round adds exactly one more flight.

    Algorithm Steps
    ----------------
    1. Build adj: for each [from, to, price], append (to, price) to adj[from].
    2. Set dist to INF everywhere, dist[src] = 0, and push (0, src, 0) as
       (stops, city, cost).
    3. While the queue is not empty, pop (stops, ver, cost):
         a. if stops > k, skip it (flying on would exceed k stops);
         b. for each (nbr, wt) in adj[ver]: if cost + wt < dist[nbr], set
            dist[nbr] = cost + wt and push (stops + 1, nbr, dist[nbr]).
    4. Return dist[dst], or -1 if it is still INF.

    Time Complexity: O(n + E * k) for E flights - the queue advances one stop
                     per level, at most k + 1 levels are expanded, and each
                     level relaxes the flights out of the cities it holds
    Space Complexity: O(n + E * k) - the adjacency list and dist, plus the
                      queue entries of up to k + 1 levels
*/
int findCheapestPrice(int n, vector<vector<int>>& flt, int src, int dst, int k) {
  vector<vector<pair<int, int>>> adj(n);  // adj[from] = list of (to, price)
  for (auto& f : flt) {
    adj[f[0]].push_back({f[1], f[2]});
  }

  vector<int> dist(n, INT_MAX);  // cheapest price found so far (by a route of at most k + 1 flights)
  queue<tuple<int, int, int>> q;  // (stops, city, cost of this route)
  dist[src] = 0;
  q.push({0, src, 0});

  while (!q.empty()) {
    auto [stops, ver, cost] = q.front();
    q.pop();

    // stops = flights taken to reach ver; flying on would make ver stop no. stops + 1
    if (stops > k) continue;

    for (auto& [nbr, wt] : adj[ver]) {
      // use this route's own cost, not dist[ver], which may come from a route with more stops
      if (cost + wt < dist[nbr]) {
        dist[nbr] = cost + wt;
        q.push({stops + 1, nbr, dist[nbr]});
      }
    }
  }

  return dist[dst] == INT_MAX ? -1 : dist[dst];
}

int main() {
  vector<vector<int>> flt = {{0, 1, 100}, {1, 2, 100}, {2, 0, 100}, {1, 3, 600}, {2, 3, 200}};
  cout << "n = 4, src = 0, dst = 3, k = 1" << endl;
  cout << "cheapest price: " << findCheapestPrice(4, flt, 0, 3, 1) << endl;  // 700

  flt = {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}};
  cout << "\nn = 3, src = 0, dst = 2, k = 1" << endl;
  cout << "cheapest price: " << findCheapestPrice(3, flt, 0, 2, 1) << endl;  // 200

  cout << "\nn = 3, src = 0, dst = 2, k = 0" << endl;
  cout << "cheapest price: " << findCheapestPrice(3, flt, 0, 2, 0) << endl;  // 500

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]
             src = 0, dst = 3, k = 1   (answer = 700)
    ==========================================================================

      adj (as (to, price)):
        0: [(1,100)]
        1: [(2,100), (3,600)]
        2: [(0,100), (3,200)]
        3: []

    Tracked state:
      q    - (stops, city, cost) entries, front on the left
      dist - cheapest price found so far per city; INF = not reached

                       city:     0     1     2     3
    Initial state:     dist:     0    INF   INF   INF      q = [(0,0,0)]

    --------------------------------------------------------------------------
    Level 0 (no flights yet)
    pop (0, 0, 0)     stops 0 <= 1, expand
      0 -> 1 (100):  0 + 100 = 100 < INF  -> dist[1] = 100, push (1,1,100)
                       dist:     0    100   INF   INF
      q = [(1,1,100)]
    --------------------------------------------------------------------------
    Level 1 (one flight taken)
    pop (1, 1, 100)   stops 1 <= 1, expand   (1 becomes the single stop)
      1 -> 2 (100):  100 + 100 = 200 < INF -> dist[2] = 200, push (2,2,200)
      1 -> 3 (600):  100 + 600 = 700 < INF -> dist[3] = 700, push (2,3,700)
                       dist:     0    100   200   700
      q = [(2,2,200), (2,3,700)]
    --------------------------------------------------------------------------
    Level 2 (two flights taken)
    pop (2, 2, 200)   stops 2 > 1  -> SKIP
      (flying 2 -> 3 would give 400, but with stops at 1 AND 2)
    pop (2, 3, 700)   stops 2 > 1  -> SKIP
      (3 is the destination; it was already recorded when pushed)
      q = []
    --------------------------------------------------------------------------
    dist[3] = 700
    RETURN 700

    Summary table (every route the BFS built)
    | route             | flights | stops | price | allowed (k = 1)? |
    |-------------------|---------|-------|-------|------------------|
    | 0 -> 1            |    1    |   0   |  100  | yes              |
    | 0 -> 1 -> 2       |    2    |   1   |  200  | yes              |
    | 0 -> 1 -> 3       |    2    |   1   |  700  | yes  <- answer   |
    | 0 -> 1 -> 2 -> 3  |    3    |   2   |  400  | no - never built |

    The cheaper 400 route needs 2 -> 3 to be flown from the entry (2,2,200),
    which already has 2 flights behind it; expanding it would make 2 the
    second stop. The `stops > k` skip stops it from ever being built, so
    dist[3] is never lowered below 700. A price-first Dijkstra would have
    settled 3 at 400 - the right price for the wrong constraint.

    Step count: 4 pops, 3 pushes after the source, 2 entries skipped at
    level k + 1 = 2.
*/
