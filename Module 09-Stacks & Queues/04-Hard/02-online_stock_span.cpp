#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 901) Design a class StockSpanner that collects daily price
// quotes of a stock and returns the span of the stock's price for the
// current day.
//   - StockSpanner()    initialises the object.
//   - int next(price)   takes today's price and returns the span: the maximum
//                       number of consecutive days (starting from today and
//                       going backward) for which the price was less than or
//                       equal to today's price.
//
// Example:
// prices:  100  80  60  70  60  75  85
// spans:     1   1   1   2   1   4   6
//   70 -> spans back over 60 and itself            = 2
//   75 -> spans back over 60, 70, 60 and itself    = 4
//   85 -> spans back over 75, 60, 70, 60, 80 and itself = 6
// prices:  5  5  5  ->  spans 1  2  3   (equal prices count)

/*
    Approach: Monotonic stack of (price, day), previous greater element

    - The span of today's price is the distance back to the nearest earlier
      day whose price is STRICTLY GREATER: every day after it was <= today.
      So span = today - (day of the previous greater price), or span = today
      when no earlier price is greater (the span reaches day 1).
    - This is the "previous greater element" problem, but the prices arrive
      one at a time ("online"), so we cannot look ahead - a stack of past
      prices fits that exactly.
    - Keep a stack with prices strictly decreasing from bottom to top. A
      price <= today's can never be the previous greater of any FUTURE day
      either (today is at least as large and more recent), so it is popped
      for good. The element left on top is the previous greater.
    - Store the day number next to each price: the span is computed from
      day numbers, not from the stack size, because popped days are gone
      from the stack but still belong to the span.
    - Popping on <= (not <) is what makes equal prices count towards the
      span, as the statement requires.

    Algorithm Steps
    ----------------
    1. Increase the day counter; today = day counter.
    2. While the stack is not empty and the top price <= today's price,
       pop it.
    3. Span = today if the stack is empty, else today - day of the top.
    4. Push (today's price, today) and return the span.

    Time Complexity: O(1) amortised per call - each price is pushed once and
                     popped at most once over the whole sequence
    Space Complexity: O(n) - the stack, in the worst case (strictly
                      decreasing prices)
*/
class StockSpanner {
  stack<pair<int, int>> stk;  // {price, day}; prices strictly decrease bottom -> top
  int day = 0;                // number of prices seen so far

public:
  int next(int price) {
    ++day;

    // days with a price <= today's are inside today's span, and can never
    // be a "previous greater" again - discard them
    while (!stk.empty() && stk.top().first <= price) stk.pop();

    // top is the nearest earlier day with a greater price (or none)
    int span = stk.empty() ? day : day - stk.top().second;

    stk.push({price, day});
    return span;
  }
};

int main() {
  StockSpanner spanner;
  vector<int> prices = {100, 80, 60, 70, 60, 75, 85};
  cout << "prices: 100 80 60 70 60 75 85" << endl;
  cout << "spans:  ";
  for (int price : prices) cout << spanner.next(price) << " ";
  cout << endl;

  StockSpanner equalSpanner;
  cout << "\nprices: 5 5 5" << endl;
  cout << "spans:  ";
  for (int i = 0; i < 3; ++i) cout << equalSpanner.next(5) << " ";
  cout << endl;

  return 0;
}

/*
    ==========================================================================
    DRY RUN: prices = 100, 80, 60, 70, 60, 75, 85   (spans = 1 1 1 2 1 4 6)
    ==========================================================================

    Tracked state:
      stk - stack of (price, day), written bottom -> top

    | day | price | pops (top price <= price) | top after pops | span          | stk after                     |
    |-----|-------|---------------------------|----------------|---------------|-------------------------------|
    |  1  |  100  | empty                     | none           | 1 (= day)     | [(100,1)]                     |
    |  2  |   80  | 100 <= 80 ? no            | (100,1)        | 2 - 1 = 1     | [(100,1), (80,2)]             |
    |  3  |   60  | 80 <= 60 ? no             | (80,2)         | 3 - 2 = 1     | [(100,1), (80,2), (60,3)]     |
    |  4  |   70  | pop (60,3); 80 <= 70 no   | (80,2)         | 4 - 2 = 2     | [(100,1), (80,2), (70,4)]     |
    |  5  |   60  | 70 <= 60 ? no             | (70,4)         | 5 - 4 = 1     | [(100,1), (80,2), (70,4), (60,5)] |
    |  6  |   75  | pop (60,5), (70,4);       | (80,2)         | 6 - 2 = 4     | [(100,1), (80,2), (75,6)]     |
    |     |       | 80 <= 75 ? no             |                |               |                               |
    |  7  |   85  | pop (75,6), (80,2);       | (100,1)        | 7 - 1 = 6     | [(100,1), (85,7)]             |
    |     |       | 100 <= 85 ? no            |                |               |                               |

    RETURN spans 1 1 1 2 1 4 6

    Reading day 6: price 75 pops the two cheaper entries, and the entry left
    on top is (80, day 2) - the nearest earlier day with a price above 75.
    Days 3 to 6 all had prices <= 75, so the span is 6 - 2 = 4. The popped
    entries are not counted one by one: their days are covered by the
    subtraction, which is why each entry stores its day.

    ==========================================================================
    DRY RUN 2: prices = 5, 5, 5   (equal prices, spans = 1 2 3)
    ==========================================================================

    day 1: empty                          -> span 1          stk = [(5,1)]
    day 2: 5 <= 5 -> pop (5,1), empty     -> span 2          stk = [(5,2)]
    day 3: 5 <= 5 -> pop (5,2), empty     -> span 3          stk = [(5,3)]

    Popping on <= lets an equal price be swallowed into the span. With a
    strict < the earlier 5 would stay on the stack and cut the span to 1.

    Step count backing O(1) amortised:
      day 7 above pops two entries in a single call, but those entries were
      pushed on earlier days, one push each - total pops across all calls
      never exceed total pushes.
*/
