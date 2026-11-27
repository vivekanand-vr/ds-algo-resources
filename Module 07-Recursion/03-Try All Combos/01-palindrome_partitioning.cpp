#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 131) Given a string s, partition s such that EVERY substring of
// the partition is a palindrome. Return all possible palindrome partitionings
// of s. The pieces of a partitioning must be consecutive, non-empty and, put
// back to back, spell s. The partitionings may be returned in any order.
//
// Example:
// s = "aab"  ->  [["a","a","b"], ["aa","b"]]
// s = "a"    ->  [["a"]]
// s = "aaa"  ->  [["a","a","a"], ["a","aa"], ["aa","a"], ["aaa"]]
// s = "abc"  ->  [["a","b","c"]]       (only single letters are palindromes)

/*
    Approach: Backtracking over the position of the next cut

    - A partitioning is a choice of where to cut s. Build it left to right:
      the first piece is s[0..i] for some end i, the second starts at i + 1,
      and so on. solve(ind, curr) has already fixed the pieces that cover
      s[0..ind-1] (they are in curr) and decides the piece that starts at ind.
    - Try every possible end i = ind .. n - 1. The candidate piece is
      s.substr(ind, i - ind + 1). Only a PALINDROMIC piece may be used, so a
      non-palindrome is skipped and its whole subtree is never explored.
    - For a palindromic piece: append it to curr, recurse from i + 1 (the next
      piece starts right after it), then remove it (choose / explore / undo).
    - Base case: ind == n means every character has been placed in some piece,
      and every piece was checked on the way down, so curr is a complete valid
      partitioning - save a copy.
    - This is the start-index loop from Subsets / Combination Sum, but the
      recursion always continues from i + 1 and the loop variable is a CUT
      POSITION, not a chosen element. Every character belongs to exactly one
      piece, so nothing is skipped and nothing is reused.
    - Why a piece is judged BEFORE recursing: a bad first piece cannot be
      repaired by what follows, so the check prunes early. The recursion tree
      only contains prefixes that are already made of palindromes.
    - Cost of the check: isPalindrome compares the piece with its mirror in
      O(length), and substr copies it in O(length) as well.
    - Alternative: precompute isPal[i][j] (is s[i..j] a palindrome?) with a
      table in O(n^2) using isPal[i][j] = (s[i] == s[j]) && isPal[i+1][j-1].
      The check inside the loop then costs O(1) and no substring is needed to
      test it, which matters when the string has many repeated letters.
    - The worst case is a string of one repeated letter ("aaaa..."): every
      cut position is legal, so there are 2^(n-1) partitionings.

    Algorithm Steps
    ----------------
    1. Call solve(ind = 0, curr = [], ans).
    2. If ind == n, add a copy of curr to ans and return.
    3. For i from ind to n - 1:
         a. piece = s.substr(ind, i - ind + 1).
         b. If piece is not a palindrome, continue.
         c. Append piece to curr.
         d. solve(i + 1, curr, ans)   (the next piece starts after this one).
         e. Remove the last piece from curr.
    4. Return ans.

    Time Complexity: O(n * 2^n) - there are up to 2^(n-1) partitionings (all
                      cut patterns are valid for "aaa...a"); building and
                      copying a partitioning costs O(n), and every substring
                      palindrome test costs O(n) as well.
    Space Complexity: O(n) - recursion depth is at most n (every piece is one
                      character) and curr holds at most n pieces, not counting
                      the output.
*/

bool isPalindrome(const string& s) {
  int n = s.length();
  for (int i = 0; i < (n / 2); ++i) {
    if (s[i] != s[n - i - 1]) return false;  // mirrored characters differ
  }
  return true;
}

void solve(string& s, int ind, vector<string>& curr,
           vector<vector<string>>& ans) {
  // every character is inside some piece, and each piece was checked
  if (ind == (int)s.length()) {
    ans.push_back(curr);
    return;
  }

  for (int i = ind; i < (int)s.length(); ++i) {
    string temp = s.substr(ind, i - ind + 1);  // candidate piece s[ind..i]
    if (isPalindrome(temp)) {
      curr.push_back(temp);        // choose this piece
      solve(s, i + 1, curr, ans);  // the next piece starts after it
      curr.pop_back();             // undo
    }
  }
}

vector<vector<string>> partition(string s) {
  vector<vector<string>> ans;
  vector<string> curr;
  solve(s, 0, curr, ans);
  return ans;
}

// ---------------- helpers for main() ----------------

void printPartitions(const vector<vector<string>>& res) {
  cout << "[";
  for (size_t i = 0; i < res.size(); ++i) {
    cout << "[";
    for (size_t j = 0; j < res[i].size(); ++j) {
      cout << "\"" << res[i][j] << "\"" << (j + 1 < res[i].size() ? "," : "");
    }
    cout << "]" << (i + 1 < res.size() ? ", " : "");
  }
  cout << "]" << endl;
}

int main() {
  vector<string> tests = {"aab", "a", "aaa", "abc"};

  for (const string& s : tests) {
    cout << "s = \"" << s << "\"  ->  ";
    printPartitions(partition(s));
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "aab"   (n = 3, answer = [["a","a","b"], ["aa","b"]])
    ==========================================================================

      index:   0   1   2
      value:   a   a   b

    Tracked state:
      ind   - where the next piece must start
      i     - where the candidate piece ends (the cut goes after i)
      curr  - the pieces chosen so far
      piece - s.substr(ind, i - ind + 1), the candidate being tested

    Initial state: solve(ind = 0, curr = [])

    --------------------------------------------------------------------------
    solve(ind=0, [])
      i=0  piece "a"    palindrome -> push           curr = [a]
        solve(ind=1, [a])
          i=1  piece "a"    palindrome -> push       curr = [a, a]
            solve(ind=2, [a, a])
              i=2  piece "b"    palindrome -> push   curr = [a, a, b]
                solve(ind=3, [a, a, b])   ind == n  -> SAVE ["a","a","b"]
              pop                                    curr = [a, a]
            back in solve(ind=2): loop ends
          pop                                        curr = [a]
          i=2  piece "ab"   NOT a palindrome -> skip
        back in solve(ind=1): loop ends
      pop                                            curr = []
      i=1  piece "aa"   palindrome -> push           curr = [aa]
        solve(ind=2, [aa])
          i=2  piece "b"    palindrome -> push       curr = [aa, b]
            solve(ind=3, [aa, b])         ind == n  -> SAVE ["aa","b"]
          pop                                        curr = [aa]
        back in solve(ind=2): loop ends
      pop                                            curr = []
      i=2  piece "aab"  NOT a palindrome -> skip
    --------------------------------------------------------------------------

    RETURN [["a","a","b"], ["aa","b"]]

    Call table (in the order the calls are made)
    | call | ind | curr before | i | piece | palindrome? | action              |
    |------|-----|-------------|---|-------|-------------|---------------------|
    |  1   |  0  | []          | 0 | a     | yes         | push, go to ind 1   |
    |  2   |  1  | [a]         | 1 | a     | yes         | push, go to ind 2   |
    |  3   |  2  | [a, a]      | 2 | b     | yes         | push, go to ind 3   |
    |  4   |  3  | [a, a, b]   | - | -     | -           | ind == n: save      |
    |  -   |  1  | [a]         | 2 | ab    | no          | skip                |
    |  5   |  0  | []          | 1 | aa    | yes         | push, go to ind 2   |
    |  6   |  2  | [aa]        | 2 | b     | yes         | push, go to ind 3   |
    |  7   |  3  | [aa, b]     | - | -     | -           | ind == n: save      |
    |  -   |  0  | []          | 2 | aab   | no          | skip                |

    The skipped pieces ("ab" and "aab") are why the tree stays small: neither
    one is ever extended, so no partitioning that starts with them is built.

    ==========================================================================
    Why the worst case is 2^(n-1): s = "aaa"
    ==========================================================================
    Every piece of "aaa" is a palindrome, so every cut pattern is allowed. A
    string of n characters has n - 1 gaps between letters, and each gap is
    either cut or not: 2^(n-1) partitionings.

      cut pattern      partitioning
      a|a|a            ["a","a","a"]
      a|aa             ["a","aa"]
      aa|a             ["aa","a"]
      aaa              ["aaa"]

    ==========================================================================
    Edge cases
    ==========================================================================
    - one letter       : "a" is a palindrome and ind reaches n -> [["a"]].
    - no repeats       : only single-letter pieces are palindromes, so exactly
                         one partitioning (every letter on its own).
    - whole string a palindrome : it is always one of the answers (the piece
                         s[0..n-1] is accepted at i = n - 1).
    - empty string     : ind == n at once, giving one empty partitioning [[]];
                         the problem guarantees n >= 1.
*/
