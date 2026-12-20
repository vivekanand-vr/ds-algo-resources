#include <bits/stdc++.h>
using namespace std;

// Q: Implement a Disjoint Set Union (DSU, also called Union-Find) for the
//    elements 1 .. n, using union by SIZE. Initially every element is in its
//    own set. Support:
//      find(x)        - return the representative (root) of x's set
//      unionSet(x, y) - merge the sets that contain x and y
//      setSize(x)     - return the number of elements in x's set
//    Two elements are in the same set exactly when find gives the same root.
//
// Example: n = 5
//   unionSet(1, 2), unionSet(3, 4), unionSet(4, 5)
//     sets: {1, 2}  {3, 4, 5}
//     find(2) = 1, find(5) = 3              -> 2 and 5 are NOT connected
//     setSize(2) = 2, setSize(5) = 3
//   unionSet(2, 5)
//     sets: {1, 2, 3, 4, 5}
//     find(2) = 3, find(4) = 3              -> 2 and 4 are connected
//     setSize(1) = 5
//   unionSet(1, 4)                          -> already one set, no change

/*
    Approach: a forest of trees, merged by the number of elements

    - Same structure as 02-disjoint_set_union_by_rank.cpp: parent[x] points one step
      towards the root, a root points to itself, and find uses path
      compression. Only the rule for which root goes on top is different.
    - Union by size: size[root] is the number of elements in that root's
      set. Always hang the root of the SMALLER set under the root of the
      larger one, then add the smaller size to the larger.
    - Why this keeps trees shallow: an element only gets one level deeper
      when its set joins a set at least as big, so the size of its set at
      least doubles. Sizes can double at most log n times before reaching n,
      so no element is ever more than log n levels deep.
    - Size vs rank (02): both give the same O(alpha(n)) bound with path
      compression. Size has one extra use - size[find(x)] is the exact number
      of elements in x's set, which many problems need (largest component,
      counting pairs, "making a large island", ...). Rank is only an upper
      bound on the height and can not give that.
    - Unlike rank, size stays exact under path compression: compression moves
      nodes inside one tree, so the number of elements in the set does not
      change.
    - Arrays have n + 1 slots so the elements can be 1-based (1 .. n); slot 0
      also works if the elements are 0-based.

    Algorithm Steps
    ----------------
    Init:      parent[i] = i, size[i] = 1 for every i in 0 .. n.
    find(x):   if parent[x] == x, return x;
               otherwise return parent[x] = find(parent[x]).
    unionSet:  rx = find(x), ry = find(y); if equal, return.
               Make rx the larger root (swap if size[rx] < size[ry]);
               parent[ry] = rx; size[rx] += size[ry].
    setSize:   return size[find(x)].

    Time Complexity: O(alpha(n)) amortized per operation - nearly O(1)
    Space Complexity: O(n) - the parent and size arrays
*/
class MyDSU {
  vector<int> parent, size;

 public:
  MyDSU(int n) {
    parent.resize(n + 1);
    size.resize(n + 1, 1);  // every element starts alone: a set of size 1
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

    // union by size: rx becomes the bigger root, ry's smaller set hangs under it
    if (size[rx] < size[ry]) swap(rx, ry);
    parent[ry] = rx;
    size[rx] += size[ry];  // only the root's size matters; ry's is never read again
  }

  int setSize(int x) { return size[find(x)]; }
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
  cout << "setSize(2) = " << dsu.setSize(2)                                      // 2
       << ", setSize(5) = " << dsu.setSize(5) << endl;                           // 3

  dsu.unionSet(2, 5);
  cout << "\nafter union(2,5):" << endl;
  cout << "find(2) = " << dsu.find(2) << ", find(4) = " << dsu.find(4) << endl;  // 3, 3
  cout << "2 and 4 connected: " << (dsu.find(2) == dsu.find(4) ? "yes" : "no")
       << endl;                                                                  // yes
  cout << "setSize(1) = " << dsu.setSize(1) << endl;                             // 5

  dsu.unionSet(1, 4);  // same set already: nothing happens
  cout << "\nafter union(1,4): setSize(1) = " << dsu.setSize(1) << endl;        // 5

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 5, union(1,2), union(3,4), union(4,5), union(2,5),
             find(2), union(1,4)
    ==========================================================================

    Tracked state:
      parent - parent[x] = next node up; a root has parent[x] == x
      size   - only meaningful at roots: number of elements in that set
      (slot 0 is unused here, since the elements are 1-based)

                       x:   1  2  3  4  5
    Initial state: parent:  1  2  3  4  5
                   size:    1  1  1  1  1
                   sets:    {1} {2} {3} {4} {5}

    --------------------------------------------------------------------------
    union(1, 2): rx = 1, ry = 2, sizes 1 vs 1 -> no swap
                 parent[2] = 1, size[1] = 1 + 1 = 2
                   parent:  1  1  3  4  5        1     3   4   5
                   size:    2  -  1  1  1        |
                                                 2
    --------------------------------------------------------------------------
    union(3, 4): rx = 3, ry = 4, sizes 1 vs 1 -> no swap
                 parent[4] = 3, size[3] = 2
                   parent:  1  1  3  3  5        1     3     5
                   size:    2  -  2  -  1        |     |
                                                 2     4
    --------------------------------------------------------------------------
    union(4, 5): find(4): parent[4] = 3, parent[3] = 3 -> rx = 3
                 find(5): root -> ry = 5
                 sizes 2 vs 1 -> no swap; parent[5] = 3, size[3] = 3
                   parent:  1  1  3  3  3        1      3
                   size:    2  -  3  -  -        |     / \
                                                 2    4   5
    --------------------------------------------------------------------------
    union(2, 5): find(2) -> 1 = rx, find(5) -> 3 = ry
                 size[1] = 2 < size[3] = 3 -> swap: rx = 3, ry = 1
                 parent[1] = 3, size[3] = 3 + 2 = 5
                   parent:  3  1  3  3  3            3
                   size:    -  -  5  -  -          / | \
                                                  1  4  5
                                                  |
                                                  2
                 (the smaller set {1, 2} went under the bigger one, so only
                  1 and 2 got one level deeper - not 3, 4 and 5)
    --------------------------------------------------------------------------
    find(2):     2 -> parent 1 -> parent 3 -> parent 3: root is 3
                 path compression on the way back: parent[2] = 3
                   parent:  3  3  3  3  3            3
                   size:    -  -  5  -  -      / /  |  \ \
                                              1 2   4   5    (all one step)
                 (size[3] is still exactly 5: compression moved 2 inside the
                  same tree, so the number of elements did not change)
    --------------------------------------------------------------------------
    union(1, 4): find(1) = 3, find(4) = 3 -> same root, return

    --------------------------------------------------------------------------
    Summary:

      Operation   | rx | ry | sizes  | Result
      ------------+----+----+--------+-------------------------------
      union(1,2)  | 1  | 2  | 1 = 1  | 2 under 1, size[1] = 2
      union(3,4)  | 3  | 4  | 1 = 1  | 4 under 3, size[3] = 2
      union(4,5)  | 3  | 5  | 2 > 1  | 5 under 3, size[3] = 3
      union(2,5)  | 1  | 3  | 2 < 3  | swap: 1 under 3, size[3] = 5
      find(2)     | -  | -  | -      | root 3; parent[2] compressed to 3
      union(1,4)  | 3  | 3  | -      | same set, nothing changes

    Final: one set {1, 2, 3, 4, 5} with root 3 and size 5.

    Note: compare union(2,5) with the rank version in 02. There both ranks
    were 1, a tie, so 3 went under 1. Here the sizes were 2 and 3, so 1 went
    under 3 - the two rules can pick different roots for the same calls, and
    both are correct.
*/
