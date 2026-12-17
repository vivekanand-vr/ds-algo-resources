import type { Frame } from "../types";
import { type GraphData, edgeKey } from "../structures";

export type GraphMode = "bfs" | "dfs";

export const GRAPH_CODE: Record<GraphMode, string[]> = {
  bfs: [
    "vector<int> bfs(int start, vector<vector<int>>& adj) {",
    "    vector<bool> visited(adj.size(), false);",
    "    vector<int> order;",
    "    queue<int> pending;",
    "    visited[start] = true;  pending.push(start);",
    "    while (!pending.empty()) {",
    "        int node = pending.front(); pending.pop();",
    "        order.push_back(node);",
    "        for (int neighbor : adj[node]) {",
    "            if (!visited[neighbor]) {",
    "                visited[neighbor] = true;   // mark when ENQUEUED",
    "                pending.push(neighbor);",
    "            }",
    "        }",
    "    }",
    "    return order;",
    "}",
  ],
  dfs: [
    "void dfs(int node, vector<vector<int>>& adj,",
    "         vector<bool>& visited, vector<int>& order) {",
    "    visited[node] = true;",
    "    order.push_back(node);",
    "    for (int neighbor : adj[node]) {",
    "        if (!visited[neighbor]) {",
    "            dfs(neighbor, adj, visited, order);  // go deep first",
    "        }",
    "    }",
    "}   // all neighbours done: backtrack",
  ],
};

export interface GraphState {
  visited: number[];
  order: number[];
  active: number | null;
  /** neighbour being examined */
  checking: number | null;
  /** queue (bfs) or call stack (dfs) */
  container: number[];
  /** edges that discovered a new node (the BFS / DFS tree) */
  treeEdges: string[];
  checkingEdge: string | null;
  done: boolean;
}

export function graphFrames(graph: GraphData, start: number, mode: GraphMode): Frame<GraphState>[] {
  const frames: Frame<GraphState>[] = [];
  const visited = new Set<number>();
  const order: number[] = [];
  const container: number[] = [];
  const treeEdges: string[] = [];

  const push = (line: number, message: string, active: number | null, checking: number | null = null, done = false) =>
    frames.push({
      line,
      message,
      state: {
        visited: [...visited],
        order: [...order],
        active,
        checking,
        container: [...container],
        treeEdges: [...treeEdges],
        checkingEdge: active !== null && checking !== null ? edgeKey(active, checking) : null,
        done,
      },
      vars: { node: active, neighbor: checking, visited: visited.size, [mode === "bfs" ? "queue" : "depth"]: container.length },
    });

  if (mode === "bfs") {
    visited.add(start);
    container.push(start);
    push(4, `Mark ${start} visited and put it in the queue. BFS explores in rings of distance from ${start}.`, null);
    while (container.length) {
      const node = container.shift()!;
      order.push(node);
      push(7, `Dequeue ${node} and record it. Nodes leave the queue in order of distance.`, node);
      for (const neighbor of graph.adjacency[node]) {
        if (visited.has(neighbor)) {
          push(9, `Neighbour ${neighbor} is already visited (or waiting in the queue): skip it.`, node, neighbor);
          continue;
        }
        visited.add(neighbor);
        container.push(neighbor);
        treeEdges.push(edgeKey(node, neighbor));
        push(11, `Neighbour ${neighbor} is new: mark it now (so nobody enqueues it twice) and enqueue it.`, node, neighbor);
      }
    }
    const unreachable = graph.nodes.filter((n) => !visited.has(n));
    push(
      15,
      `Queue empty. BFS order: ${order.join(" → ")}.${unreachable.length ? ` Nodes ${unreachable.join(", ")} are in another component.` : ""} O(V + E).`,
      null,
      null,
      true,
    );
    return frames;
  }

  const dfs = (node: number, parent: number | null) => {
    visited.add(node);
    container.push(node);
    if (parent !== null) treeEdges.push(edgeKey(parent, node));
    push(2, `Enter dfs(${node}) and mark it visited.`, node);
    order.push(node);
    push(3, `Record ${node}. DFS commits to the first unexplored neighbour before looking at the others.`, node);
    for (const neighbor of graph.adjacency[node]) {
      if (visited.has(neighbor)) {
        push(5, `Neighbour ${neighbor} is already visited: skip it.`, node, neighbor);
        continue;
      }
      push(6, `Neighbour ${neighbor} is new: dive into it right away.`, node, neighbor);
      dfs(neighbor, node);
      push(4, `Back in dfs(${node}); check its next neighbour.`, node);
    }
    container.pop();
    push(9, `Every neighbour of ${node} is done: backtrack${container.length ? ` to ${container[container.length - 1]}` : ""}.`, container[container.length - 1] ?? null);
  };
  dfs(start, null);
  const unreachable = graph.nodes.filter((n) => !visited.has(n));
  push(9, `DFS order: ${order.join(" → ")}.${unreachable.length ? ` Nodes ${unreachable.join(", ")} are unreachable from ${start}.` : ""} O(V + E).`, null, null, true);
  return frames;
}
