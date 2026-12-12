#include <bits/stdc++.h>
using namespace std;

// Q: Given a valid postfix expression made of single-character operands
//    (letters / digits) and the operators + - * / ^, convert it to prefix.
//
// Example:
// "AB+CD-*" -> "*+AB-CD"
// "ABC/-"   -> "-A/BC"

/*
    Approach: Stack of Sub-expressions (scan left to right)

    - In postfix the operator comes AFTER its two operands, so scanning from
      the left means both operands of an operator have already been
      converted by the time the operator is reached.
    - Keep a stack of finished prefix sub-expressions. An operand is itself
      a finished sub-expression -> push it as a one-character string.
    - An operator pops two sub-expressions and glues them as
      "op left right" - the operator moves from the back (postfix) to the
      front (prefix). Because the scan is forward, the FIRST one popped is
      the RIGHT operand (it was pushed last); swapping them would break
      - / ^.
    - No brackets, priorities or associativity are needed: the token order
      alone encodes the evaluation order.
    - For a valid expression exactly one string remains: the answer.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack of strings
    2. For i from 0 to n-1:
         a. operand  -> push string(1, s[i])
         b. operator -> right = top, pop; left = top, pop;
                        push op + left + right
    3. Return the stack's only element

    Time Complexity: O(n^2) worst case - each operator builds a new string
                     by copying its two operands, and for a chain like
                     "ABC...++" the copied length grows with every step
    Space Complexity: O(n) - the stack holds at most n strings whose total
                      length is O(n)
*/
string postToPre(string& s) {
  int n = s.length();
  stack<string> stk;

  for (int i = 0; i < n; ++i) {
    char c = s[i];

    if (isalnum(c)) {
      stk.push(string(1, c));
    } else {
      string right = stk.top();
      stk.pop();  // first popped = right operand (pushed last)
      string left = stk.top();
      stk.pop();
      stk.push(c + left + right);  // operator moves to the front
    }
  }

  return stk.top();
}

int main() {
  string s = "AB+CD-*";
  cout << "postfix = " << s << endl;
  cout << "prefix  = " << postToPre(s) << endl;

  s = "ABC/-";
  cout << "\npostfix = " << s << endl;
  cout << "prefix  = " << postToPre(s) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: s = "AB+CD-*"   (n = 7, answer = "*+AB-CD")
    ======================================================================

      index:   0   1   2   3   4   5   6
      char:    A   B   +   C   D   -   *

    Tracked state:
      i    - index, walking from the left
      stk  - finished prefix sub-expressions; written bottom -> top

    Initial state: stk = []

    ----------------------------------------------------------------------
    i = 0, 'A'   operand    push           stk = [A]
    i = 1, 'B'   operand    push           stk = [A, B]
    i = 2, '+'   operator   right = B (top), left = A
                            push "+AB"     stk = [+AB]
    i = 3, 'C'   operand    push           stk = [+AB, C]
    i = 4, 'D'   operand    push           stk = [+AB, C, D]
    i = 5, '-'   operator   right = D, left = C
                            push "-CD"     stk = [+AB, -CD]
    i = 6, '*'   operator   right = -CD, left = +AB
                            push "*+AB-CD" stk = [*+AB-CD]
    ----------------------------------------------------------------------
    RETURN "*+AB-CD"

    ======================================================================
    Summary table
    ======================================================================

    | i | char | action                | stack after       |
    |---|------|-----------------------|-------------------|
    | 0 |  A   | push operand          | [A]               |
    | 1 |  B   | push operand          | [A, B]            |
    | 2 |  +   | combine A, B          | [+AB]             |
    | 3 |  C   | push operand          | [+AB, C]          |
    | 4 |  D   | push operand          | [+AB, C, D]       |
    | 5 |  -   | combine C, D          | [+AB, -CD]        |
    | 6 |  *   | combine +AB, -CD      | [*+AB-CD]         |

    The second main() case, "ABC/-", shows why operand order matters:
      'A' -> [A]; 'B' -> [A, B]; 'C' -> [A, B, C]
      '/' -> right = C, left = B   -> "/BC"     stk = [A, /BC]
      '-' -> right = /BC, left = A -> "-A/BC"
      Swapping left and right would give "-/BCA", i.e. (B/C)-A, a
      different expression, since - and / are not commutative.

    Step count backing the bound:
      there are n/2 + 1 operands and n/2 operators; each operator does one
      pop-pop-push. The loop body runs n times, and the only non-constant
      work is the string concatenation, whose cost is the length of the
      two operands being joined.
*/
