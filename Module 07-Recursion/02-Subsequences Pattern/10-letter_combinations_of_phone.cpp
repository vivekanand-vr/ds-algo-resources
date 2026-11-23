#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 17) Given a string digits containing digits from 2-9 inclusive,
// return all possible letter combinations that the number could represent, using
// the mapping of digits to letters on a telephone keypad. The answer may be
// returned in any order. The digit 1 does not map to any letters.
//
//   2 -> abc   3 -> def   4 -> ghi   5 -> jkl
//   6 -> mno   7 -> pqrs  8 -> tuv   9 -> wxyz
//
// Example:
// digits = "23"  ->  ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
// digits = ""    ->  []
// digits = "2"   ->  ["a", "b", "c"]

// keypad mapping: digit character -> the letters on that key
unordered_map<char, string> mp = {{'2', "abc"},  {'3', "def"}, {'4', "ghi"},
                                  {'5', "jkl"},  {'6', "mno"}, {'7', "pqrs"},
                                  {'8', "tuv"},  {'9', "wxyz"}};

/*
    Approach: Backtracking - one position per digit, try every letter of that
              digit's key

    - The answer string has exactly one letter per digit, in the same order as
      the digits. So position `index` of the answer is chosen from the letters
      on the key digits[index].
    - solve(index, curr) fills position `index`:
        index == digits.length() -> every digit has a letter: curr is a complete
                                    combination, save it
        otherwise                -> for each letter c of digits[index]: append
                                    c, recurse for index + 1, remove c
                                    (choose / explore / undo)
    - curr is one shared string passed by reference, so building a combination
      costs no copy until it is saved.
    - The keys hold 3 letters (4 for 7 and 9), so the recursion tree has up to
      4^n leaves for n digits; there is no way to avoid generating each answer.
    - The empty input is a special case: the loop would build one empty string
      and return [""], but the problem expects NO combinations, so
      letterCombinations returns an empty list directly.
    - Alternative: an iterative version that starts with [""] and, for each
      digit, replaces every string s in the list by s + each letter of that
      digit's key; same result with no recursion.

    Algorithm Steps
    ----------------
    1. If digits is empty, return an empty list.
    2. Call solve(index = 0, curr = "").
    3. If index == digits.length(), add curr to the result and return.
    4. letters = the letters mapped to digits[index].
    5. For each c in letters: append c to curr, solve(index + 1), then remove c.
    6. Return the result.

    Time Complexity: O(n * 4^n) - at most 4^n combinations (4 letters per digit
                      at worst), each built and copied in O(n).
    Space Complexity: O(n) - recursion depth and the length of curr (not
                      counting the output).
*/
void solve(string& digits, int index, string& curr, vector<string>& res) {
  // a letter has been chosen for every digit
  if (index == (int)digits.length()) {
    res.push_back(curr);
    return;
  }

  string letters = mp[digits[index]];  // letters on this digit's key
  for (char c : letters) {
    curr.push_back(c);                    // choose c for this position
    solve(digits, index + 1, curr, res);  // fill the next position
    curr.pop_back();                      // undo, then try the next letter
  }
}

vector<string> letterCombinations(string digits) {
  if (digits == "") return {};  // no digits -> no combinations (not [""])
  vector<string> res;
  string curr = "";
  solve(digits, 0, curr, res);
  return res;
}

int main() {
  vector<string> tests = {"23", "", "2"};

  for (string& digits : tests) {
    vector<string> res = letterCombinations(digits);

    cout << "digits = \"" << digits << "\"  ->  [";
    for (size_t i = 0; i < res.size(); ++i) {
      cout << "\"" << res[i] << "\"" << (i + 1 < res.size() ? ", " : "");
    }
    cout << "]" << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: digits = "23"   (answer = ad, ae, af, bd, be, bf, cd, ce, cf)
    ==========================================================================

    Position 0 uses the key 2 = "abc"; position 1 uses the key 3 = "def".
    Each node is the current string curr.

                                  ""                      index 0 (digit 2)
                 'a' /             | 'b'            \ 'c'
                  "a"             "b"               "c"   index 1 (digit 3)
               d/ e| \f         d/ e| \f          d/ e| \f
            "ad" "ae" "af"   "bd" "be" "bf"    "cd" "ce" "cf"   index 2 = n

    Walkthrough of the first calls
    --------------------------------------------------------------------------
    | index | curr | action                                              |
    |-------|------|-----------------------------------------------------|
    | 0     | ""   | letters = "abc"; add 'a' -> "a"                     |
    | 1     | "a"  | letters = "def"; add 'd' -> "ad"                    |
    | 2     | "ad" | index == 2 == length -> SAVE "ad", return           |
    | 1     | "a"  | remove 'd' ... add 'e' -> "ae" -> SAVE "ae"         |
    | 1     | "a"  | add 'f' -> "af" -> SAVE "af"                        |
    | 0     | ""   | remove 'a' ... add 'b' -> "b" -> ... "bd", "be", "bf"|
    | 0     | ""   | add 'c' -> "c" -> ... "cd", "ce", "cf"              |

    RETURN  ->  ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
                (3 * 3 = 9 combinations, in the order the letters appear)

    ==========================================================================
    Edge cases
    ==========================================================================

      empty digits : letterCombinations returns [] before calling solve;
                     without that line the answer would wrongly be [""]
      single digit : "2" -> ["a", "b", "c"], one level of the recursion
      digit 7 or 9 : 4 letters on the key, so the tree is wider there
                     ("79" -> 16 combinations)
      digit 0 or 1 : not valid input (1 has no letters, and mp[] would insert
                     an empty entry); the problem guarantees digits are 2-9
*/
