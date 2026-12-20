#include <bits/stdc++.h>
using namespace std;

// Q: Implement a Disjoint Set Union (DSU, also called Union-Find) for the
//    elements 1 .. n. Initially every element is in its own set. Support:
//      find(x)        - return the representative (root) of x's set
//      unionSet(x, y) - merge the sets that contain x and y
//    Two elements are in the same set exactly when find gives the same root.
//
// Example: n = 5
//   unionSet(1, 2), unionSet(3, 4), unionSet(4, 5)
//     sets: {1, 2}  {3, 4, 5}
//     find(2) = 1, find(5) = 3              -> 2 and 5 are NOT connected
//   unionSet(2, 5)
//     sets: {1, 2, 3, 4, 5}
//     find(2) = 1, find(4) = 1              -> 2 and 4 are connected
//   unionSet(1, 4)                          -> already one set, no change

/*
    Approach: a forest of trees - one tree per set, the root names the set

    - parent[x] points one step towards the root of x's tree; a root points
      to itself. find(x) walks up until parent[x] == x.
    - unionSet(x, y) finds both roots and hangs one root under the other, so
      the two trees become one.
    - Union by rank: rank[root] is an upper bound on the height of its tree.
      Always hang the root with the SMALLER rank under the bigger one - the
      combined tree is then no taller than the taller of the two, so rank
      does not change. Only when both ranks are equal does the tree grow one
      level, and then the new root's rank goes up by 1.
    - A root of rank r has at least 2^r elements under it (two rank r - 1
      trees were needed to make it), so rank - and the height - never goes
      above log n.
    - Path compression: while find walks up, it points every node it passes
      straight at the root (parent[x] = find(parent[x])). The next find on
      any of them takes one step.
    - Why "rank" and not "height": path compression makes trees flatter, but
      rank is never lowered to match (that would cost extra work). So rank
      is only an upper bound on the height, and that is all union needs.
    - With both tricks together, each operation takes O(alpha(n)) amortized,
      where alpha is the inverse Ackermann function - at most 4 for any n
      that fits in memory, so effectively constant.
    - Union by size (hang the set with fewer elements under the other, and
      add the sizes) gives the same bounds; use it when a problem also needs
      the number of elements in a set.
    - Arrays have n + 1 slots so the elements can be 1-based (1 .. n); slot 0
      also works if the elements are 0-based.

    Algorithm Steps
    ----------------
    Init:      parent[i] = i, rank[i] = 0 for every i in 0 .. n.
    find(x):   if parent[x] == x, return x;
               otherwise return parent[x] = find(parent[x]).
    unionSet:  rx = find(x), ry = find(y); if equal, return.
               If rank[rx] < rank[ry]: parent[rx] = ry.
               Else if rank[rx] > rank[ry]: parent[ry] = rx.
               Else: parent[ry] = rx and rank[rx]++.

    Time Complexity: O(alpha(n)) amortized per find / unionSet - nearly O(1)
    Space Complexity: O(n) - the parent and rank arrays
*/
class MyDSU {
  vector<int> parent, rank;

 public:
  MyDSU(int n) {
    parent.resize(n + 1);
    rank.resize(n + 1, 0);  // a single element is a tree of height 0
    for (int i = 0; i <= n; ++i) parent[i] = i;  // each element is its own root
  }

  int find(int x) {
    if (parent[x] == x) return x;
    // path compression: point x straight at the root on the way back
    return parent[x] = find(parent[x]);
  }

  void unionSet(int x, int y) {
    int rx = find(x), ry = find(y);
    if (rx == ry) return;  // already in the same set

    // union by rank: the shorter tree goes under the taller one
    if (rank[rx] < rank[ry]) {
      parent[rx] = ry;
    } else if (rank[rx] > rank[ry]) {
      parent[ry] = rx;
    } else {
      parent[ry] = rx;
      rank[rx]++;  // equal heights: the merged tree is one level taller
    }
  }
};

int main() {
  MyDSU dsu(5);

  dsu.unionSet(1, 2);
  dsu.unionSet(3, 4);
  dsu.unionSet(4, 5);
  cout << "after union(1,2), union(3,4), union(4,5):" << endl;
  cout << "find(2) = " << dsu.find(2) << ", find(5) = " << dsu.find(5) << endl;  // 1, 3
  cout << "2 and 5 connected: " << (dsu.find(2) == dsu.find(5) ? "yes" : "no")
       << endl;                                                                  // no

  dsu.unionSet(2, 5);
  cout << "\nafter union(2,5):" << endl;
  cout << "find(2) = " << dsu.find(2) << ", find(4) = " << dsu.find(4) << endl;  // 1, 1
  cout << "2 and 4 connected: " << (dsu.find(2) == dsu.find(4) ? "yes" : "no")
       << endl;                                                                  // yes

  dsu.unionSet(1, 4);  // same set already: nothing happens
  cout << "\nafter union(1,4): find(1) = " << dsu.find(1)                        // 1
       << ", find(5) = " << dsu.find(5) << endl;                                 // 1

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 5, union(1,2), union(3,4), union(4,5), union(2,5),
             find(4), union(1,4)
    ==========================================================================

    Tracked state:
      parent - parent[x] = next node up; a root has parent[x] == x
      rank   - only meaningful at roots: upper bound on that tree's height
      (slot 0 is unused here, since the elements are 1-based)

                       x:   1  2  3  4  5
    Initial state: parent:  1  2  3  4  5
                   rank:    0  0  0  0  0
                   sets:    {1} {2} {3} {4} {5}

    --------------------------------------------------------------------------
    union(1, 2): rx = 1, ry = 2, ranks 0 vs 0 -> equal
                 parent[2] = 1, rank[1] = 1
                   parent:  1  1  3  4  5        1     3   4   5
                   rank:    1  -  0  0  0        |
                                                 2
    --------------------------------------------------------------------------
    union(3, 4): rx = 3, ry = 4, ranks 0 vs 0 -> equal
                 parent[4] = 3, rank[3] = 1
                   parent:  1  1  3  3  5        1     3     5
                   rank:    1  -  1  -  0        |     |
                                                 2     4
    --------------------------------------------------------------------------
    union(4, 5): find(4): parent[4] = 3, parent[3] = 3 -> rx = 3
                 find(5): root -> ry = 5
                 ranks 1 vs 0 -> parent[5] = 3, rank[3] stays 1
                   parent:  1  1  3  3  3        1      3
                   rank:    1  -  1  -  -        |     / \
                                                 2    4   5
                 (5 joined at depth 1, so the tree is still height 1)
    --------------------------------------------------------------------------
    union(2, 5): find(2) -> 1 = rx, find(5) -> 3 = ry
                 ranks 1 vs 1 -> equal: parent[3] = 1, rank[1] = 2
                   parent:  1  1  1  3  3            1
                   rank:    2  -  -  -  -           / \
                                                   2   3
                                                      / \
                                                     4   5
                 (two height-1 trees made a height-2 tree)
    --------------------------------------------------------------------------
    find(4):     4 -> parent 3 -> parent 1 -> parent 1: root is 1
                 path compression on the way back: parent[4] = 1
                   parent:  1  1  1  1  3            1
                   rank:    2  -  -  -  -          / | \
                                                  2  3  4
                                                     |
                                                     5
                 (the height is still 2 because of 5; once find(5) also
                  runs, 5 moves up too and the height drops to 1, but
                  rank[1] stays 2 - rank is only an upper bound)
    --------------------------------------------------------------------------
    union(1, 4): find(1) = 1, find(4) = 1 -> same root, return

    --------------------------------------------------------------------------
    Summary:

      Operation   | rx | ry | ranks  | Result
      ------------+----+----+--------+-------------------------------
      union(1,2)  | 1  | 2  | 0 = 0  | 2 under 1, rank[1] = 1
      union(3,4)  | 3  | 4  | 0 = 0  | 4 under 3, rank[3] = 1
      union(4,5)  | 3  | 5  | 1 > 0  | 5 under 3, rank[3] stays 1
      union(2,5)  | 1  | 3  | 1 = 1  | 3 under 1, rank[1] = 2
      find(4)     | -  | -  | -      | root 1; parent[4] compressed to 1
      union(1,4)  | 1  | 1  | -      | same set, nothing changes

    Final: one set {1, 2, 3, 4, 5} with root 1 and rank 2.

    Note: rank only went up in the equal cases. In union(4,5), hanging the
    rank-0 root 5 under the rank-1 root 3 kept the height at 1 - hanging 3
    under 5 instead would have made it 2 for no reason.
*/
