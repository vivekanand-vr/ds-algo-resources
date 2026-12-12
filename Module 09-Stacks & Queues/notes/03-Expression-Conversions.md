# Infix, Prefix & Postfix — Expression Conversions

> Infix needs brackets and priority rules to be unambiguous. Prefix and postfix do not — the **token order alone** encodes the evaluation order. Every conversion in this note is one stack pass.

---

## Table of Contents

1. [The Three Notations](#1-the-three-notations)
2. [The Conversion Map — Which Algorithm for Which Direction](#2-the-conversion-map--which-algorithm-for-which-direction)
3. [Family A — Operator Stack (Shunting-Yard)](#3-family-a--operator-stack-shunting-yard)
4. [Infix → Postfix](#4-infix--postfix)
5. [Infix → Prefix](#5-infix--prefix)
6. [Family B — Stack of Sub-expressions](#6-family-b--stack-of-sub-expressions)
7. [The Four Sub-expression Conversions](#7-the-four-sub-expression-conversions)
8. [Worked Examples](#8-worked-examples)
9. [Common Pitfalls](#9-common-pitfalls)
10. [Related Problems in This Module](#10-related-problems-in-this-module)

---

## 1. The Three Notations

For operands `A`, `B` and operator `+`:

| Notation | Form | Operator position |
| --- | --- | --- |
| Infix | `A + B` | between |
| Prefix (Polish) | `+ A B` | before |
| Postfix (Reverse Polish) | `A B +` | after |

Larger example — the same expression in all three:

```
infix    a + b * (c ^ d - e)
prefix   + a * b - ^ c d e
postfix  a b c d ^ e - * +
```

In prefix and postfix, **operand order never changes** relative to infix — only the operators move. That is why no brackets are needed: the position of an operator already says which two things it combines.

**Operators and associativity used here**

| Operator | Priority | Associativity |
| --- | --- | --- |
| `^` | 3 | **right** — `a^b^c = a^(b^c)` |
| `*` `/` | 2 | left |
| `+` `-` | 1 | left |
| `(` | 0 | barrier (lowest, never popped by an operator) |

---

## 2. The Conversion Map — Which Algorithm for Which Direction

There are six directions, and only **two algorithms**:

```
Family A  (operator stack)           infix  -->  postfix
                                     infix  -->  prefix

Family B  (sub-expression stack)     postfix -->  infix      prefix -->  infix
                                     postfix -->  prefix     prefix -->  postfix
```

Concretely: **infix → postfix/prefix** use Family A; **postfix/prefix → infix** and **postfix ↔ prefix** use Family B.

| Conversion | Algorithm | Scan direction | File |
| --- | --- | --- | --- |
| Infix → Postfix | Operator stack | left → right | [01](../02-Conversions/01-infix_to_postfix.cpp) |
| Infix → Prefix | Operator stack on the **reversed** input | right → left | [02](../02-Conversions/02-infix_to_prefix.cpp) |
| Prefix → Infix | Sub-expression stack | right → left | [03](../02-Conversions/03-prefix_to_infix.cpp) |
| Prefix → Postfix | Sub-expression stack | right → left | [04](../02-Conversions/04-prefix_to_postfix.cpp) |
| Postfix → Prefix | Sub-expression stack | left → right | [05](../02-Conversions/05-postfix_to_prefix.cpp) |
| Postfix → Infix | Sub-expression stack | left → right | [06](../02-Conversions/06-postfix_to_infix.cpp) |

Rule of thumb: **infix input ⇒ operator stack (it must resolve priority and brackets). Prefix/postfix input ⇒ sub-expression stack (no priority to resolve).**

---

## 3. Family A — Operator Stack (Shunting-Yard)

Operands keep their relative order, so they are copied **straight to the output**. Only operators need to be delayed until both of their operands have been written — that is the stack's job.

When an operator `c` arrives, any operator already on the stack that binds **at least as tightly** must be applied *before* `c`, so pop it to the output first. Then `c` waits on the stack.

```
          input                     stack (operators only)         output
   a + b * c                         
   a          -> operand                                           a
   +          -> push                +                             a
   b          -> operand             +                             a b
   *          -> 2 > 1: no pop       + *                           a b
   c          -> operand             + *                           a b c
   end        -> pop all             (empty)                       a b c * +
```

`*` stays above `+` on the stack precisely because it binds tighter, so it comes off first.

### 3.1 Brackets

- `(` → push (a **barrier**; priority 0 so no operator ever pops it).
- `)` → pop operators to the output until `(` is on top, then discard the `(`.

### 3.2 Associativity — the tie rule

What happens when the stack top has **equal** priority?

| Operator being read | Equal-priority top on the stack | Why |
| --- | --- | --- |
| left-associative (`-`, `/`, `+`, `*`) | **pop it** | `a-b-c` must group as `(a-b)-c`, so the left `-` is applied first |
| right-associative (`^`) | **leave it** | `a^b^c` groups as `a^(b^c)`, so the left `^` must wait |

So for **postfix**, the pop condition is:

```
pop while  prio(top) > prio(c)   OR   ( prio(top) == prio(c)  AND  c != '^' )
```

---

## 4. Infix → Postfix

```cpp
int prio(char c) {
    if (c == '^') return 3;
    if (c == '*' || c == '/') return 2;
    if (c == '+' || c == '-') return 1;
    return 0;                                  // '(' - lowest
}

string infixToPostfix(string& s) {
    stack<char> stk;
    string res;
    for (char c : s) {
        if (isalnum(c))      res.push_back(c);
        else if (c == '(')   stk.push(c);
        else if (c == ')') {
            while (!stk.empty() && stk.top() != '(') { res.push_back(stk.top()); stk.pop(); }
            if (!stk.empty()) stk.pop();       // discard '('
        } else {
            while (!stk.empty() &&
                   (prio(stk.top()) > prio(c) || (prio(stk.top()) == prio(c) && c != '^'))) {
                res.push_back(stk.top()); stk.pop();
            }
            stk.push(c);
        }
    }
    while (!stk.empty()) { res.push_back(stk.top()); stk.pop(); }
    return res;
}
```

> **Why `(` must have priority 0.** If it shared priority 1 with `+` and `-`, then for `a*(b+c)` the `+` would see `(` on top with equal priority and pop the bracket into the output. A priority-0 barrier is never popped by an operator.

Time **O(n)** — every character is pushed once and popped at most once. Space **O(n)**.

→ [01-infix_to_postfix.cpp](../02-Conversions/01-infix_to_postfix.cpp)

---

## 5. Infix → Prefix

A prefix expression is the **mirror** of a postfix one: read the infix from the *right* and the operators come out in the order prefix needs, just back to front. So:

```
reverse the input  ->  run the postfix algorithm (with two modifications)  ->  reverse the output
```

The two modifications:

1. **Swap the brackets.** Reversing turns every `(` into `)` and vice versa. While reading the reversed string, treat `)` as the **opener** and `(` as the **closer**. Without this the closer is seen first and the expression falls apart.
2. **Mirror the tie rule.** Reading right to left flips associativity. Now an equal-priority operator on the stack must **wait**, and only `^` pops on equal:

```
pop while  prio(top) > prio(c)   OR   ( prio(top) == prio(c)  AND  c == '^' )
```

### Why the tie rule flips — check with `a-b-c`

| Rule | Reversed `c-b-a` → output | Reversed back | Meaning |
| --- | --- | --- | --- |
| Postfix rule (pop on equal) | `c b - a -` | `-a-bc` | `a-(b-c)` ✗ wrong |
| Mirrored rule (no pop on equal) | `c b a - -` | `--abc` | `(a-b)-c` ✓ correct |

```cpp
string infixToPrefix(string& s) {
    string rev(s.rbegin(), s.rend());          // copy - do not mutate the caller's string
    stack<char> stk;
    string res;
    for (char c : rev) {
        if (isalnum(c))        res.push_back(c);
        else if (c == ')')     stk.push('(');  // was '(' originally -> opens a group
        else if (c == '(') {                   // was ')' originally -> closes a group
            while (!stk.empty() && stk.top() != '(') { res.push_back(stk.top()); stk.pop(); }
            if (!stk.empty()) stk.pop();
        } else {
            while (!stk.empty() &&
                   (prio(stk.top()) > prio(c) || (prio(stk.top()) == prio(c) && c == '^'))) {
                res.push_back(stk.top()); stk.pop();
            }
            stk.push(c);
        }
    }
    while (!stk.empty()) { res.push_back(stk.top()); stk.pop(); }
    reverse(res.begin(), res.end());
    return res;
}
```

Time **O(n)**, space **O(n)**.

→ [02-infix_to_prefix.cpp](../02-Conversions/02-infix_to_prefix.cpp)

---

## 6. Family B — Stack of Sub-expressions

When the input is already prefix or postfix there is **no priority or associativity to resolve**. Instead keep a stack of **finished sub-expressions (as strings)**:

- **Operand** → it is already a finished sub-expression. Push `string(1, c)`.
- **Operator** → it needs exactly **two** finished sub-expressions. Pop both, glue them together with the operator in the target position, push the result.
- At the end, exactly one string remains — the answer.

```
Reading direction decides which pop is "left":

  scan LEFT -> RIGHT  (postfix input):   first pop  = RIGHT operand   (pushed last)
  scan RIGHT -> LEFT  (prefix input):    first pop  = LEFT  operand   (pushed last in the reversed scan)
```

> **Why the direction matters.** In postfix the operands precede the operator, so scan forward; the right operand was pushed most recently. In prefix the operands *follow* the operator, so scan backward; now the left operand was the most recently pushed. Swapping left and right breaks `-`, `/`, `^` (not commutative).

---

## 7. The Four Sub-expression Conversions

Same loop, four different "glue" lines:

| Conversion | Scan | First pop | Second pop | Glue |
| --- | --- | --- | --- | --- |
| Prefix → Infix | right → left | `left` | `right` | `"(" + left + op + right + ")"` |
| Prefix → Postfix | right → left | `left` | `right` | `left + right + op` |
| Postfix → Prefix | left → right | `right` | `left` | `op + left + right` |
| Postfix → Infix | left → right | `right` | `left` | `"(" + left + op + right + ")"` |

```cpp
// Postfix -> Infix, as the representative of the family
string postToInfix(string& s) {
    stack<string> stk;
    for (char c : s) {
        if (isalnum(c)) stk.push(string(1, c));       // NOT to_string(c): that gives the ASCII number
        else {
            string right = stk.top(); stk.pop();      // first popped = right operand
            string left  = stk.top(); stk.pop();
            stk.push("(" + left + c + right + ")");
        }
    }
    return stk.top();
}
```

Infix outputs are **fully parenthesised** — the nesting already records the evaluation order, so no priority rules are needed (and the output is correct if not minimal).

### Complexity

**Time O(n²) worst case**, not O(n): every operator builds a new string by copying its two operands, and on a chain like `+A+B+C...` the copied length grows with every step. **Space O(n)**.

→ [03-prefix_to_infix.cpp](../02-Conversions/03-prefix_to_infix.cpp) · [04-prefix_to_postfix.cpp](../02-Conversions/04-prefix_to_postfix.cpp) · [05-postfix_to_prefix.cpp](../02-Conversions/05-postfix_to_prefix.cpp) · [06-postfix_to_infix.cpp](../02-Conversions/06-postfix_to_infix.cpp)

---

## 8. Worked Examples

### 8.1 Infix → Postfix — `a+b*(c^d-e)`

| c | action | stack after | output after |
| --- | --- | --- | --- |
| a | operand | `[]` | `a` |
| + | push | `[+]` | `a` |
| b | operand | `[+]` | `ab` |
| * | 2 > 1, no pop; push | `[+ *]` | `ab` |
| ( | push | `[+ * (]` | `ab` |
| c | operand | `[+ * (]` | `abc` |
| ^ | top `(` has priority 0; push | `[+ * ( ^]` | `abc` |
| d | operand | `[+ * ( ^]` | `abcd` |
| - | pop `^` (3 > 1); stop at `(`; push `-` | `[+ * ( -]` | `abcd^` |
| e | operand | `[+ * ( -]` | `abcd^e` |
| ) | pop `-`, discard `(` | `[+ *]` | `abcd^e-` |
| end | pop `*`, pop `+` | `[]` | `abcd^e-*+` |

**Answer: `abcd^e-*+`.**

### 8.2 Associativity — `a^b^c` → `abc^^` vs `a-b-c` → `ab-c-`

For `a^b^c`, the second `^` sees `^` on top with equal priority — but it is right-associative, so it **does not** pop and stacks above: output `abc` then `^ ^` → **`abc^^`**.

For `a-b-c`, the second `-` sees `-` on top with equal priority and `-` is left-associative, so it **does** pop: output `ab-` then `c` then `-` → **`ab-c-`**.

### 8.3 Prefix → Postfix — `*+AB-CD`

Scanning right to left, `left` is the first pop:

| i | char | action | stack after |
| --- | --- | --- | --- |
| 6 | D | push | `[D]` |
| 5 | C | push | `[D, C]` |
| 4 | − | left=C, right=D → `CD-` | `[CD-]` |
| 3 | B | push | `[CD-, B]` |
| 2 | A | push | `[CD-, B, A]` |
| 1 | + | left=A, right=B → `AB+` | `[CD-, AB+]` |
| 0 | * | left=`AB+`, right=`CD-` → `AB+CD-*` | `[AB+CD-*]` |

**Answer: `AB+CD-*`.**

### 8.4 Why operand order matters — `-A/BC`

Prefix → Infix, scanning right to left: `C`, `B`, then `/` → `left=B, right=C` → `(B/C)`; then `A`; then `-` → `left=A, right=(B/C)` → **`(A-(B/C))`**. Swapping left/right gives `((B/C)-A)` — a different expression.

---

## 9. Common Pitfalls

1. **`to_string(c)` on a `char`** — converts the *ASCII code* (`'A'` → `"65"`). Use `string(1, c)`.
2. **`(` given the same priority as `+`/`-`** — an operator pops the bracket into the output. `(` must be priority 0.
3. **Not treating `^` as right-associative** — `a^b^c` becomes `ab^c^` instead of `abc^^`.
4. **Infix → prefix: forgetting to swap brackets** after reversing.
5. **Infix → prefix: reusing the postfix tie rule.** Equal-priority pops flip direction (only `^` pops on equal). `a-b-c` silently comes out as `a-(b-c)`.
6. **Swapping `left` and `right`** in the sub-expression family — wrong for any non-commutative operator.
7. **Mutating the caller's string** when reversing for infix → prefix; work on a copy.
8. **Assuming O(n)** for the string-building conversions — copying makes it O(n²) worst case.
9. **Multi-character operands / unary minus / unspaced numbers.** All the code here assumes single-character operands (letters and digits) and the five binary operators; anything richer needs a tokenizer first.

---

## 10. Related Problems in This Module

| Problem | Family | File |
| --- | --- | --- |
| Infix → Postfix | Operator stack | [02-Conversions/01](../02-Conversions/01-infix_to_postfix.cpp) |
| Infix → Prefix | Operator stack on reversed input | [02-Conversions/02](../02-Conversions/02-infix_to_prefix.cpp) |
| Prefix → Infix | Sub-expression stack, right → left | [02-Conversions/03](../02-Conversions/03-prefix_to_infix.cpp) |
| Prefix → Postfix | Sub-expression stack, right → left | [02-Conversions/04](../02-Conversions/04-prefix_to_postfix.cpp) |
| Postfix → Prefix | Sub-expression stack, left → right | [02-Conversions/05](../02-Conversions/05-postfix_to_prefix.cpp) |
| Postfix → Infix | Sub-expression stack, left → right | [02-Conversions/06](../02-Conversions/06-postfix_to_infix.cpp) |

See also: [02-Stack-Matching-and-Auxiliary-Stacks.md](02-Stack-Matching-and-Auxiliary-Stacks.md)

---

## Cheat Sheet

| Task | Tool | Complexity |
| --- | --- | --- |
| Infix → postfix | Operator stack; pop on `>` or (`==` and not `^`); `(` priority 0 | O(n) / O(n) |
| Infix → prefix | Reverse, swap brackets, pop on `>` or (`==` and `^`), reverse | O(n) / O(n) |
| Postfix → anything | Sub-expression stack, scan left → right, first pop = **right** | O(n²) / O(n) |
| Prefix → anything | Sub-expression stack, scan right → left, first pop = **left** | O(n²) / O(n) |
