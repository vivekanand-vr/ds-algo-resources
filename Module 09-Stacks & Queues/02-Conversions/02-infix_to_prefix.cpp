#include <bits/stdc++.h>
using namespace std;

// Q: Given an infix expression made of single-character operands (letters /
//    digits), the operators + - * / ^ and parentheses, convert it to prefix
//    (Polish) notation. '^' is right-associative; the others are
//    left-associative.
//
// Example:
// "a+b*(c^d-e)" -> "+a*b-^cde"
// "a-b-c"       -> "--abc"      (left-associative: (a-b)-c)
// "a^b^c"       -> "^a^bc"      (right-associative: a^(b^c))

/*
    Approach: Reverse + Operator Stack + Reverse (Shunting-Yard, mirrored)

    - A prefix expression is the mirror image of a postfix one: if you read
      infix from the RIGHT, the operators come out in the order prefix needs
      them, just back to front. So: reverse the input, run the postfix
      algorithm, reverse the output.
    - Reversing turns every '(' into ')' and vice versa, so the brackets
      must be SWAPPED while reading, otherwise the closing bracket would be
      seen first and the expression falls apart.
    - Associativity flips with the direction of reading. Postfix pops an
      equal-priority operator off the stack (left-associative goes first).
      On the reversed string the roles swap: an equal-priority operator on
      the stack must WAIT, so pop only while prio(top) > prio(c) - and the
      right-associative '^' is the one that pops on equal: prio(top) >=
      prio(c).
        Check with "a-b-c": reversed "c-b-a". Equal '-' does not pop, so the
        output "cba--", reversed "--abc" = (a-b)-c. Popping on
        equal would give "-a-bc" = a-(b-c), which is wrong.
    - '(' has the lowest priority (0) so an operator never pops it.

    Algorithm Steps
    ----------------
    1. Make a reversed copy of the expression (leave the input untouched)
    2. Initialize an empty stack and an empty result string
    3. For each character c of the reversed copy:
         a. operand            -> append to result
         b. ')' (original '(') -> push '('
         c. '(' (original ')') -> pop to result until '(' is on top, then
                                  pop the '('
         d. operator           -> pop to result while the top binds tighter
                                  (or equal, only when c is '^'); push c
    4. Pop everything left on the stack into the result
    5. Reverse the result and return it

    Time Complexity: O(n) - two reversals plus one pass; each character is
                     pushed once and popped at most once
    Space Complexity: O(n) - the reversed copy, the stack and the result
*/
int prio(char c) {
  if (c == '^') return 3;
  if (c == '*' || c == '/') return 2;
  if (c == '+' || c == '-') return 1;
  return 0;  // '(' - lowest, so it is never popped by an operator
}

string infixToPrefix(string& s) {
  string rev(s.rbegin(), s.rend());  // copy: do not mutate the caller's string
  int n = rev.length();
  stack<char> stk;
  string res = "";

  for (int i = 0; i < n; ++i) {
    char c = rev[i];

    if (isalnum(c)) {
      res.push_back(c);
    } else if (c == ')') {  // was '(' in the original -> opens a group
      stk.push('(');
    } else if (c == '(') {  // was ')' in the original -> closes a group
      while (!stk.empty() && stk.top() != '(') {
        res.push_back(stk.top());
        stk.pop();
      }
      if (!stk.empty()) stk.pop();  // discard the '('
    } else {
      // mirrored associativity: equal priority pops only for '^'
      while (!stk.empty() &&
             (prio(stk.top()) > prio(c) || (prio(stk.top()) == prio(c) && c == '^'))) {
        res.push_back(stk.top());
        stk.pop();
      }
      stk.push(c);
    }
  }

  while (!stk.empty()) {
    res.push_back(stk.top());
    stk.pop();
  }

  reverse(res.begin(), res.end());
  return res;
}

int main() {
  string s = "a+b*(c^d-e)";
  cout << "infix  = " << s << endl;
  cout << "prefix = " << infixToPrefix(s) << endl;

  s = "a-b-c";
  cout << "\ninfix  = " << s << endl;
  cout << "prefix = " << infixToPrefix(s) << endl;

  s = "a^b^c";
  cout << "\ninfix  = " << s << endl;
  cout << "prefix = " << infixToPrefix(s) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: s = "a+b*(c^d-e)"   (n = 11, answer = "+a*b-^cde")
    ======================================================================

    Reversed copy: ")e-d^c(*b+a"
    (read the brackets swapped: ')' opens, '(' closes -> "(e-d^c)*b+a")

    Tracked state:
      c    - current character of the reversed copy
      stk  - operator stack; written bottom -> top
      res  - output built so far (still in reversed order)

    Initial state: stk = [], res = ""

    ----------------------------------------------------------------------
    c = ')'   opens group    push '('      stk = [(]
    c = 'e'   operand        res = "e"
    c = '-'   operator       top '(': prio 0 > 1 ? no
                             push          stk = [(, -]
    c = 'd'   operand        res = "ed"
    c = '^'   operator       top '-': prio 1 > 3 ? no
                             push          stk = [(, -, ^]
    c = 'c'   operand        res = "edc"
    c = '('   closes group   pop ^          res = "edc^"
                             pop -          res = "edc^-"
                             pop '(' and discard   stk = []
    c = '*'   operator       stack empty -> push   stk = [*]
    c = 'b'   operand        res = "edc^-b"
    c = '+'   operator       top '*': prio 2 > 1 -> pop   res = "edc^-b*"
                             push          stk = [+]
    c = 'a'   operand        res = "edc^-b*a"
    ----------------------------------------------------------------------
    End of input: pop '+' -> res = "edc^-b*a+"

    Reverse res -> "+a*b-^cde"

    RETURN "+a*b-^cde"

    ======================================================================
    Summary table
    ======================================================================

    | c | action                  | stack after   | res after   |
    |---|-------------------------|---------------|-------------|
    | ) | push '(' (swapped)      | [(]           |             |
    | e | output                  | [(]           | e           |
    | - | push                    | [(, -]        | e           |
    | d | output                  | [(, -]        | ed          |
    | ^ | push                    | [(, -, ^]     | ed          |
    | c | output                  | [(, -, ^]     | edc         |
    | ( | pop ^, pop -, drop '('  | []            | edc^-       |
    | * | push                    | [*]           | edc^-       |
    | b | output                  | [*]           | edc^-b      |
    | + | pop *, push +           | [+]           | edc^-b*     |
    | a | output                  | [+]           | edc^-b*a    |
    | - | end: pop +              | []            | edc^-b*a+   |
      (final reverse -> "+a*b-^cde")

    The second main() case, "a-b-c", shows the associativity rule.
    Reversed: "c-b-a"
      c        -> res = "c"
      -        -> push                         stk = [-]
      b        -> res = "cb"
      -        -> top '-': prio 1 > 1 ? no; equal but c is not '^' -> do NOT pop
                  push                         stk = [-, -]
      a        -> res = "cba"
      end      -> pop -, pop -                 res = "cba--"
      reverse  -> "--abc" = (a-b)-c   (correct)
    With the postfix rule (pop on equal) it would be "c b - a -" ->
    reversed "-a-bc" = a-(b-c), which is the wrong grouping.

    The third case, "a^b^c": reversed "c^b^a"
      c -> "c";  ^ -> push;  b -> "cb"
      ^ -> top '^': equal and c is '^' -> pop   res = "cb^"; push
      a -> "cb^a";  end: pop ^ -> "cb^a^"
      reverse -> "^a^bc" = a^(b^c)   (correct)

    Step count backing O(n):
      each character is pushed at most once and popped at most once, so
      the total number of pops across the whole run is at most n - even
      though a single ')' or low-priority operator can pop several at once.
*/
