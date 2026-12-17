#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 297) Serialization is the process of converting a data
//    structure into a sequence of bits (here, a string) so that it can be
//    stored or sent, and deserialization is rebuilding the structure from
//    that string. Design an algorithm to serialize and deserialize a binary
//    tree: serialize(root) turns the tree into a string, and
//    deserialize(data) turns that string back into the SAME tree. There is no
//    restriction on the format, as long as the round trip works.
//
// Example:
//          1
//         / \  //
//        2   3
//           / \  //
//          4   5
// root = [1, 2, 3, null, null, 4, 5]
// serialize(root)  ->  "1,2,3,null,null,4,5,null,null,null,null,"
// deserialize(that string)  ->  the same tree [1, 2, 3, null, null, 4, 5]
//
// root = [1]  ->  "1,null,null,"  ->  [1]
// root = []   ->  "null"          ->  []

/*
    Approach: Level order with explicit "null" markers

    - A tree cannot be rebuilt from its values alone, because the same values
      fit many shapes. The missing information is where the children are
      absent. So record the traversal of the tree INCLUDING the empty child
      slots, marked "null".
    - Serialize with a queue, level by level: pop a node; if it exists, write
      its value and push BOTH of its children, even when they are null; if it
      is null, write "null" (and push nothing). Every real node therefore
      accounts for exactly two later tokens, one per child slot, which is what
      makes the format unambiguous.
    - Tokens are separated by commas, with a comma after every token, so the
      string ends in a trailing comma. An empty tree is the single token
      "null".
    - Deserialize reads the same sequence back in the same order. The first
      token is the root. Keep a queue of the nodes that still need their
      children: pop a node, read the next token as its left child and the one
      after as its right child ("null" means no child); every child that
      exists is created, attached and pushed so that its own two tokens are
      read later. This replays the serialize order exactly.
    - The tokens are split with a stringstream and getline(ss, token, ','),
      which hands out one comma-separated piece at a time.
    - If the string runs out while nodes are still waiting for children, the
      loop stops - those nodes simply have no children. serialize never
      produces such a string, but it keeps truncated input from reading past
      the end.
    - Alternative (not applied here): preorder DFS with the same "null"
      markers, rebuilt recursively from a token stream. Same O(n) and the same
      idea with recursion instead of a queue.

    Algorithm Steps
    ----------------
    serialize(root):
    1. If root is null, return "null".
    2. Push root onto a queue. While the queue is not empty:
         a. Pop a node.
         b. If it exists: append its value and a comma, and push its left
            and right child (even if null).
         c. Otherwise: append "null,".
    3. Return the string.
    deserialize(data):
    1. If data is "null", return null.
    2. Read the first token: it is the root; push it onto a queue.
    3. While the queue is not empty:
         a. Pop a node.
         b. Read the next token (stop if there is none); if it is not "null",
            make it the left child and push it.
         c. Read the next token (stop if there is none); if it is not "null",
            make it the right child and push it.
    4. Return the root.

    Time Complexity: O(n) - each node and each null marker (at most n + 1)
                     is written once and read once
    Space Complexity: O(n) - the output string and the queue
*/
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;

  TreeNode(int x) {
    val = x;
    left = nullptr;
    right = nullptr;
  }
};

// Encodes a tree to a single string.
string serialize(TreeNode* root) {
  if (!root) return "null";

  string result;
  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();

    if (node) {
      result += to_string(node->val) + ",";
      q.push(node->left);  // pushed even when null: a null slot must be written too
      q.push(node->right);
    } else {
      result += "null,";
    }
  }

  return result;
}

// Decodes the encoded data back to a tree.
TreeNode* deserialize(string data) {
  if (data == "null") return nullptr;

  stringstream ss(data);  // lets getline read the string one comma-separated piece at a time
  string token;

  getline(ss, token, ',');  // reads up to the next ',' into token and skips the comma: the root's value
  TreeNode* root = new TreeNode(stoi(token));

  queue<TreeNode*> q;  // nodes still waiting to receive their children
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();

    // next token = left child; getline returns false when the stream has no more tokens
    if (!getline(ss, token, ',')) break;
    if (token != "null") {
      node->left = new TreeNode(stoi(token));
      q.push(node->left);
    }

    // the token after that = right child
    if (!getline(ss, token, ',')) break;
    if (token != "null") {
      node->right = new TreeNode(stoi(token));
      q.push(node->right);
    }
  }

  return root;
}

void freeTree(TreeNode* node) {
  if (!node) return;

  freeTree(node->left);
  freeTree(node->right);
  delete node;
}

// LeetCode-style level order with nulls, trailing nulls trimmed
void printTree(TreeNode* root) {
  vector<string> items;
  queue<TreeNode*> q;
  q.push(root);

  while (!q.empty()) {
    TreeNode* node = q.front();
    q.pop();
    if (node) {
      items.push_back(to_string(node->val));
      q.push(node->left);
      q.push(node->right);
    } else {
      items.push_back("null");
    }
  }

  while (!items.empty() && items.back() == "null") items.pop_back();

  cout << "[";
  for (int i = 0; i < (int)items.size(); ++i) {
    cout << items[i] << (i + 1 < (int)items.size() ? ", " : "");
  }
  cout << "]" << endl;
}

void roundTrip(TreeNode* root) {
  string data = serialize(root);
  cout << "serialize  : \"" << data << "\"" << endl;

  TreeNode* rebuilt = deserialize(data);
  cout << "deserialize: ";
  printTree(rebuilt);
  cout << "round trip : " << (serialize(rebuilt) == data ? "matches" : "DIFFERS") << endl;
  freeTree(rebuilt);
}

int main() {
  // root = [1, 2, 3, null, null, 4, 5]
  TreeNode* root = new TreeNode(1);
  root->left = new TreeNode(2);
  root->right = new TreeNode(3);
  root->right->left = new TreeNode(4);
  root->right->right = new TreeNode(5);
  cout << "root = [1, 2, 3, null, null, 4, 5]" << endl;
  roundTrip(root);
  freeTree(root);

  // root = [1]
  root = new TreeNode(1);
  cout << "\nroot = [1]" << endl;
  roundTrip(root);
  freeTree(root);

  // root = []
  cout << "\nroot = []" << endl;
  roundTrip(nullptr);

  return 0;
}

/*
    ==========================================================================
    DRY RUN: root = [1, 2, 3, null, null, 4, 5]
    ==========================================================================

            1
           / \
          2   3
             / \
            4   5

    SERIALIZE   (q = nodes still to write, front -> back; null slots are pushed too)
    --------------------------------------------------------------------------
    q = [1]
    pop 1      write "1,"       push 2, 3          q = [2, 3]
    pop 2      write "2,"       push null, null    q = [3, null, null]
    pop 3      write "3,"       push 4, 5          q = [null, null, 4, 5]
    pop null   write "null,"                       q = [null, 4, 5]
    pop null   write "null,"                       q = [4, 5]
    pop 4      write "4,"       push null, null    q = [5, null, null]
    pop 5      write "5,"       push null, null    q = [null, null, null, null]
    pop null x4  write "null," four times          q = []
    --------------------------------------------------------------------------
    result = "1,2,3,null,null,4,5,null,null,null,null,"

    DESERIALIZE   (tokens: 1 | 2 3 | null null | 4 5 | null null null null)
    --------------------------------------------------------------------------
    first token "1"  -> root = node 1             q = [1]
    pop 1      left token "2"    -> new node 2, attach, push
               right token "3"   -> new node 3, attach, push        q = [2, 3]
    pop 2      left token "null" -> no left child
               right token "null"-> no right child                  q = [3]
    pop 3      left token "4"    -> new node 4, attach, push
               right token "5"   -> new node 5, attach, push        q = [4, 5]
    pop 4      left "null", right "null" -> no children             q = [5]
    pop 5      left "null", right "null" -> no children             q = []
    --------------------------------------------------------------------------
    Queue empty. All 11 tokens were used. RETURN root = node 1

    ==========================================================================
    Summary table
    ==========================================================================

    | node popped | next two tokens | children created |
    |-------------|-----------------|------------------|
    |      1      | 2, 3            | 2 and 3          |
    |      2      | null, null      | none             |
    |      3      | 4, 5            | 4 and 5          |
    |      4      | null, null      | none             |
    |      5      | null, null      | none             |

    Every real node consumes exactly two tokens, one per child slot. That is
    why the null markers are needed: without the "null,null" after the 2, the
    reader could not tell that 4 and 5 belong to 3 and not to 2.

    The string ends with a comma. After the last token the next getline finds
    nothing, returns false, and the loop (already empty by then) ends.

    The second main() case, root = [1]: serialize gives "1,null,null,". The
    deserializer creates node 1, reads "null" and "null" for its children,
    and stops.

    Step count backing O(n):
      serialize pops each of the n nodes plus the at most n + 1 null slots,
      once each; deserialize reads the same tokens once each. Constant work
      per token in both.
*/
