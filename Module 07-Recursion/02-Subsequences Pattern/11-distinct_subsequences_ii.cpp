#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 940) Given a string s, return the number of distinct non-empty
// subsequences of s. Since the answer may be very large, return it modulo
// 10^9 + 7.
// A subsequence of a string is a new string formed from the original string by
// deleting some (can be none) of the characters without disturbing the
// relative positions of the remaining characters. (i.e., "ace" is a
// subsequence of "abcde" while "aec" is not.)
//
// Example:
// s = "abc"  ->  7   (a, b, c, ab, ac, bc, abc)
// s = "aba"  ->  6   (a, b, ab, aa, ba, aba)
// s = "aaa"  ->  3   (a, aa, aaa)

/*
    Approach: Take or skip, then remove the repeats

    - Let f(i) be the number of distinct subsequences of the first i
      characters, counting the empty one. f(0) = 1 (only the empty string).
    - Adding character c = s[i-1] doubles the count: every old subsequence
      can skip c or take c on its end. So f(i) = 2 * f(i-1) ... if c is new.
    - If c appeared before, at index j (its last earlier position), some of
      the "take c" strings were already made when c was added at j. Exactly
      the subsequences of s[0..j-1] with c on the end are made twice, and
      there are f(j) of them. So f(i) = 2 * f(i-1) - f(j).
    - Only the LAST earlier position j matters: every string counted twice
      through an older c was already removed when that later c was added.
    - The answer is f(n) - 1, to drop the empty subsequence.
    - Subtraction under a modulus can go below 0, so add MOD back before
      taking % again.

    Three versions:
    1. Memoization: solve(i) follows the formula top-down; prev[k] stores the
       last earlier index with the same letter as s[k].
    2. Tabulation: dp[0..n] filled left to right, with last[c] remembering
       where each letter was seen.
    3. Space optimized: ends[c] = the number of distinct subsequences that end
       in letter c. When c arrives, every subsequence (sum of all ends, plus
       the empty one) can take c, and those are exactly all the strings that
       end in c now - the old ends[c] strings are among them, so ends[c] is
       replaced, not added to. The answer is the sum of ends.

    Algorithm Steps
    ----------------
    Memoization:
    1. prev[k] = last index before k holding s[k], or -1.
    2. solve(i): if i == 0 return 1. If dp[i] is known return it.
       res = 2 * solve(i-1); if prev[i-1] != -1, res -= solve(prev[i-1]).
    3. Return solve(n) - 1.

    Tabulation:
    1. dp[0] = 1, last[c] = -1 for every letter.
    2. For i = 1..n: c = s[i-1]; dp[i] = 2 * dp[i-1];
       if last[c] != -1, dp[i] -= dp[last[c]]. Then last[c] = i - 1.
    3. Return dp[n] - 1.

    Space optimized:
    1. ends[26] = 0.
    2. For each c: ends[c] = (sum of ends) + 1.
    3. Return the sum of ends.

    Time Complexity: O(n) for memoization and tabulation (each i is solved
                      once in O(1)); O(26 * n) for the space optimized one
                      (it sums 26 counters per character).
    Space Complexity: O(n) for memoization (dp, prev and the call stack) and
                      tabulation (dp); O(26) = O(1) for the space optimized
                      one.
*/

const int MOD = 1e9 + 7;

// 1. Memoization
long long solve(int i, vector<int>& prev, vector<long long>& dp) {
  if (i == 0) return 1;            // only the empty subsequence
  if (dp[i] != -1) return dp[i];
  long long res = 2 * solve(i - 1, prev, dp) % MOD;   // skip or take s[i-1]
  int j = prev[i - 1];
  if (j != -1) res = (res - solve(j, prev, dp) + MOD) % MOD;   // made twice
  return dp[i] = res;
}

int distinctSubseqMemo(string s) {
  int n = s.size();
  vector<int> prev(n, -1), last(26, -1);
  for (int k = 0; k < n; ++k) {
    prev[k] = last[s[k] - 'a'];    // last earlier index of the same letter
    last[s[k] - 'a'] = k;
  }
  vector<long long> dp(n + 1, -1);
  return (solve(n, prev, dp) - 1 + MOD) % MOD;   // drop the empty one
}

// 2. Tabulation
int distinctSubseqTab(string s) {
  int n = s.size();
  vector<long long> dp(n + 1, 0);
  vector<int> last(26, -1);
  dp[0] = 1;
  for (int i = 1; i <= n; ++i) {
    int c = s[i - 1] - 'a';
    dp[i] = 2 * dp[i - 1] % MOD;
    if (last[c] != -1) dp[i] = (dp[i] - dp[last[c]] + MOD) % MOD;
    last[c] = i - 1;
  }
  return (dp[n] - 1 + MOD) % MOD;
}

// 3. Space optimized
int distinctSubseqII(string s) {
  vector<long long> ends(26, 0);
  for (char ch : s) {
    long long all = 0;
    for (long long e : ends) all = (all + e) % MOD;
    ends[ch - 'a'] = (all + 1) % MOD;   // every subsequence, or nothing, + ch
  }
  long long res = 0;
  for (long long e : ends) res = (res + e) % MOD;
  return res;
}

int main() {
  vector<string> tests = {"abc", "aba", "aaa", "abab"};
  for (string& s : tests) {
    cout << "s = \"" << s << "\"  ->  memo " << distinctSubseqMemo(s) << ", tab "
         << distinctSubseqTab(s) << ", space " << distinctSubseqII(s) << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "aba"   (answer = 6)
    ==========================================================================

      index:   0   1   2
      value:   a   b   a

    Tabulation
    --------------------------------------------------------------------------
    dp[0] = 1                      {""}
    i=1  c='a'  dp[1] = 2*1 = 2    last[a] = -1, nothing to remove
                                   {"", a}               last[a] = 0
    i=2  c='b'  dp[2] = 2*2 = 4    last[b] = -1
                                   {"", a, b, ab}         last[b] = 1
    i=3  c='a'  dp[3] = 2*4 = 8    last[a] = 0 -> subtract dp[0] = 1
                dp[3] = 7          the 8 were "", a, b, ab, a, aa, ba, aba;
                                   "a" was made twice    last[a] = 2
    answer = dp[3] - 1 = 6

    Space optimized
    --------------------------------------------------------------------------
    | char | sum of ends before | new ends[char] | ends (a, b) |
    |------|--------------------|----------------|-------------|
    | a    | 0                  | 0 + 1 = 1      | 1, 0        |
    | b    | 1                  | 1 + 1 = 2      | 1, 2        |
    | a    | 3                  | 3 + 1 = 4      | 4, 2        |
    answer = 4 + 2 = 6

    The last 'a' replaces ends[a] = 1 ("a") with 4 ("a", "aa", "ba", "aba"):
    the old "a" is one of the new four, so it is not counted again.

    Summary table (tabulation)
    | i | char | 2 * dp[i-1] | removed     | dp[i] |
    |---|------|-------------|-------------|-------|
    | 1 | a    | 2           | -           | 2     |
    | 2 | b    | 4           | -           | 4     |
    | 3 | a    | 8           | dp[0] = 1   | 7     |

    Edge cases
    - one letter repeated ("aaa"): each step doubles and removes the previous
      count, so dp = 1, 2, 3, 4 and the answer is n.
    - all letters different: no removals, the answer is 2^n - 1.
*/
