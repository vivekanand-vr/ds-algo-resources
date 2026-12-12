#include <bits/stdc++.h>
using namespace std;

// Q: Given a valid prefix expression made of single-character operands
//    (letters / digits) and the operators + - * / ^, convert it to a fully
//    parenthesised infix expression.
//
// Example:
// "*+AB-CD" -> "((A+B)*(C-D))"
// "-A/BC"   -> "(A-(B/C))"

/*
    Approach: Stack of Sub-expressions (scan right to left)

    - In prefix the operator comes BEFORE its two operands, so scanning from
      the right means both operands of an operator have already been seen
      (and already turned into infix strings) by the time the operator is
      reached.
    - Keep a stack of finished infix sub-expressions. An operand is itself a
      finished sub-expression -> push it as a one-character string.
    - An operator takes the two most recent sub-expressions off the stack
      and glues them into "(left op right)". Because the scan is reversed,
      the FIRST one popped is the LEFT operand and the second is the right
      one - swapping them would break - and / ^.
    - Wrapping every result in parentheses removes any need for priority or
      associativity rules; the nesting already records the evaluation order.
    - For a valid expression exactly one string remains: the answer.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack of strings
    2. For i from n-1 down to 0:
         a. operand  -> push string(1, s[i])
         b. operator -> left = top, pop; right = top, pop;
                        push "(" + left + op + right + ")"
    3. Return the stack's only element

    Time Complexity: O(n^2) worst case - each operator builds a new string
                     by copying its two operands, and for a chain like
                     "+A+B+C..." the copied length grows with every step
                     (O(n) work per operator, O(n) operators)
    Space Complexity: O(n) - the stack holds at most n strings whose total
                      length is O(n) (the final answer has 3n/2 characters
                      counting parentheses)
*/
string preToInfix(string& s) {
  int n = s.length();
  stack<string> stk;

  for (int i = n - 1; i >= 0; --i) {
    char c = s[i];

    if (isalnum(c)) {
      stk.push(string(1, c));  // NOT to_string(c): that would give the ASCII number
    } else {
      string left = stk.top();
      stk.pop();  // first popped = left operand (scan is reversed)
      string right = stk.top();
      stk.pop();
      stk.push("(" + left + c + right + ")");
    }
  }

  return stk.top();
}

int main() {
  string s = "*+AB-CD";
  cout << "prefix = " << s << endl;
  cout << "infix  = " << preToInfix(s) << endl;

  s = "-A/BC";
  cout << "\nprefix = " << s << endl;
  cout << "infix  = " << preToInfix(s) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: s = "*+AB-CD"   (n = 7, answer = "((A+B)*(C-D))")
    ======================================================================

      index:   0   1   2   3   4   5   6
      char:    *   +   A   B   -   C   D

    Tracked state:
      i    - index, walking from the right
      stk  - finished infix sub-expressions; written bottom -> top

    Initial state: stk = []

    ----------------------------------------------------------------------
    i = 6, 'D'   operand    push           stk = [D]
    i = 5, 'C'   operand    push           stk = [D, C]
    i = 4, '-'   operator   left  = C (top), right = D
                            push "(C-D)"   stk = [(C-D)]
    i = 3, 'B'   operand    push           stk = [(C-D), B]
    i = 2, 'A'   operand    push           stk = [(C-D), B, A]
    i = 1, '+'   operator   left  = A, right = B
                            push "(A+B)"   stk = [(C-D), (A+B)]
    i = 0, '*'   operator   left  = (A+B), right = (C-D)
                            push "((A+B)*(C-D))"
                            stk = [((A+B)*(C-D))]
    ----------------------------------------------------------------------
    RETURN "((A+B)*(C-D))"

    ======================================================================
    Summary table
    ======================================================================

    | i | char | action                  | stack after          |
    |---|------|-------------------------|----------------------|
    | 6 |  D   | push operand            | [D]                  |
    | 5 |  C   | push operand            | [D, C]               |
    | 4 |  -   | combine C, D            | [(C-D)]              |
    | 3 |  B   | push operand            | [(C-D), B]           |
    | 2 |  A   | push operand            | [(C-D), B, A]        |
    | 1 |  +   | combine A, B            | [(C-D), (A+B)]       |
    | 0 |  *   | combine (A+B), (C-D)    | [((A+B)*(C-D))]      |

    The second main() case, "-A/BC", shows why operand order matters:
      'C' -> [C]; 'B' -> [C, B]
      '/' -> left = B, right = C  -> "(B/C)"     stk = [(B/C)]
      'A' -> [(B/C), A]
      '-' -> left = A, right = (B/C) -> "(A-(B/C))"
      Had left/right been swapped, the result would be "((B/C)-A)" - a
      different expression, since - and / are not commutative.

    Step count backing the bound:
      there are n/2 + 1 operands and n/2 operators; each operator does one
      pop-pop-push. The loop body runs n times, and the only non-constant
      work is the string concatenation, whose cost is the length of the
      two operands being joined.
*/
