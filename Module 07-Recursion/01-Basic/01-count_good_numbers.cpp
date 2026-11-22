#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1922) A digit string is GOOD if the digits at EVEN indices
// (0-indexed) are even and the digits at ODD indices are prime (2, 3, 5 or 7).
// Given an integer n, return the total number of good digit strings of length
// n. Since the answer may be large, return it modulo 10^9 + 7.
// A digit string may have leading zeros.
//
// Example:
// n = 1   ->  5          (positions: 0 -> "0", "2", "4", "6", "8")
// n = 4   ->  400        ("0000", "0002", "0003", "0005", ... 5*4*5*4 strings)
// n = 50  ->  564908303

const long long modV = 1e9 + 7;

/*
    Approach: Count choices per position, then fast exponentiation

    - Each position is independent, so the total is the PRODUCT of the number
      of choices at every position:
        even index -> digit must be even: {0, 2, 4, 6, 8}  -> 5 choices
        odd index  -> digit must be prime: {2, 3, 5, 7}    -> 4 choices
    - Among indices 0 .. n-1 there are:
        evn = (n + 1) / 2   even indices   (index 0 is even, so it gets the
                                            extra one when n is odd)
        odd = n / 2         odd indices
      Answer = 5^evn * 4^odd  (mod 10^9 + 7).
    - n goes up to 10^15, so a loop multiplying 5 or 4 n times is far too slow.
      Binary exponentiation computes base^exp in O(log exp):
        - if the lowest bit of exp is 1, multiply the answer by the current base
        - square the base and halve exp
      Each power of two of the exponent is covered by one squaring.
    - Take % modV after every multiplication. ans and base are both below
      10^9 + 7, so their product is below about 10^18 and fits in a long long.
    - The same power can also be written recursively (power(b, e) =
      power(b, e/2)^2, times b when e is odd); it has the same O(log n) depth.
      This file keeps the iterative loop, which uses no call stack.

    Algorithm Steps
    ----------------
    1. evn = (n + 1) / 2, odd = n / 2.
    2. evnNums = power(5, evn), oddNums = power(4, odd).
    3. power(base, exp): ans = 1; while exp > 0: if exp is odd, ans = ans*base
       % mod; then base = base*base % mod and exp /= 2.
    4. Return evnNums * oddNums % mod.

    Time Complexity: O(log n) - each power call halves its exponent every
                      round.
    Space Complexity: O(1) - only a few long long variables.
*/
long long power(long long base, long long exp) {
  long long ans = 1;
  while (exp > 0) {
    if (exp % 2 == 1) {  // this bit of the exponent is set
      ans = (ans * base) % modV;
      exp--;
    }

    base = (base * base) % modV;  // base^1 -> base^2 -> base^4 ...
    exp /= 2;
  }
  return ans;
}

int countGoodNumbers(long long n) {
  long long evn = (n + 1) / 2;  // even indices: 0, 2, 4, ...
  long long odd = n / 2;        // odd indices:  1, 3, 5, ...

  long long evnNums = power(5, evn) % modV;
  long long oddNums = power(4, odd) % modV;
  return (evnNums * oddNums) % modV;
}

int main() {
  vector<long long> tests = {1, 4, 50};

  for (long long n : tests) {
    cout << "n = " << n << "  ->  " << countGoodNumbers(n) << endl;
  }

  return 0;
}

/*
    ==========================================================================
    DRY RUN: n = 4   (answer = 400)
    ==========================================================================

      index:   0     1     2     3
      digit:  even prime even prime
      choices: 5     4     5     4      ->  5 * 4 * 5 * 4 = 400

      evn = (4 + 1) / 2 = 2   (indices 0, 2)
      odd = 4 / 2       = 2   (indices 1, 3)

    power(5, 2)    (ans = 1, base = 5, exp = 2)
    --------------------------------------------------------------------------
    | round | exp | exp odd? | ans | base after squaring | exp after /2 |
    |-------|-----|----------|-----|---------------------|--------------|
    | 1     | 2   | no       | 1   | 25                  | 1            |
    | 2     | 1   | yes      | 25  | 625                 | 0            |

      -> 25

    power(4, 2)  ->  16   (same steps: base 4 -> 16, ans = 16)

    RETURN 25 * 16 % mod = 400

    ==========================================================================
    Odd n: n = 5   (answer = 5^3 * 4^2 = 2000)
    ==========================================================================

      evn = (5 + 1) / 2 = 3   (indices 0, 2, 4)
      odd = 5 / 2       = 2   (indices 1, 3)

    power(5, 3)    (ans = 1, base = 5, exp = 3)
    --------------------------------------------------------------------------
    | round | exp | exp odd? | ans | base after squaring | exp after /2 |
    |-------|-----|----------|-----|---------------------|--------------|
    | 1     | 3   | yes      | 5   | 25                  | 1            |
    | 2     | 1   | yes      | 125 | 625                 | 0            |

      -> 125, and 125 * 16 = 2000

    ==========================================================================
    Edge cases
    ==========================================================================

      n = 1  : evn = 1, odd = 0 -> power(5, 1) * power(4, 0) = 5 * 1 = 5
      huge n : n can be 10^15; exp has only about 50 bits, so power() runs
               about 50 rounds
      mod    : every multiplication is reduced, so no intermediate value
               exceeds (10^9 + 6)^2, which fits in a long long
*/
