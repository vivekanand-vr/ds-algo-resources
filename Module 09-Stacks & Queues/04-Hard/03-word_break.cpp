#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 139) Given a string s and a dictionary of strings wordDict,
//    return true if s can be segmented into a space-separated sequence of one
//    or more dictionary words.
//    The same dictionary word may be reused any number of times.
//
// Example:
//   s = "leetcode",      wordDict = ["leet", "code"]               -> true
//        "leet" + "code"
//   s = "applepenapple", wordDict = ["apple", "pen"]               -> true
//        "apple" + "pen" + "apple" (apple is reused)
//   s = "catsandog",     wordDict = ["cats", "dog", "sand", "and", "cat"] -> false
//        "cats" + "and" leaves "og", "cat" + "sand" leaves "og": no word fits

/*
    Approach: 1D DP over prefixes

    - Think of the cuts between words. s can be split when its LAST word is a
      dictionary word AND everything before that word can itself be split.
      That makes the question about prefixes: can s[0..i) be split?
    - State: dp[i] = true if the first i characters s[0..i) can be split into
      dictionary words. dp[0] = true: the empty prefix needs no words, and it
      is what lets the very first word start at index 0.
    - Transition: dp[i] is true when some j < i has dp[j] true and the piece
      s[j..i) is in the dictionary. j is where the last word starts.
    - The answer is dp[n].
    - Trying every split recursively without remembering results is
      exponential: "aaaa...ab" with words "a", "aa", "aaa" re-solves the same
      suffix again and again. The table solves each prefix once.
    - Putting the words in an unordered_set makes each piece lookup O(length
      of the piece) instead of a scan of the whole dictionary.
    - Only pieces no longer than the longest word can match, so j only needs
      to go back maxLen characters from i.

    Algorithm Steps
    ----------------
    1. Put every word in a hash set and note the longest word length maxLen.
    2. dp is an array of n + 1 booleans, all false except dp[0] = true.
    3. For i = 1..n:
         for j = i - 1 down to max(0, i - maxLen):
           if dp[j] and s.substr(j, i - j) is in the set:
             dp[i] = true, stop trying other j.
    4. Return dp[n].

    Time Complexity: O(n * L * L) - n end positions, at most L = maxLen start
                     positions each, and each substring costs up to L to build
                     and hash
    Space Complexity: O(n + total length of the words) - the dp array and the
                      hash set
*/
bool wordBreak(string s, vector<string>& wordDict) {
  unordered_set<string> dict(wordDict.begin(), wordDict.end());
  int maxLen = 0;
  for (const string& w : wordDict) maxLen = max(maxLen, (int)w.size());

  int n = s.size();
  vector<bool> dp(n + 1, false);
  dp[0] = true;  // the empty prefix needs no words

  for (int i = 1; i <= n; i++) {
    // j is where the last word of s[0..i) starts
    for (int j = i - 1; j >= max(0, i - maxLen); j--) {
      if (dp[j] && dict.count(s.substr(j, i - j))) {
        dp[i] = true;  // s[0..j) splits, and s[j..i) is a word
        break;
      }
    }
  }
  return dp[n];
}

int main() {
  vector<pair<string, vector<string>>> tests = {
      {"leetcode", {"leet", "code"}},
      {"applepenapple", {"apple", "pen"}},
      {"catsandog", {"cats", "dog", "sand", "and", "cat"}},
      {"aaaaaaab", {"a", "aa", "aaa"}},
  };
  for (auto& [s, words] : tests) {
    cout << "s = \"" << s << "\", words = [";
    for (int k = 0; k < (int)words.size(); k++) cout << (k ? ", " : "") << words[k];
    cout << "] -> " << (wordBreak(s, words) ? "true" : "false") << endl;
  }
  return 0;
}

/*
    ==========================================================================
    DRY RUN: s = "leetcode", wordDict = ["leet", "code"]   (answer = true)
    ==========================================================================

      index:   0   1   2   3   4   5   6   7
       char:   l   e   e   t   c   o   d   e

    maxLen = 4, so for each i only j = i-1 down to i-4 is tried.
    dp[0] = true (empty prefix).

    | i | prefix s[0..i) | j tried (piece s[j..i))                    | dp[i] |
    |---|----------------|--------------------------------------------|-------|
    | 1 | l              | j=0 "l" not a word                         | false |
    | 2 | le             | j=1 dp[1] false; j=0 "le" not a word       | false |
    | 3 | lee            | j=2, j=1 dp false; j=0 "lee" not a word    | false |
    | 4 | leet           | j=3..1 dp false; j=0 dp[0] true, "leet" ok | true  |
    | 5 | leetc          | j=4 dp[4] true, "c" no; j=3..1 dp false    | false |
    | 6 | leetco         | j=5 false; j=4 "co" no; j=3, j=2 false     | false |
    | 7 | leetcod        | j=6, j=5 false; j=4 "cod" no; j=3 false    | false |
    | 8 | leetcode       | j=7..5 false; j=4 dp[4] true, "code" ok    | true  |

    RETURN dp[8] = true   ("leet" | "code")

    ==========================================================================
    DRY RUN 2: s = "catsandog", words = cats dog sand and cat   (false)
    ==========================================================================

    The true cells are the prefixes that split cleanly:
      dp[0] = true   ""
      dp[3] = true   "cat"
      dp[4] = true   "cats"
      dp[7] = true   "cat|sand" and "cats|and"
    dp[8]: pieces "o", "do", "ndo", "ando" end at 8 - none is a word.
    dp[9]: from the true cells, the pieces are "og" (j=7), "sandog" is too
           long (only j >= 9 - 4 = 5 is tried), and dp[5], dp[6], dp[8] are
           false. No piece works, so dp[9] = false.

    RETURN false: every way of splitting the start leaves "og", which no word
    covers.

    Note on the break: as soon as one j works, dp[i] is settled. The order of
    j (from the right) tries short last words first; any order gives the same
    answer.
*/
