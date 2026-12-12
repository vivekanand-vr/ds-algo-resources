#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 402) Given a string num representing a non-negative integer
// and an integer k, return the smallest possible integer (as a string) after
// removing exactly k digits from num. The result must not have leading
// zeros; if nothing is left, return "0".
//
// Example:
// num = "1432219", k = 3  ->  "1219"   (remove 4, 3 and the second 2)
// num = "10200",   k = 1  ->  "200"    (remove 1; "0200" loses its leading 0)
// num = "10",      k = 2  ->  "0"      (everything removed)
// num = "112",     k = 1  ->  "11"     (digits never decrease: cut from the end)

/*
    Approach: Greedy with a monotonic (increasing) stack

    - All results have the same length, n - k, so the smallest number is the
      one with the smallest digit as far LEFT as possible. A smaller digit
      in a higher place beats anything that happens to the right.
    - Scanning left to right, if the previous kept digit is GREATER than the
      current one, removing that previous digit lets the smaller current
      digit move one place left - always an improvement. So while removals
      remain and the last kept digit > current digit, remove it.
    - This keeps the kept digits non-decreasing from left to right: a
      monotonic stack. A plain string works as the stack (push_back /
      pop_back / back), and it is already in the right order at the end, so
      nothing has to be reversed.
    - If removals are left over after the scan, the kept digits are
      non-decreasing, so the largest ones are at the END: remove them from
      the back.
    - Leading zeros can appear when a non-zero digit in front of a 0 is
      removed ("10200" -> "0200"). Strip them at the end. If nothing (or only
      zeros) remains, the answer is "0".
    - The cases k == n and k == 0 need no special code: the first removes
      everything and falls into the "0" case, the second never pops.

    Algorithm Steps
    ----------------
    1. For each digit of num:
       a. While k > 0 and the last kept digit is greater than this digit,
          drop the last kept digit and decrement k.
       b. Keep this digit.
    2. While k > 0, drop the last kept digit and decrement k.
    3. Find the first non-'0' character of the kept digits. If there is
       none, return "0"; otherwise return everything from there on.

    Time Complexity: O(n) - each digit is pushed once and popped at most
                     once; stripping zeros is one more pass
    Space Complexity: O(n) - the kept digits
*/
string removeKdigits(string num, int k) {
  string kept;  // works as the stack; digits stay non-decreasing left -> right

  for (char digit : num) {
    // a bigger digit just before a smaller one: removing it makes the number smaller
    while (k > 0 && !kept.empty() && kept.back() > digit) {
      kept.pop_back();
      k--;
    }
    kept.push_back(digit);
  }

  // removals left over: the largest digits sit at the end
  while (k > 0 && !kept.empty()) {
    kept.pop_back();
    k--;
  }

  size_t firstNonZero = kept.find_first_not_of('0');
  if (firstNonZero == string::npos) return "0";  // empty or all zeros
  return kept.substr(firstNonZero);
}

int main() {
  cout << "num = \"1432219\", k = 3  ->  " << removeKdigits("1432219", 3) << endl;
  cout << "num = \"10200\",   k = 1  ->  " << removeKdigits("10200", 1) << endl;
  cout << "num = \"10\",      k = 2  ->  " << removeKdigits("10", 2) << endl;
  cout << "num = \"112\",     k = 1  ->  " << removeKdigits("112", 1) << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: num = "1432219", k = 3   (answer = "1219")
    ==========================================================================

    Tracked state:
      kept - the stack, written left -> right (back is on the right)
      k    - removals still allowed

    | digit | pops (while k > 0 and back > digit) | k after | kept after push |
    |-------|-------------------------------------|---------|-----------------|
    |   1   | empty                               |    3    | "1"             |
    |   4   | 1 > 4 ? no                          |    3    | "14"            |
    |   3   | 4 > 3 -> pop 4; 1 > 3 ? no          |    2    | "13"            |
    |   2   | 3 > 2 -> pop 3; 1 > 2 ? no          |    1    | "12"            |
    |   2   | 2 > 2 ? no                          |    1    | "122"           |
    |   1   | 2 > 1 -> pop 2; k = 0, stop         |    0    | "121"           |
    |   9   | k = 0, no pops                      |    0    | "1219"          |

    Leftover removals: k = 0, nothing to do.
    Leading zeros: first non-'0' at index 0.

    RETURN "1219"

    At the second-to-last '1', k runs out after one pop, so the '1' in front
    stays even though it would be popped if k were larger. k caps how much
    the greedy can clean up.

    ==========================================================================
    DRY RUN 2: num = "10200", k = 1   (leading zeros, answer = "200")
    ==========================================================================

    '1' -> "1"
    '0' -> 1 > 0, pop (k = 0)   -> "" -> push -> "0"
    '2' -> "02"
    '0' -> k = 0, no pops       -> "020"
    '0' -> "0200"

    first non-'0' is at index 1 -> RETURN "200"

    ==========================================================================
    DRY RUN 3: num = "112", k = 1   (leftover removals, answer = "11")
    ==========================================================================

    '1' -> "1"   '1' -> 1 > 1 ? no -> "11"   '2' -> 1 > 2 ? no -> "112"

    The scan never popped, so k = 1 is still left. The digits are
    non-decreasing, so the largest one is at the end: pop '2' -> "11".

    RETURN "11"

    ==========================================================================
    DRY RUN 4: num = "10", k = 2   (everything removed, answer = "0")
    ==========================================================================

    '1' -> "1"   '0' -> pop '1' (k = 1) -> "0"
    leftover: pop '0' (k = 0) -> ""
    no non-'0' character -> RETURN "0"
*/
