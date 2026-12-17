#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 733) You are given an m x n integer grid image, where
//    image[i][j] is the colour of the pixel at (i, j), and three integers sr,
//    sc and color. Perform a flood fill starting from the pixel image[sr][sc]:
//    change the starting pixel and every pixel connected to it
//    4-directionally (up, down, left, right) through pixels of the SAME
//    original colour to color. Return the modified image.
//
// Example:
// image = {{1, 1, 1},
//          {1, 1, 0},
//          {1, 0, 1}},  sr = 1, sc = 1, color = 2
//   ->    {{2, 2, 2},
//          {2, 2, 0},
//          {2, 0, 1}}   (the bottom-right 1 is not connected to the others: it stays)
//
// image = {{0, 0, 0}, {0, 0, 0}}, sr = 0, sc = 0, color = 0
//   ->    {{0, 0, 0}, {0, 0, 0}}   (the region already has the new colour)

/*
    Approach: DFS that repaints the connected region of the starting colour

    - The pixels that must change are the connected region (4-directional) of
      the starting pixel's colour. A DFS from the starting pixel finds exactly
      that region: from a pixel, try the four neighbours, and move into each one
      that has the original colour.
    - Remember the original colour of the starting pixel before painting
      anything: once the first pixel is recoloured the information is gone.
    - The DFS stops (returns) at a pixel when:
        - it is outside the image, or
        - its colour is not the original colour - it is a different region (or
          a pixel the fill has already painted with the new colour, since the
          new colour differs from the original).
      Otherwise it paints the pixel with the new colour and recurses on the
      four neighbours.
    - The painted pixels double as the visited marker: once a pixel holds the
      new colour it no longer equals the original colour, so the DFS will not
      enter it again. No separate visited array is needed.
    - The one case where that breaks is when the new colour EQUALS the original
      colour. Painting would change nothing, so a painted pixel would still
      look like part of the region, and the DFS would bounce between neighbours
      forever. The extra test `image[row][col] == color` stops it at once:
      the starting pixel already has the new colour, so nothing is done and
      the image comes back unchanged. (A check at the top that returns early
      when original == color does the same job.)
    - Alternative (not applied here): the same fill with BFS and a queue, which
      avoids deep recursion on a large image.

    Algorithm Steps
    ----------------
    1. originalColor = image[sr][sc].
    2. dfs(row, col):
         a. If (row, col) is outside the image, or its colour is not
            originalColor, or it already has colour `color`, return.
         b. Set image[row][col] = color.
         c. Call dfs on the four neighbours: (row + 1, col), (row - 1, col),
            (row, col + 1), (row, col - 1).
    3. Call dfs(sr, sc) and return the image.

    Time Complexity: O(rows * cols) - every pixel is painted at most once, and each
                     call does constant work besides its four recursive calls
    Space Complexity: O(rows * cols) - the recursion depth, in the worst case of a
                      region that snakes through every pixel
*/
void dfs(vector<vector<int>>& image, int originalColor, int row, int col, int color) {
  if (row < 0 || row >= (int)image.size() || col < 0 || col >= (int)image[0].size() ||
      image[row][col] != originalColor || image[row][col] == color) {
    return;
  }

  image[row][col] = color;  // paint it: it no longer matches originalColor, so it is also "visited"
  dfs(image, originalColor, row + 1, col, color);
  dfs(image, originalColor, row - 1, col, color);
  dfs(image, originalColor, row, col + 1, color);
  dfs(image, originalColor, row, col - 1, color);
}

vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int color) {
  int originalColor = image[sr][sc];  // read BEFORE the first pixel is repainted

  dfs(image, originalColor, sr, sc, color);
  return image;
}

void printImage(const vector<vector<int>>& image) {
  cout << "{";
  for (int i = 0; i < (int)image.size(); ++i) {
    cout << "{";
    for (int j = 0; j < (int)image[i].size(); ++j) {
      cout << image[i][j] << (j + 1 < (int)image[i].size() ? ", " : "");
    }
    cout << "}" << (i + 1 < (int)image.size() ? ", " : "");
  }
  cout << "}" << endl;
}

int main() {
  vector<vector<int>> image = {{1, 1, 1}, {1, 1, 0}, {1, 0, 1}};
  cout << "image = {{1,1,1},{1,1,0},{1,0,1}}, sr = 1, sc = 1, color = 2" << endl;
  printImage(floodFill(image, 1, 1, 2));  // {{2,2,2},{2,2,0},{2,0,1}}

  image = {{0, 0, 0}, {0, 0, 0}};
  cout << "\nimage = {{0,0,0},{0,0,0}}, sr = 0, sc = 0, color = 0" << endl;
  printImage(floodFill(image, 0, 0, 0));  // {{0,0,0},{0,0,0}}

  image = {{0, 0, 0}, {0, 1, 1}};
  cout << "\nimage = {{0,0,0},{0,1,1}}, sr = 1, sc = 1, color = 1" << endl;
  printImage(floodFill(image, 1, 1, 1));  // {{0,0,0},{0,1,1}}

  return 0;
}

/*
    ==========================================================================
    DRY RUN: image = {{1,1,1},{1,1,0},{1,0,1}}, sr = 1, sc = 1, color = 2
             (answer = {{2,2,2},{2,2,0},{2,0,1}})
    ==========================================================================

      1 1 1        cells are written (row, col); originalColor = 1
      1 1 0
      1 0 1

    The four neighbours are tried in the order: down, up, right, left.

    Tracked state:
      dfs(r, c) - the recursive call on pixel (r, c) (indent = recursion depth)
      image     - repainted in place

    --------------------------------------------------------------------------
    dfs(1,1)   colour 1 == original -> paint 2
      down (2,1)  colour 0 != original -> return
      up   (0,1)  -> dfs(0,1): colour 1 -> paint 2
        down (1,1)  colour 2 != original -> return
        up   (-1,1) outside -> return
        right (0,2) -> dfs(0,2): colour 1 -> paint 2
          down (1,2)  colour 0 -> return
          up (-1,2) outside, right (0,3) outside
          left (0,1)  colour 2 -> return
        left (0,0)  -> dfs(0,0): colour 1 -> paint 2
          down (1,0)  -> dfs(1,0): colour 1 -> paint 2
            down (2,0)  -> dfs(2,0): colour 1 -> paint 2
              down outside; up (1,0) colour 2 -> return
              right (2,1) colour 0 -> return; left outside
            up (0,0) colour 2 -> return
            right (1,1) colour 2 -> return; left outside
          up outside; right (0,1) colour 2 -> return; left outside
      right (1,2)  colour 0 -> return
      left  (1,0)  colour 2 -> return (already painted)
    --------------------------------------------------------------------------
    Pixels painted, in order: (1,1), (0,1), (0,2), (0,0), (1,0), (2,0)

    Result:   2 2 2
              2 2 0
              2 0 1

    ==========================================================================
    Summary table
    ==========================================================================

    | pixel | colour found | action                                  |
    |-------|--------------|-----------------------------------------|
    | (1,1) |      1       | paint 2                                 |
    | (0,1) |      1       | paint 2                                 |
    | (0,2) |      1       | paint 2                                 |
    | (0,0) |      1       | paint 2                                 |
    | (1,0) |      1       | paint 2                                 |
    | (2,0) |      1       | paint 2                                 |
    | (2,1), (1,2) | 0     | different colour: stop                  |
    | (2,2) |      1       | never reached: its neighbours are 0, 0  |

    The pixel (2,2) has the original colour 1 but is not CONNECTED to the
    region through 4-directional moves ((1,2) and (2,1) are both 0), so the
    fill never gets to it and it keeps its colour.

    The second main() case, color = 0 on an image of zeros: the new colour
    equals the original colour. dfs(0,0) has colour 0 == original, but also
    colour 0 == color, so the extra test returns at once. Without that test
    the pixel would be "painted" with the colour it already has, still match
    the original colour, and the neighbours would call each other back and
    forth until the stack overflows.

    Step count backing O(rows * cols):
      a pixel is painted at most once (afterwards it fails the "original
      colour" test), and each painted pixel makes four constant-work calls.
*/
