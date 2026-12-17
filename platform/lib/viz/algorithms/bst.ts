import type { Frame } from "../types";
import { type BinaryTree, bstInsertNode, buildBst, layoutTree } from "../structures";

export type BstOp = "insert" | "search";

export const BST_CODE: Record<BstOp, string[]> = {
  search: [
    "TreeNode* searchBST(TreeNode* root, int key) {",
    "    TreeNode* node = root;",
    "    while (node != nullptr && node->val != key) {",
    "        if (key < node->val) node = node->left;   // smaller: go left",
    "        else node = node->right;                  // bigger: go right",
    "    }",
    "    return node;   // the match, or nullptr",
    "}",
  ],
  insert: [
    "TreeNode* insertIntoBST(TreeNode* root, int key) {",
    "    if (root == nullptr) return new TreeNode(key);",
    "    TreeNode* node = root;",
    "    while (true) {",
    "        if (key < node->val) {",
    "            if (node->left == nullptr) { node->left = new TreeNode(key); break; }",
    "            node = node->left;",
    "        } else {",
    "            if (node->right == nullptr) { node->right = new TreeNode(key); break; }",
    "            node = node->right;",
    "        }",
    "    }",
    "    return root;",
    "}",
  ],
};

export interface BstState {
  tree: BinaryTree;
  hidden: number[];
  path: number[];
  active: number | null;
  result: "found" | "missing" | "inserted" | "duplicate" | null;
  resultNode: number | null;
}

export function bstFrames(keys: number[], op: BstOp, key: number): Frame<BstState>[] {
  const base = buildBst(keys);
  const nodes = base.nodes.map((n) => ({ ...n }));
  let root = base.root;
  let newId: number | null = null;
  if (op === "insert") {
    newId = bstInsertNode(nodes, root, key);
    if (root === null) root = newId;
  }
  const tree = layoutTree({ nodes, root });
  const frames: Frame<BstState>[] = [];
  const path: number[] = [];
  const hiddenBefore = newId === null ? [] : [newId];

  const push = (line: number, message: string, active: number | null, extra: Partial<BstState> = {}, vars: Frame<BstState>["vars"] = {}) =>
    frames.push({
      line,
      message,
      state: { tree, hidden: hiddenBefore, path: [...path], active, result: null, resultNode: null, ...extra },
      vars: { key, node: active === null ? "null" : tree.nodes[active].value, comparisons: path.length, ...vars },
    });

  if (op === "search") {
    let node = base.root;
    push(1, `Search for ${key}, starting at the root.`, node);
    while (node !== null && tree.nodes[node].value !== key) {
      path.push(node);
      const value = tree.nodes[node].value;
      push(2, `${key} ≠ ${value}, keep going.`, node);
      if (key < value) {
        push(3, `${key} < ${value}: everything bigger lives on the right, so it can only be in the LEFT subtree.`, node);
        node = tree.nodes[node].left;
      } else {
        push(4, `${key} > ${value}: everything smaller lives on the left, so it can only be in the RIGHT subtree.`, node);
        node = tree.nodes[node].right;
      }
    }
    if (node === null) {
      push(6, `Fell off the tree: ${key} is not in the BST. Only ${path.length} of ${tree.nodes.length} nodes were checked: O(h).`, null, { result: "missing" });
    } else {
      path.push(node);
      push(6, `Found ${key}! It took ${path.length} comparison(s): one per level, O(h).`, node, { result: "found", resultNode: node });
    }
    return frames;
  }

  // insert
  if (base.root === null) {
    push(1, `The tree is empty, so ${key} becomes the root.`, newId, { hidden: [], result: "inserted", resultNode: newId });
    return frames;
  }
  let node: number = base.root;
  push(2, `Insert ${key}: walk down from the root exactly like a search.`, node);
  for (;;) {
    path.push(node);
    const current = tree.nodes[node];
    if (key === current.value) {
      push(3, `${key} is already in the tree. A BST stores each key once, so nothing changes.`, node, { result: "duplicate", resultNode: node });
      return frames;
    }
    if (key < current.value) {
      push(4, `${key} < ${current.value}: go left.`, node);
      if (current.left === null || current.left === newId) {
        push(5, `The left spot of ${current.value} is empty: hang ${key} there.`, node);
        push(5, `Inserted ${key} as a new leaf. The BST order still holds everywhere.`, newId, { hidden: [], result: "inserted", resultNode: newId });
        break;
      }
      push(6, `Left child ${tree.nodes[current.left].value} exists; keep walking.`, node);
      node = current.left;
    } else {
      push(7, `${key} > ${current.value}: go right.`, node);
      if (current.right === null || current.right === newId) {
        push(8, `The right spot of ${current.value} is empty: hang ${key} there.`, node);
        push(8, `Inserted ${key} as a new leaf. The BST order still holds everywhere.`, newId, { hidden: [], result: "inserted", resultNode: newId });
        break;
      }
      push(9, `Right child ${tree.nodes[current.right].value} exists; keep walking.`, node);
      node = current.right;
    }
  }
  return frames;
}
