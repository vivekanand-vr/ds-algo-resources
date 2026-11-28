#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 139) Given a string s and a dictionary of words wordDict,
// return true if s can be split into a space-separated sequence of one or
// more dictionary words. The same dictionary word may be used more than once.
//
// Example:
// s = "leetcode",   wordDict = ["leet","code"]            ->  true
// s = "applepenapple", wordDict = ["apple","pen"]         ->  true  (apple pen apple)
// s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]  ->  false

/*
    Approach: Backtracking - try every prefix of the remaining string

    - solve(ind) asks: "can the suffix s[ind..] be split into dictionary
      words?" It tries every possible FIRST word: the prefixes
      s[ind..ind], s[ind..ind+1], ..., s[ind..end]. For each prefix that is
      in the dictionary, the question reduces to the same one for the rest of
      the string, solve(i + 1).
    - Base case: ind == s.length() - the whole string has been consumed, so
      the split worked: true. (The empty suffix is trivially splittable.)
    - Existence, not enumeration: only a yes / no is needed, so the function
      returns a bool and stops at the FIRST successful split - `return true`
      propagates all the way up without trying the other prefixes. If no
      prefix leads to success, the loop ends and the answer is false.
    - Nothing needs undoing: the state is just the integer `ind`, passed by
      value, so there is no path to pop. The "backtracking" is the loop going
      on to the next, longer prefix after a shorter one has failed.
    - The dictionary is copied into an unordered_set first so each prefix
      lookup is O(1) on average (O(L) with hashing the word) rather than a
      scan through the vector.
    - The weakness: the same suffix gets re-solved many times. With
      s = "aaaa...ab" and wordDict = ["a","aa","aaa",...] every way of
      cutting the 'a's reaches the same failing suffix again, which is
      exponential. The fix, not applied here, is to remember the answer for
      each ind (a memo vector<int>), which makes it O(n^2) - this is the
      step from backtracking to dynamic programming.

    Algorithm Steps
    ----------------
    wordBreak(s, wordDict):
    1. Put wordDict into an unordered_set dict.
    2. Return solve(0).

    solve(ind):
    1. If ind == s.length(), return true.
    2. For i from ind to s.length() - 1:
         a. word = s[ind..i]
         b. if word is in dict AND solve(i + 1) is true, return true.
    3. Return false.

    Time Complexity: O(2^n) in the worst case - a string of length n has
                      2^(n-1) ways to be cut into pieces, and each piece costs
                      a substring + a hash lookup. With memoisation it drops
                      to O(n^2) states-times-prefixes (O(n^3) counting the
                      substring copies).
    Space Complexity: O(n) - recursion depth is at most n (one-letter words),
                      plus the dictionary set, which is O(total dictionary
                      size).
*/

bool solve(string& s, int ind, unordered_set<string>& dict) {
  // the whole string has been split into dictionary words
  if (ind == (int)s.length()) return true;

  for (int i = ind; i < (int)s.length(); ++i) {
    string word = s.substr(ind, i - ind + 1);  // candidate first word
    if (dict.find(word) != dict.end()) {
      // word is valid: the rest of the string must split as well
      if (solve(s, i + 1, dict)) {
        return true;
      }
    }
  }

  // no prefix of this suffix leads to a full split
  return false;
}

bool wordBreak(string s, vector<string>& wordDict) {
  unordered_set<string> dict(wordDict.begin(), wordDict.end());
  return solve(s, 0, dict);
}

int main() {
  vector<pair<string, vector<string>>> tests = {
      {"leetcode", {"leet", "code"}},
      {"applepenapple", {"apple", "pen"}},
      {"catsandog", {"cats", "dog", "sand", "and", "cat"}}};

  for (auto& [s, dict] : tests) {
    cout << "s = \"" << s << "\"  ->  " << (wordBreak(s, dict) ? "true" : "false")
         << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]
             (n = 9, answer = false)
    ==========================================================================

      index:   0   1   2   3   4   5   6   7   8
      value:   c   a   t   s   a   n   d   o   g

    Tracked state:
      ind  - where the remaining suffix starts
      i    - the end of the candidate first word s[ind..i]

    --------------------------------------------------------------------------
    solve(0)
    --------------------------------------------------------------------------
      i=0  "c"          not in dict
      i=1  "ca"         not in dict
      i=2  "cat"        IN dict -> solve(3)
        solve(3)   suffix "sandog"
          i=3  "s"        not in dict
          i=4  "sa"       not in dict
          i=5  "san"      not in dict
          i=6  "sand"     IN dict -> solve(7)
            solve(7)   suffix "og"
              i=7  "o"      not in dict
              i=8  "og"     not in dict
              -> false
          i=7  "sando"    not in dict
          i=8  "sandog"   not in dict
          -> false
      i=3  "cats"       IN dict -> solve(4)
        solve(4)   suffix "andog"
          i=4  "a"        not in dict
          i=5  "an"       not in dict
          i=6  "and"      IN dict -> solve(7)
            solve(7)   suffix "og"  (computed again!)
              i=7  "o", i=8 "og"   not in dict
              -> false
          i=7  "ando"     not in dict
          i=8  "andog"    not in dict
          -> false
      i=4  "catsa"      not in dict
      i=5  "catsan"     not in dict
      i=6  "catsand"    not in dict
      i=7  "catsando"   not in dict
      i=8  "catsandog"  not in dict
      -> false
    --------------------------------------------------------------------------

    RETURN false

    Summary table
    | call     | suffix   | dictionary prefixes found | result |
    |----------|----------|---------------------------|--------|
    | solve(0) | catsandog| cat, cats                 | false  |
    | solve(3) | sandog   | sand                      | false  |
    | solve(7) | og       | none                      | false  |
    | solve(4) | andog    | and                       | false  |
    | solve(7) | og       | none (repeat)             | false  |

    solve(7) ran twice for the same suffix "og" - once reached via
    cat + sand, once via cats + and. That is the overlapping subproblem a
    memo array would cache.

    ==========================================================================
    Success case: s = "leetcode", wordDict = ["leet","code"]   (answer = true)
    ==========================================================================
    solve(0): "l", "le", "lee" not in dict; "leet" IN dict -> solve(4)
      solve(4): "c", "co", "cod" not in dict; "code" IN dict -> solve(8)
        solve(8): ind == length -> TRUE
      return true   (the remaining prefixes of solve(4) are never tried)
    return true     (the remaining prefixes of solve(0) are never tried)

    Edge cases
    - an empty dictionary or a letter no word uses : every prefix is missing,
                      the loop ends, false.
    - a dictionary word reused (s = "aaaa", ["a"])  : solve(1), solve(2), ...
                      each find "a" again - words may repeat.
*/
