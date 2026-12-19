#include <bits/stdc++.h>
using namespace std;

// Q: There are n courses labelled 0 .. n - 1. prerequisites[i] = [a, b] means
//    course b must be taken before course a. Return an order in which all the
//    courses can be taken. If there are several valid orders, return any of
//    them; if it is impossible to finish all the courses, return an empty list.
//
// Example:
// n = 2, prerequisites = [[1, 0]]  ->  [0, 1]
//
// n = 4, prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]  ->  [0, 1, 2, 3]
//   ([0, 2, 1, 3] is also valid: 1 and 2 only need 0, and 3 needs both)
//
// n = 1, prerequisites = []  ->  [0]
//
// n = 2, prerequisites = [[1, 0], [0, 1]]  ->  []   (1 and 0 need each other)

/*
    Approach: Kahn's algorithm on the course graph

    - Course Schedule asked whether an order exists; this asks for the order
      itself, which is exactly a topological sort. For every pair [a, b], add
      the edge b -> a ("b comes before a"); a valid course order is an order
      in which every edge points forward.
    - The in-degree of a course is its number of prerequisites not yet taken.
      A course with in-degree 0 can be taken right now. Kahn's algorithm keeps
      a queue of such courses: take one, append it to the order, and for each
      course that depended on it, lower its in-degree by 1. A course whose
      in-degree drops to 0 has all its prerequisites done, so it joins the
      queue.
    - Courses on a cycle wait on each other, so their in-degree never reaches
      0 and they never enter the order. If the order ends up with fewer than n
      courses, no valid order exists: return an empty list. Kahn's answers both
      questions - "is it possible?" and "in what order?" - in one pass.
    - The in-degrees can be counted while the graph is built: each [a, b] adds
      one edge into a, so indeg[a]++ right there. No second pass over adj.
    - Alternative: the DFS topological sort (see 01-topological_sort.cpp),
      but it needs the three-state cycle check from 05-course_schedule.cpp on
      top, because a plain DFS stack happily "orders" a graph with a cycle.

    Algorithm Steps
    ----------------
    1. Build adj with n empty lists and indeg with n zeros. For each [a, b] in
       prerequisites: append a to adj[b] and increase indeg[a].
    2. Push every course with indeg 0 into a queue.
    3. While the queue is not empty: pop ver and append it to the order; for
       each nbr in adj[ver], decrease indeg[nbr], and push nbr if it is now 0.
    4. If the order holds n courses return it, otherwise return an empty list.

    Time Complexity: O(n + P) - building the graph is O(P) for P prerequisites,
                     every course is pushed and popped once, and every edge is
                     relaxed once
    Space Complexity: O(n + P) - the adjacency list, plus O(n) for indeg, the
                      queue and the order
*/
vector<int> findOrder(int n, vector<vector<int>>& prereq) {
  vector<vector<int>> adj(n);
  vector<int> indeg(n, 0);  // prerequisites of each course not yet taken
  for (auto& p : prereq) {
    adj[p[1]].push_back(p[0]);  // [a, b]: b must come before a, so edge b -> a
    indeg[p[0]]++;              // one more edge into a
  }

  queue<int> q;
  for (int ver = 0; ver < n; ++ver) {
    if (indeg[ver] == 0) q.push(ver);  // no prerequisites: can be taken now
  }

  vector<int> order;
  while (!q.empty()) {
    int ver = q.front();
    q.pop();
    order.push_back(ver);

    for (int nbr : adj[ver]) {
      // ver is taken; at 0 every prerequisite of nbr is taken too
      if (--indeg[nbr] == 0) q.push(nbr);
    }
  }

  // courses on a cycle never reach in-degree 0, so they are missing
  if (order.size() < n) return {};
  return order;
}

void printOrder(const vector<int>& order) {
  cout << "order: ";
  if (order.empty()) cout << "[] (impossible)";
  for (int ver : order) cout << ver << " ";
  cout << endl;
}

int main() {
  vector<vector<int>> prereq = {{1, 0}};
  cout << "n = 2, prerequisites = [[1,0]]" << endl;
  printOrder(findOrder(2, prereq));  // 0 1

  prereq = {{1, 0}, {2, 0}, {3, 1}, {3, 2}};
  cout << "\nn = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]" << endl;
  printOrder(findOrder(4, prereq));  // 0 1 2 3

  prereq = {};
  cout << "\nn = 1, prerequisites = []" << endl;
  printOrder(findOrder(1, prereq));  // 0

  prereq = {{1, 0}, {0, 1}};
  cout << "\nn = 2, prerequisites = [[1,0],[0,1]]" << endl;
  printOrder(findOrder(2, prereq));  // [] (impossible)

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]
             (answer = [0, 1, 2, 3])
    ==========================================================================

    Step 1: build the graph and count in-degrees (each [a, b] is b -> a)
      [1, 0] -> 0 -> 1     adj[0] = [1]        indeg[1] = 1
      [2, 0] -> 0 -> 2     adj[0] = [1, 2]     indeg[2] = 1
      [3, 1] -> 1 -> 3     adj[1] = [3]        indeg[3] = 1
      [3, 2] -> 2 -> 3     adj[2] = [3]        indeg[3] = 2

             +---> 1 ---+
             |          v
             0          3
             |          ^
             +---> 2 ---+

    Tracked state:
      indeg - prerequisites not yet taken, per course
      q     - courses that can be taken now, front on the left
      order - the answer so far

    Step 2: push the courses with in-degree 0
      q = [0]

                       course:   0  1  2  3
    Initial state:     indeg:    0  1  1  2

    --------------------------------------------------------------------------
    pop 0      order = [0]
      nbr 1: indeg 1 -> 0   -> push 1
      nbr 2: indeg 1 -> 0   -> push 2
      q = [1, 2]                 indeg:    0  0  0  2
    --------------------------------------------------------------------------
    pop 1      order = [0, 1]
      nbr 3: indeg 2 -> 1     not 0, do not push
      q = [2]                    indeg:    0  0  0  1
    --------------------------------------------------------------------------
    pop 2      order = [0, 1, 2]
      nbr 3: indeg 1 -> 0   -> push 3
      q = [3]                    indeg:    0  0  0  0
    --------------------------------------------------------------------------
    pop 3      order = [0, 1, 2, 3]
      no neighbours
      q = []
    --------------------------------------------------------------------------
    order.size() = 4 = n  -> every course placed
    RETURN [0, 1, 2, 3]

    Summary table (when each course became available)
    | course | prerequisites | last one taken | position in order |
    |--------|---------------|----------------|-------------------|
    |   0    | -             | (start)        |         0         |
    |   1    | 0             | 0              |         1         |
    |   2    | 0             | 0              |         2         |
    |   3    | 1, 2          | 2              |         3         |

    Course 3 has two prerequisites: taking 1 lowers its count to 1, and only
    taking 2 as well releases it. That is the rule the whole algorithm runs
    on - a course joins the queue the moment its LAST prerequisite is taken.

    The fourth main() case, [[1,0],[0,1]]: both courses start with in-degree
    1, so step 2 pushes nothing and the order stays empty. 0 < 2 = n -> [].

    Step count backing O(n + P): four pops (one per course) and four in-degree
    decrements (one per prerequisite).
*/
