#include <bits/stdc++.h>
using namespace std;

// Q: You are a hiker given an n x m grid of heights, ht[r][c]. Starting at
//    the top-left cell (0, 0), you want to reach the bottom-right cell
//    (n - 1, m - 1), moving up, down, left or right. The effort of a route is
//    the MAXIMUM absolute difference in height between two consecutive cells
//    on it. Return the minimum effort needed to go from the top-left to the
//    bottom-right cell.
//
// Example:
// ht = [[1, 2, 2],
//       [3, 8, 2],   ->  2   (1 -> 3 -> 5 -> 3 -> 5: the biggest step is 2)
//       [5, 3, 5]]
//
// ht = [[1, 2, 3],
//       [3, 8, 4],   ->  1   (1 -> 2 -> 3 -> 4 -> 5: every step is 1)
//       [5, 3, 5]]
//
// ht = [[1, 2, 1, 1, 1],
//       [1, 2, 1, 2, 1],
//       [1, 2, 1, 2, 1],   ->  0   (a winding path through the 1s never
//       [1, 2, 1, 2, 1],            changes height)
//       [1, 1, 1, 2, 1]]

/*
    Approach: Dijkstra's algorithm where a path costs its biggest step, not its sum

    - Think of each cell as a vertex, with an edge to each of its 4 neighbours
      weighted by the height difference |ht[a] - ht[b]|. The question is the
      cheapest route from corner to corner - except that a route's cost is the
      MAXIMUM edge on it, not the total.
    - Dijkstra still works with this cost, because it keeps the one property
      Dijkstra relies on: extending a route never makes it cheaper.
      max(effort, diff) >= effort, just as dist + wt >= dist for a sum. So the
      unsettled cell with the smallest effort can not be improved by any route
      through a cell that is already at least as costly - its effort is final.
    - dist[r][c] = the smallest effort found so far to reach (r, c). Relaxing
      the step (r, c) -> (nr, nc) gives the effort max(effort, diff); if that
      beats dist[nr][nc], update it and push the new tuple.
    - Plain BFS would fail: the route with the fewest steps is not the one
      with the gentlest climb (in the first example, 1 -> 2 -> 2 -> 2 -> 5 has
      a step of 3, while the longer way down the left side never exceeds 2).
    - As in 03-dijkstras_algorithm.cpp, the heap can not update a tuple already
      inside it, so improved efforts are pushed as new tuples; a popped tuple
      with effort > dist[r][c] is stale and skipped.
    - Return as soon as the bottom-right cell is popped: it is the smallest
      effort left in the heap, so it is final.
    - Alternative (not applied here): binary search on the answer k, with a
      BFS/DFS checking whether the corner is reachable using only steps
      <= k - O(n * m * log(max height)).

    Algorithm Steps
    ----------------
    1. Set dist to INF everywhere, dist[0][0] = 0, and push (0, 0, 0) as
       (effort, row, col) into a min-heap.
    2. While the heap is not empty, pop the tuple with the smallest effort,
       (effort, r, c):
         a. if (r, c) is the bottom-right cell, return effort;
         b. if effort > dist[r][c], the tuple is stale: skip it;
         c. for each of the 4 neighbours (nr, nc) on the grid: newEffort =
            max(effort, |ht[r][c] - ht[nr][nc]|); if newEffort < dist[nr][nc],
            set dist[nr][nc] = newEffort and push (newEffort, nr, nc).
    3. Return dist[n - 1][m - 1]. (Not reached in practice: every cell is
       connected to every other, so the target is always popped in step 2a.)

    Time Complexity: O(n * m * log(n * m)) - each cell has 4 edges, so at most
                     4 * n * m pushes, each push and pop costing O(log(n * m))
    Space Complexity: O(n * m) - the dist matrix and the heap
*/
int minimumEffortPath(vector<vector<int>>& ht) {
  int n = ht.size();
  int m = ht[0].size();

  vector<vector<int>> dist(n, vector<int>(m, INT_MAX));  // smallest effort found so far

  // min-heap of (effort, row, col): the top is always the least effort
  priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>,
                 greater<tuple<int, int, int>>> pq;
  dist[0][0] = 0;
  pq.push({0, 0, 0});

  // the 4 neighbours as (row, col) offsets: right, up, down, left
  int dr[4] = {0, -1, 1, 0};
  int dc[4] = {1, 0, 0, -1};

  while (!pq.empty()) {
    auto [effort, r, c] = pq.top();
    pq.pop();

    if (r == n - 1 && c == m - 1) return effort;  // smallest effort left in the heap: final

    // stale entry: a smaller effort to (r, c) was pushed (and handled) after this one
    if (effort > dist[r][c]) continue;

    for (int dir = 0; dir < 4; ++dir) {
      int nr = r + dr[dir];
      int nc = c + dc[dir];
      if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;  // off the grid

      int diff = abs(ht[r][c] - ht[nr][nc]);
      int newEffort = max(effort, diff);  // a route costs its biggest step, not the sum

      if (newEffort < dist[nr][nc]) {
        dist[nr][nc] = newEffort;
        pq.push({newEffort, nr, nc});  // the old tuple for (nr, nc), if any, becomes stale
      }
    }
  }

  return dist[n - 1][m - 1];
}

int main() {
  vector<vector<int>> ht = {{1, 2, 2}, {3, 8, 2}, {5, 3, 5}};
  cout << "ht = [[1,2,2],[3,8,2],[5,3,5]]" << endl;
  cout << "minimum effort: " << minimumEffortPath(ht) << endl;  // 2

  ht = {{1, 2, 3}, {3, 8, 4}, {5, 3, 5}};
  cout << "\nht = [[1,2,3],[3,8,4],[5,3,5]]" << endl;
  cout << "minimum effort: " << minimumEffortPath(ht) << endl;  // 1

  ht = {{1, 2, 1, 1, 1}, {1, 2, 1, 2, 1}, {1, 2, 1, 2, 1}, {1, 2, 1, 2, 1}, {1, 1, 1, 2, 1}};
  cout << "\nht = [[1,2,1,1,1],[1,2,1,2,1],[1,2,1,2,1],[1,2,1,2,1],[1,1,1,2,1]]" << endl;
  cout << "minimum effort: " << minimumEffortPath(ht) << endl;  // 0

  return 0;
}

/*
    ==========================================================================
    DRY RUN: ht = [[1,2,2],[3,8,2],[5,3,5]]   (n = 3, m = 3, answer = 2)
    ==========================================================================

               col 0  col 1  col 2
      row 0      1      2      2
      row 1      3      8      2
      row 2      5      3      5          target = (2,2)

    Tracked state:
      pq    - (effort, row, col) tuples, listed smallest first
      dist  - smallest effort found so far per cell; INF = not reached
      order - neighbours are checked right, up, down, left

    Initial state:
      dist = 0   INF INF        pq = {(0,0,0)}
             INF INF INF
             INF INF INF

    --------------------------------------------------------------------------
    pop (0,0,0)   effort 0
      right (0,1): |1-2| = 1, max(0,1) = 1 < INF -> dist = 1, push (1,0,1)
      down  (1,0): |1-3| = 2, max(0,2) = 2 < INF -> dist = 2, push (2,1,0)
      pq = {(1,0,1) (2,1,0)}
    --------------------------------------------------------------------------
    pop (1,0,1)   effort 1
      right (0,2): |2-2| = 0, max(1,0) = 1 < INF -> dist = 1, push (1,0,2)
      down  (1,1): |2-8| = 6, max(1,6) = 6 < INF -> dist = 6, push (6,1,1)
      left  (0,0): |2-1| = 1, max(1,1) = 1, not < 0
      pq = {(1,0,2) (2,1,0) (6,1,1)}
    --------------------------------------------------------------------------
    pop (1,0,2)   effort 1
      down  (1,2): |2-2| = 0, max(1,0) = 1 < INF -> dist = 1, push (1,1,2)
      left  (0,1): 1, not < 1
      pq = {(1,1,2) (2,1,0) (6,1,1)}
    --------------------------------------------------------------------------
    pop (1,1,2)   effort 1
      up    (0,2): 1, not < 1
      down  (2,2): |2-5| = 3, max(1,3) = 3 < INF -> dist = 3, push (3,2,2)
      left  (1,1): |2-8| = 6, max(1,6) = 6, not < 6
      pq = {(2,1,0) (3,2,2) (6,1,1)}

      dist = 0   1   1
             2   6   1
             INF INF 3
    --------------------------------------------------------------------------
    pop (2,1,0)   effort 2
      right (1,1): |3-8| = 5, max(2,5) = 5 < 6   -> dist = 5, push (5,1,1)
                                                    ((6,1,1) is now stale)
      up    (0,0): 2, not < 0
      down  (2,0): |3-5| = 2, max(2,2) = 2 < INF -> dist = 2, push (2,2,0)
      pq = {(2,2,0) (3,2,2) (5,1,1) (6,1,1)}
    --------------------------------------------------------------------------
    pop (2,2,0)   effort 2
      right (2,1): |5-3| = 2, max(2,2) = 2 < INF -> dist = 2, push (2,2,1)
      up    (1,0): 2, not < 2
      pq = {(2,2,1) (3,2,2) (5,1,1) (6,1,1)}
    --------------------------------------------------------------------------
    pop (2,2,1)   effort 2
      right (2,2): |3-5| = 2, max(2,2) = 2 < 3   -> dist = 2, push (2,2,2)
                                                    ((3,2,2) is now stale)
      up    (1,1): |3-8| = 5, max(2,5) = 5, not < 5
      left  (2,0): 2, not < 2
      pq = {(2,2,2) (3,2,2) (5,1,1) (6,1,1)}
    --------------------------------------------------------------------------
    pop (2,2,2)   == target
    RETURN 2

      dist = 0   1   1
             2   5   1
             2   2   2

    Summary table (how the target's effort changed)
    | route to (2,2)                          | steps        | effort |
    |-----------------------------------------|--------------|--------|
    | 1 -> 2 -> 2 -> 2 -> 5   (along the top) | 1, 0, 0, 3   |   3    |
    | 1 -> 3 -> 5 -> 3 -> 5   (down the left) | 2, 2, 2, 2   |   2    |

    The top route reached the target first (dist 3), but Dijkstra did not stop
    there: (3,2,2) was not the smallest tuple in the heap, so the effort-2
    cells down the left side were settled before it. Their route arrived with
    effort 2 and replaced the 3. When (2,2,2) was finally popped, nothing in
    the heap was smaller, so 2 was final. The stale tuples (3,2,2) and
    (6,1,1) are never popped - the early return ends the search first.

    Step count backing O(n * m * log(n * m)): 7 pops before the target, 11
    pushes in total, out of 9 cells with at most 4 edges each.
*/
