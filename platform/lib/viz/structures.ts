// Data helpers shared by the tree / graph / list visualizers.

export interface BinaryNode {
  id: number;
  value: number;
  left: number | null;
  right: number | null;
  /** layout, in abstract units (x = inorder rank, y = depth) */
  x: number;
  y: number;
}

export interface BinaryTree {
  nodes: BinaryNode[];
  root: number | null;
}

/** Parse "[1,2,3,null,5]" (LeetCode level order). Returns null on bad input. */
export function parseLevelOrder(text: string, maxNodes = 31): (number | null)[] | null {
  const tokens = text
    .replace(/[[\]]/g, "")
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;
  const out: (number | null)[] = [];
  for (const token of tokens) {
    if (/^(null|nil|#|-)$/i.test(token)) out.push(null);
    else {
      const n = Number(token);
      if (!Number.isFinite(n)) return null;
      out.push(Math.trunc(n));
    }
  }
  if (out[0] === null) return null;
  return out.slice(0, maxNodes * 2);
}

export function buildTreeFromLevelOrder(values: (number | null)[]): BinaryTree {
  const nodes: BinaryNode[] = [];
  if (values.length === 0 || values[0] === null) return { nodes, root: null };
  const make = (value: number) => {
    const node: BinaryNode = { id: nodes.length, value, left: null, right: null, x: 0, y: 0 };
    nodes.push(node);
    return node;
  };
  const root = make(values[0]);
  const queue: BinaryNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const leftValue = values[i++];
    if (leftValue !== null && leftValue !== undefined) {
      const child = make(leftValue);
      node.left = child.id;
      queue.push(child);
    }
    if (i >= values.length) break;
    const rightValue = values[i++];
    if (rightValue !== null && rightValue !== undefined) {
      const child = make(rightValue);
      node.right = child.id;
      queue.push(child);
    }
  }
  return layoutTree({ nodes, root: root.id });
}

/** Insert keys in order into a BST (duplicates ignored). */
export function buildBst(keys: number[]): BinaryTree {
  const nodes: BinaryNode[] = [];
  let root: number | null = null;
  for (const key of keys) {
    const created = bstInsertNode(nodes, root, key);
    if (root === null && created !== null) root = created;
  }
  return layoutTree({ nodes, root });
}

/** Mutates nodes; returns new node id, or null for a duplicate. */
export function bstInsertNode(nodes: BinaryNode[], root: number | null, key: number): number | null {
  const node: BinaryNode = { id: nodes.length, value: key, left: null, right: null, x: 0, y: 0 };
  if (root === null) {
    nodes.push(node);
    return node.id;
  }
  let cursor = nodes[root];
  for (;;) {
    if (key === cursor.value) return null;
    if (key < cursor.value) {
      if (cursor.left === null) {
        nodes.push(node);
        cursor.left = node.id;
        return node.id;
      }
      cursor = nodes[cursor.left];
    } else {
      if (cursor.right === null) {
        nodes.push(node);
        cursor.right = node.id;
        return node.id;
      }
      cursor = nodes[cursor.right];
    }
  }
}

/** x = inorder rank, y = depth. Mutates and returns the tree. */
export function layoutTree(tree: BinaryTree): BinaryTree {
  let rank = 0;
  const walk = (id: number | null, depth: number) => {
    if (id === null) return;
    const node = tree.nodes[id];
    walk(node.left, depth + 1);
    node.x = rank++;
    node.y = depth;
    walk(node.right, depth + 1);
  };
  walk(tree.root, 0);
  return tree;
}

export function cloneTree(tree: BinaryTree): BinaryTree {
  return { root: tree.root, nodes: tree.nodes.map((n) => ({ ...n })) };
}

export function randomLevelOrder(count: number): (number | null)[] {
  const values: (number | null)[] = [Math.floor(Math.random() * 9) + 1];
  let real = 1;
  let open = 1; // slots that can still receive children
  while (real < count && open > 0) {
    // each real node opens two child slots
    for (let side = 0; side < 2 && real < count; side++) {
      if (Math.random() < 0.78) {
        values.push(Math.floor(Math.random() * 20) + 1);
        real++;
        open++;
      } else values.push(null);
    }
    open--;
  }
  while (values.length && values[values.length - 1] === null) values.pop();
  return values;
}

export function formatLevelOrder(values: (number | null)[]) {
  return `[${values.map((v) => (v === null ? "null" : v)).join(",")}]`;
}

// ---------------------------------------------------------------------------
// Graphs
// ---------------------------------------------------------------------------

export interface GraphData {
  nodes: number[];
  edges: [number, number][];
  adjacency: Record<number, number[]>;
}

export function edgeKey(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

/** Parse "0-1, 0-2, 1-3" into an undirected graph (nodes up to 12). */
export function parseEdges(text: string): GraphData | null {
  const pairs = text
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (pairs.length === 0) return null;
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (const pair of pairs) {
    const match = pair.match(/^(\d+)\s*[-–\s]\s*(\d+)$/);
    if (!match) return null;
    const a = Number(match[1]);
    const b = Number(match[2]);
    if (a > 11 || b > 11 || a === b) return null;
    const key = edgeKey(a, b);
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push([a, b]);
  }
  const nodeSet = new Set<number>();
  for (const [a, b] of edges) {
    nodeSet.add(a);
    nodeSet.add(b);
  }
  const nodes = [...nodeSet].sort((x, y) => x - y);
  const adjacency: Record<number, number[]> = {};
  for (const n of nodes) adjacency[n] = [];
  for (const [a, b] of edges) {
    adjacency[a].push(b);
    adjacency[b].push(a);
  }
  for (const n of nodes) adjacency[n].sort((x, y) => x - y);
  return { nodes, edges, adjacency };
}

/** Positions on a circle in a 0..1 box. */
export function circularLayout(nodes: number[]): Record<number, { x: number; y: number }> {
  const out: Record<number, { x: number; y: number }> = {};
  const count = nodes.length;
  nodes.forEach((id, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(count, 1);
    out[id] = { x: 0.5 + 0.42 * Math.cos(angle), y: 0.5 + 0.42 * Math.sin(angle) };
  });
  return out;
}

export function randomGraph(nodeCount: number, extraEdges: number) {
  const edges: string[] = [];
  const seen = new Set<string>();
  // a random spanning tree keeps it connected
  for (let i = 1; i < nodeCount; i++) {
    const parent = Math.floor(Math.random() * i);
    seen.add(edgeKey(parent, i));
    edges.push(`${parent}-${i}`);
  }
  let guard = 0;
  while (extraEdges > 0 && guard++ < 50) {
    const a = Math.floor(Math.random() * nodeCount);
    const b = Math.floor(Math.random() * nodeCount);
    if (a === b || seen.has(edgeKey(a, b))) continue;
    seen.add(edgeKey(a, b));
    edges.push(`${Math.min(a, b)}-${Math.max(a, b)}`);
    extraEdges--;
  }
  return edges.join(", ");
}
