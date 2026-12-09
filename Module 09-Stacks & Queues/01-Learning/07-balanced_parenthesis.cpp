#include <bits/stdc++.h>
using namespace std;

// Q: Given a string s containing just the characters '(', ')', '{', '}', '['
//    and ']', determine if the input string is valid. A string is valid if:
//   1. Open brackets are closed by the same type of brackets.
//   2. Open brackets are closed in the correct order.
//   3. Every close bracket has a corresponding open bracket of the same type.
//
// Example 1:
// Input: s = "()[]{}"
// Output: true
//
// Example 2:
// Input: s = "{[()]}"
// Output: true
//
// Example 3:
// Input: s = "([)]"
// Output: false   ('[' is still open when ')' arrives)
//
// Example 4:
// Input: s = "(("
// Output: false   (brackets left open at the end)

/*
    Approach: Stack of open brackets

    - Brackets must close in the REVERSE order they were opened: in "{[(",
      the '(' opened last, so it must close first. "Most recent unclosed
      thing goes first" is exactly what a stack gives (LIFO).
    - Scan left to right:
        - Open bracket: push it - it is now the most recent unclosed one.
        - Close bracket: it must close the most recent open bracket, i.e. the
          top of the stack. If the stack is empty, there is nothing to close
          -> invalid. If the top is a different type ("([)]": ')' arrives
          while '[' is on top) -> invalid. Otherwise they match, so pop.
    - At the end, any bracket still on the stack was never closed ("((")
      -> valid only if the stack is empty.
    - matches(open, close) keeps the type check readable instead of one long
      chain of && / || conditions.
    - Alternative (not applied here): on an open bracket, push its EXPECTED
      closing bracket instead ('(' -> ')'). Then a close bracket is valid
      iff it equals stk.top(), so no matches() helper is needed. Also, an
      odd-length string can return false immediately, since brackets come
      in pairs.

    Algorithm Steps
    ----------------
    1. Create an empty stack<char> stk.
    2. For each character c in s:
       a. If c is '(', '{' or '[': push c.
       b. Else (a closing bracket):
          - if stk is empty, return false;
          - if matches(stk.top(), c) is false, return false;
          - otherwise pop.
    3. Return stk.empty().

    Time Complexity: O(n) - each character is pushed and popped at most once.
    Space Complexity: O(n) - worst case, every character is an open bracket
                       and sits on the stack (e.g. "(((((").
*/

// true if `close` is the closing bracket of the same type as `open`
bool matches(char open, char close) {
  return (open == '(' && close == ')') || (open == '{' && close == '}') ||
         (open == '[' && close == ']');
}

bool isValid(const string& s) {
  stack<char> stk;  // open brackets that are not closed yet

  for (char c : s) {
    if (c == '(' || c == '{' || c == '[') {
      stk.push(c);
    } else {
      if (stk.empty()) return false;             // nothing to close
      if (!matches(stk.top(), c)) return false;  // wrong type / order
      stk.pop();                                 // matched pair, done
    }
  }

  return stk.empty();  // leftovers were never closed
}

int main() {
  vector<string> tests = {"()[]{}", "{[()]}", "([)]", "((", ")(", ""};

  for (const string& s : tests) {
    cout << "\"" << s << "\" -> " << (isValid(s) ? "true" : "false") << endl;
  }
  // "()[]{}" -> true
  // "{[()]}" -> true
  // "([)]"   -> false
  // "(("     -> false
  // ")("     -> false
  // ""       -> true
  return 0;
}

/*
    ==========================================================================
    DRY RUN 1: s = "{[()]}"   (valid, nested)
    ==========================================================================

    Tracked state:
      c   - current character
      stk - open brackets, written bottom -> top (last item = top)

    | step | c   | action                               | stk after     |
    |------|-----|--------------------------------------|---------------|
    |  1   | '{' | open -> push                         | {             |
    |  2   | '[' | open -> push                         | { [           |
    |  3   | '(' | open -> push                         | { [ (         |
    |  4   | ')' | top '(' matches ')' -> pop           | { [           |
    |  5   | ']' | top '[' matches ']' -> pop           | {             |
    |  6   | '}' | top '{' matches '}' -> pop           | (empty)       |
    | end  |     | stack empty -> return true           |               |

    ==========================================================================
    DRY RUN 2: s = "([)]"   (right counts, wrong order)
    ==========================================================================

    | step | c   | action                               | stk after     |
    |------|-----|--------------------------------------|---------------|
    |  1   | '(' | open -> push                         | (             |
    |  2   | '[' | open -> push                         | ( [           |
    |  3   | ')' | top '[' does NOT match ')'           | ( [           |
    |      |     | -> return false                      |               |

    ==========================================================================
    DRY RUN 3: s = "(("   (never closed)
    ==========================================================================

    | step | c   | action                               | stk after     |
    |------|-----|--------------------------------------|---------------|
    |  1   | '(' | open -> push                         | (             |
    |  2   | '(' | open -> push                         | ( (           |
    | end  |     | stack NOT empty -> return false      | ( (           |

    The three runs cover the three ways to fail: a close bracket of the wrong
    type (run 2), a close bracket with nothing open (")(" fails at step 1 on
    the empty check), and open brackets left over (run 3). Only when every
    close bracket matched the top AND the stack ended empty is it valid.
    Counting brackets alone would wrongly accept "([)]" - the stack is what
    checks the ORDER.
*/
