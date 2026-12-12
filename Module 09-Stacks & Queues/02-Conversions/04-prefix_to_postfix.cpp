#include <bits/stdc++.h>
using namespace std;

// Q: Given a valid prefix expression made of single-character operands
//    (letters / digits) and the operators + - * / ^, convert it to postfix.
//
// Example:
// "*+AB-CD" -> "AB+CD-*"
// "-A/BC"   -> "ABC/-"

/*
    Approach: Stack of Sub-expressions (scan right to left)

    - Same skeleton as prefix -> infix: scanning prefix from the right, both
      operands of an operator have already been converted by the time the
      operator is reached.
    - Keep a stack of finished postfix sub-expressions. An operand is itself
      a finished sub-expression -> push it as a one-character string.
    - An operator pops two sub-expressions and glues them as
      "left right op" - the operator moves from the front (prefix) to the
      back (postfix). Because the scan is reversed, the FIRST one popped is
      the LEFT operand; swapping them would break - / ^.
    - No brackets, priorities or associativity are needed: prefix and
      postfix both encode the evaluation order in the token order alone.
    - For a valid expression exactly one string remains: the answer.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack of strings
    2. For i from n-1 down to 0:
         a. operand  -> push string(1, s[i])
         b. operator -> left = top, pop; right = top, pop;
                        push left + right + op
    3. Return the stack's only element

    Time Complexity: O(n^2) worst case - each operator builds a new string
                     by copying its two operands, and for a chain like
                     "+A+B+C..." the copied length grows with every step
    Space Complexity: O(n) - the stack holds at most n strings whose total
                      length is O(n)
*/
string preToPost(string& s) {
  int n = s.length();
  stack<string> stk;

  for (int i = n - 1; i >= 0; --i) {
    char c = s[i];

    if (isalnum(c)) {
      stk.push(string(1, c));
    } else {
      string left = stk.top();
      stk.pop();  // first popped = left operand (scan is reversed)
      string right = stk.top();
      stk.pop();
      stk.push(left + right + c);  // operator moves to the back
    }
  }

  return stk.top();
}

int main() {
  string s = "*+AB-CD";
  cout << "prefix  = " << s << endl;
  cout << "postfix = " << preToPost(s) << endl;

  s = "-A/BC";
  cout << "\nprefix  = " << s << endl;
  cout << "postfix = " << preToPost(s) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: s = "*+AB-CD"   (n = 7, answer = "AB+CD-*")
    ======================================================================

      index:   0   1   2   3   4   5   6
      char:    *   +   A   B   -   C   D

    Tracked state:
      i    - index, walking from the right
      stk  - finished postfix sub-expressions; written bottom -> top

    Initial state: stk = []

    ----------------------------------------------------------------------
    i = 6, 'D'   operand    push           stk = [D]
    i = 5, 'C'   operand    push           stk = [D, C]
    i = 4, '-'   operator   left = C (top), right = D
                            push "CD-"     stk = [CD-]
    i = 3, 'B'   operand    push           stk = [CD-, B]
    i = 2, 'A'   operand    push           stk = [CD-, B, A]
    i = 1, '+'   operator   left = A, right = B
                            push "AB+"     stk = [CD-, AB+]
    i = 0, '*'   operator   left = AB+, right = CD-
                            push "AB+CD-*" stk = [AB+CD-*]
    ----------------------------------------------------------------------
    RETURN "AB+CD-*"

    ======================================================================
    Summary table
    ======================================================================

    | i | char | action                | stack after       |
    |---|------|-----------------------|-------------------|
    | 6 |  D   | push operand          | [D]               |
    | 5 |  C   | push operand          | [D, C]            |
    | 4 |  -   | combine C, D          | [CD-]             |
    | 3 |  B   | push operand          | [CD-, B]          |
    | 2 |  A   | push operand          | [CD-, B, A]       |
    | 1 |  +   | combine A, B          | [CD-, AB+]        |
    | 0 |  *   | combine AB+, CD-      | [AB+CD-*]         |

    The second main() case, "-A/BC", shows why operand order matters:
      'C' -> [C]; 'B' -> [C, B]
      '/' -> left = B, right = C   -> "BC/"     stk = [BC/]
      'A' -> [BC/, A]
      '-' -> left = A, right = BC/ -> "ABC/-"
      Swapping left and right would give "BC/A-", i.e. (B/C)-A, a
      different expression, since - and / are not commutative.

    Step count backing the bound:
      there are n/2 + 1 operands and n/2 operators; each operator does one
      pop-pop-push. The loop body runs n times, and the only non-constant
      work is the string concatenation, whose cost is the length of the
      two operands being joined.
*/
