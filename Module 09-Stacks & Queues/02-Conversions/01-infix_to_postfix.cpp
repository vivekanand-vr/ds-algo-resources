#include <bits/stdc++.h>
using namespace std;

// Q: Given an infix expression made of single-character operands (letters /
//    digits), the operators + - * / ^ and parentheses, convert it to postfix
//    (Reverse Polish) notation. '^' is right-associative; the others are
//    left-associative.
//
// Example:
// "a+b*(c^d-e)" -> "abcd^e-*+"
// "a*b+c"       -> "ab*c+"
// "a^b^c"       -> "abc^^"      (right-associative: a^(b^c))

/*
    Approach: Operator Stack (Shunting-Yard)

    - In postfix, operands keep their relative order, so they can be copied
      straight to the output. Only operators need to be delayed until both
      of their operands are written - that is what the stack is for.
    - When a new operator c arrives, any operator on the stack that binds
      at least as tightly has to be applied BEFORE c, so it is popped to
      the output first. Then c waits on the stack.
    - Ties: for left-associative operators (a-b-c = (a-b)-c) an equal-
      priority operator on the stack goes first -> pop while prio(top) >=
      prio(c). For '^' (a^b^c = a^(b^c)) the one already on the stack must
      wait -> pop only while prio(top) > prio(c).
    - '(' is pushed as a barrier: it must never be popped by an operator,
      so it gets the LOWEST priority (0). Giving it the same priority as '+'
      would make "(+" pop the bracket into the output - a bug.
    - ')' pops operators to the output until the matching '(' is found,
      then discards the '('.
    - At the end, the leftover operators are popped in stack order.

    Algorithm Steps
    ----------------
    1. Initialize an empty stack and an empty result string
    2. For each character c of the expression:
         a. operand        -> append to result
         b. '('            -> push
         c. ')'            -> pop to result until '(' is on top, then pop '('
         d. operator       -> pop to result while the top binds tighter
                              (or equal, unless c is '^'); then push c
    3. Pop everything left on the stack into the result
    4. Return result

    Time Complexity: O(n) - each character is pushed once and popped at most
                     once
    Space Complexity: O(n) - the stack (and the result) can hold up to n
                      characters
*/
int prio(char c) {
  if (c == '^') return 3;
  if (c == '*' || c == '/') return 2;
  if (c == '+' || c == '-') return 1;
  return 0;  // '(' - lowest, so it is never popped by an operator
}

string infixToPostfix(string& s) {
  int n = s.length();
  stack<char> stk;
  string res = "";

  for (int i = 0; i < n; ++i) {
    char c = s[i];

    if (isalnum(c)) {
      res.push_back(c);
    } else if (c == '(') {
      stk.push(c);
    } else if (c == ')') {
      while (!stk.empty() && stk.top() != '(') {
        res.push_back(stk.top());
        stk.pop();
      }
      if (!stk.empty()) stk.pop();  // discard the '('
    } else {
      // '^' is right-associative: an equal-priority '^' on the stack must wait
      while (!stk.empty() &&
             (prio(stk.top()) > prio(c) || (prio(stk.top()) == prio(c) && c != '^'))) {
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

  return res;
}

int main() {
  string s = "a+b*(c^d-e)";
  cout << "infix   = " << s << endl;
  cout << "postfix = " << infixToPostfix(s) << endl;

  s = "a*b+c";
  cout << "\ninfix   = " << s << endl;
  cout << "postfix = " << infixToPostfix(s) << endl;

  s = "a^b^c";
  cout << "\ninfix   = " << s << endl;
  cout << "postfix = " << infixToPostfix(s) << endl;

  return 0;
}

/*
    ======================================================================
    DRY RUN: s = "a+b*(c^d-e)"   (n = 11, answer = "abcd^e-*+")
    ======================================================================

    Tracked state:
      c    - current character
      stk  - operator stack; written bottom -> top
      res  - postfix output built so far

    Initial state: stk = [], res = ""

    ----------------------------------------------------------------------
    c = 'a'   operand        res = "a"
    c = '+'   operator       stack empty -> nothing to pop
                             push       stk = [+]
    c = 'b'   operand        res = "ab"
    c = '*'   operator       top '+': prio 1 > 2 ? no, equal ? no
                             push       stk = [+, *]
    c = '('   open bracket   push       stk = [+, *, (]
    c = 'c'   operand        res = "abc"
    c = '^'   operator       top '(': prio 0 > 3 ? no
                             push       stk = [+, *, (, ^]
    c = 'd'   operand        res = "abcd"
    c = '-'   operator       top '^': prio 3 > 1 -> pop   res = "abcd^"
                             top '(': prio 0 > 1 ? no -> stop
                             push       stk = [+, *, (, -]
    c = 'e'   operand        res = "abcd^e"
    c = ')'   close bracket  top '-' != '(' -> pop       res = "abcd^e-"
                             top '(' -> pop and discard  stk = [+, *]
    ----------------------------------------------------------------------
    End of input: pop '*' -> res = "abcd^e-*"
                  pop '+' -> res = "abcd^e-*+"

    RETURN "abcd^e-*+"

    ======================================================================
    Summary table
    ======================================================================

    | c | action                     | stack after   | res after   |
    |---|----------------------------|---------------|-------------|
    | a | output                     | []            | a           |
    | + | push                       | [+]           | a           |
    | b | output                     | [+]           | ab          |
    | * | push (2 > 1, no pop)       | [+, *]        | ab          |
    | ( | push                       | [+, *, (]     | ab          |
    | c | output                     | [+, *, (]     | abc         |
    | ^ | push (barrier below)       | [+, *, (, ^]  | abc         |
    | d | output                     | [+, *, (, ^]  | abcd        |
    | - | pop ^, push -              | [+, *, (, -]  | abcd^       |
    | e | output                     | [+, *, (, -]  | abcd^e      |
    | ) | pop -, discard (           | [+, *]        | abcd^e-     |
    | - | end: pop *, pop +          | []            | abcd^e-*+   |

    The third main() case, "a^b^c", shows the associativity rule:
      a        -> res = "a"
      ^        -> push                          stk = [^]
      b        -> res = "ab"
      ^        -> top '^': prio 3 > 3 ? no; equal but c is '^' -> do NOT pop
                  push                          stk = [^, ^]
      c        -> res = "abc"
      end      -> pop ^, pop ^                  res = "abc^^"
      For a left-associative operator (a-b-c) the equal-priority top WOULD
      be popped, giving "ab-c-" = (a-b)-c.

    Step count backing O(n):
      each character is pushed at most once and popped at most once, so the
      total number of pops across the whole run is at most n - even though
      a single ')' or low-priority operator can pop several in one go.
*/
