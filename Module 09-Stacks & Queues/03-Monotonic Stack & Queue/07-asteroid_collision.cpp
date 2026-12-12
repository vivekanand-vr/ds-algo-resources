#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 735) We are given an array arr of integers representing
// asteroids in a row. For each asteroid, the absolute value is its size and
// the sign is its direction: positive moves right, negative moves left. All
// asteroids move at the same speed.
//
// Find the state of the asteroids after all collisions. When two asteroids
// meet, the smaller one explodes; if both have the same size, both explode.
// Two asteroids moving in the same direction never meet.
//
// Example:
// arr = {5, 10, -5}   ->  {5, 10}    (-5 meets 10 and explodes; 5 and 10 never meet)
// arr = {8, -8}       ->  {}         (same size, both explode)
// arr = {10, 2, -5}   ->  {10}       (-5 destroys 2, then 10 destroys -5)
// arr = {-2, -1, 1, 2} -> {-2, -1, 1, 2}   (the negatives move away from the positives)

/*
    Approach: Stack

    - Only a right-moving asteroid (positive) followed by a left-moving one
      (negative) can collide. Any other pair moves apart or in step.
    - Go left to right with a stack of asteroids still alive. A new asteroid
      curr can only hit the TOP of the stack, and only if the top is positive
      and curr is negative.
    - On a hit:
        - top is smaller  -> top explodes (pop), curr keeps going
        - same size       -> both explode
        - top is larger   -> curr explodes
    - Stop when curr is gone, the stack is empty, or the top is negative. If
      curr is still alive, push it.
    - The stack is a vector, so it is the answer as is, with no reversing.

    Algorithm Steps
    ----------------
    1. For each asteroid curr in arr, set alive = true.
    2. While alive, the stack is non-empty, its top is positive and curr is
       negative:
         top < |curr|  -> pop
         top == |curr| -> pop, alive = false
         top > |curr|  -> alive = false
    3. If alive, push curr.
    4. Return the stack.

    Time Complexity: O(n) - each asteroid is pushed once and popped at most once
    Space Complexity: O(n) - the stack
*/
vector<int> asteroidCollision(vector<int>& arr) {
  vector<int> stk;  // last element is the top

  for (int curr : arr) {
    bool alive = true;

    // collision: top moves right, curr moves left
    while (alive && !stk.empty() && stk.back() > 0 && curr < 0) {
      if (stk.back() < -curr) {
        stk.pop_back();  // top explodes, curr moves on
      } else if (stk.back() == -curr) {
        stk.pop_back();  // both explode
        alive = false;
      } else {
        alive = false;  // curr explodes
      }
    }

    if (alive) stk.push_back(curr);
  }

  return stk;
}

void printArray(const vector<int>& arr) {
  cout << "{";
  for (int i = 0; i < (int)arr.size(); ++i) {
    cout << arr[i] << (i + 1 < (int)arr.size() ? ", " : "");
  }
  cout << "}";
}

int main() {
  vector<vector<int>> tests = {
      {5, 10, -5}, {8, -8}, {10, 2, -5}, {-2, -1, 1, 2}};

  for (vector<int>& arr : tests) {
    cout << "arr = ";
    printArray(arr);
    cout << "  ->  ";
    printArray(asteroidCollision(arr));
    cout << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: arr = {10, 2, -5}   (answer = {10})
    ==========================================================================

    Tracked state:
      curr      - the asteroid arriving now
      stk - stack of asteroids still alive; written bottom -> top
      alive     - whether curr has survived the collisions so far

    Initial state: stk = []

    --------------------------------------------------------------------------
    curr = 10
      loop         stack empty -> no collision
      push         stk = [10]

    curr = 2
      loop         curr is positive -> condition curr < 0 fails, no collision
      push         stk = [10, 2]
      note         2 and 10 both move right, so they never meet.

    curr = -5
      loop 1       top = 2 > 0 and curr < 0 -> they meet
                   2 < 5 -> top explodes
                   pop          stk = [10]       alive = true
      loop 2       top = 10 > 0 and curr < 0 -> they meet
                   10 > 5 -> curr explodes
                   alive = false
      loop ends    alive is false
      push         skipped

    --------------------------------------------------------------------------
    RETURN {10}

    ==========================================================================
    DRY RUN 2: arr = {5, 10, -5}   (answer = {5, 10})
    ==========================================================================

    curr = 5   : stack empty                      -> push          [5]
    curr = 10  : positive, no collision           -> push          [5, 10]
    curr = -5  : top 10 > 0, 10 > 5 -> curr explodes, alive = false
                 push skipped                                      [5, 10]
    RETURN {5, 10}      5 sits below 10 and is never reached.

    ==========================================================================
    Summary table
    ==========================================================================

    | arr              | collisions                       | result           |
    |------------------|----------------------------------|------------------|
    | {5, 10, -5}      | -5 loses to 10                   | {5, 10}          |
    | {8, -8}          | equal, both explode              | {}               |
    | {10, 2, -5}      | -5 kills 2, then loses to 10     | {10}             |
    | {-2, -1, 1, 2}   | none (negatives move away)       | {-2, -1, 1, 2}   |

    Why the stack top is always enough:
      only the top can be hit by the next asteroid, since anything under it
      is shielded. And after pushing, the stack never holds a positive
      directly below a negative (any such pair would have collided), so the
      stack always looks like  [negatives ...][positives ...].
      This is what makes the {-2, -1, 1, 2} case a no-op: negatives pushed
      first end up at the bottom and are never exposed to a positive again.

    Step count backing O(n):
      every asteroid is pushed at most once and popped at most once, so the
      while loop does at most n pops in TOTAL across all iterations - not n
      per asteroid.
*/
