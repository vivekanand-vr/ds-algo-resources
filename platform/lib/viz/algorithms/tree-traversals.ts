import type { Frame } from "../types";
import type { BinaryTree } from "../structures";

export type TraversalMode = "pre" | "in" | "post" | "level";

export const TRAVERSAL_CODE: Record<TraversalMode, string[]> = {
  pre: [
    "void preorder(TreeNode* node, vector<int>& order) {",
    "    if (node == nullptr) return;",
    "    order.push_back(node->val);   // visit ROOT first",
    "    preorder(node->left, order);",
    "    preorder(node->right, order);",
    "}",
  ],
  in: [
    "void inorder(TreeNode* node, vector<int>& order) {",
    "    if (node == nullptr) return;",
    "    inorder(node->left, order);",
    "    order.push_back(node->val);   // visit ROOT in the middle",
    "    inorder(node->right, order);",
    "}",
  ],
  post: [
    "void postorder(TreeNode* node, vector<int>& order) {",
    "    if (node == nullptr) return;",
    "    postorder(node->left, order);",
    "    postorder(node->right, order);",
    "    order.push_back(node->val);   // visit ROOT last",
    "}",
  ],
  level: [
    "vector<int> levelOrder(TreeNode* root) {",
    "    vector<int> order;",
    "    queue<TreeNode*> pending;",
    "    if (root) pending.push(root);",
    "    while (!pending.empty()) {",
    "        TreeNode* node = pending.front(); pending.pop();",
    "        order.push_back(node->val);",
    "        if (node->left) pending.push(node->left);",
    "        if (node->right) pending.push(node->right);",
    "    }",
    "    return order;",
    "}",
  ],
};

export interface TraversalState {
  /** node ids in visit order */
  visited: number[];
  active: number | null;
  /** recursion stack (dfs) or queue (bfs), as node ids */
  container: number[];
  /** ids whose call is on the stack (for edge highlighting) */
  path: number[];
  done: boolean;
}

const MODE_NAME: Record<TraversalMode, string> = { pre: "Preorder", in: "Inorder", post: "Postorder", level: "Level order" };

export function traversalFrames(tree: BinaryTree, mode: TraversalMode): Frame<TraversalState>[] {
  const frames: Frame<TraversalState>[] = [];
  const visited: number[] = [];
  const stack: number[] = [];
  const val = (id: number) => tree.nodes[id].value;
  const orderText = () => visited.map(val).join(", ");

  const push = (line: number, message: string, active: number | null, container: number[], done = false) =>
    frames.push({
      line,
      message,
      state: { visited: [...visited], active, container: [...container], path: [...stack], done },
      vars: { node: active === null ? "null" : val(active), order: `[${orderText()}]` },
    });

  if (tree.root === null) {
    push(1, "The tree is empty, so there is nothing to visit.", null, [], true);
    return frames;
  }

  if (mode === "level") {
    const queue: number[] = [tree.root];
    push(3, "Push the root into the queue. A queue (FIFO) makes us finish each level before the next.", null, queue);
    while (queue.length) {
      push(4, `The queue is not empty (${queue.length} waiting).`, null, queue);
      const id = queue.shift()!;
      visited.push(id);
      push(6, `Pop ${val(id)} from the front and visit it.`, id, queue);
      const node = tree.nodes[id];
      if (node.left !== null) {
        queue.push(node.left);
        push(7, `${val(id)} has a left child ${val(node.left)}: it joins the back of the queue.`, id, queue);
      }
      if (node.right !== null) {
        queue.push(node.right);
        push(8, `${val(id)} has a right child ${val(node.right)}: it joins the back of the queue.`, id, queue);
      }
    }
    push(10, `Queue empty. Level order: [${orderText()}]. Every node was enqueued and dequeued once: O(n).`, null, [], true);
    return frames;
  }

  const visitLine = mode === "pre" ? 2 : mode === "in" ? 3 : 4;
  const leftLine = mode === "pre" ? 3 : 2;
  const rightLine = mode === "post" ? 3 : 4;

  const dfs = (id: number | null, from: string) => {
    if (id === null) {
      push(1, `${from} is null: return straight away.`, stack[stack.length - 1] ?? null, stack);
      return;
    }
    stack.push(id);
    push(0, `Enter ${val(id)}.`, id, stack);
    const node = tree.nodes[id];
    const visit = () => {
      visited.push(id);
      push(visitLine, `Visit ${val(id)} (${MODE_NAME[mode].toLowerCase()}: ${mode === "pre" ? "root before its subtrees" : mode === "in" ? "after the left subtree, before the right" : "after both subtrees"}).`, id, stack);
    };
    if (mode === "pre") visit();
    push(leftLine, `Go left from ${val(id)}.`, id, stack);
    dfs(node.left, `Left child of ${val(id)}`);
    if (mode === "in") visit();
    push(rightLine, `Back at ${val(id)}; now go right.`, id, stack);
    dfs(node.right, `Right child of ${val(id)}`);
    if (mode === "post") visit();
    stack.pop();
    push(5, `${val(id)} is finished: return to ${stack.length ? val(stack[stack.length - 1]) : "the caller"}.`, stack[stack.length - 1] ?? null, stack);
  };
  dfs(tree.root, "root");
  push(5, `${MODE_NAME[mode]}: [${orderText()}]. Each node is entered once: O(n) time, O(h) stack.`, null, [], true);
  return frames;
}
