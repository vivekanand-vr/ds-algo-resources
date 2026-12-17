"use client";

import { useMemo, useState } from "react";
import type { Tone } from "@/lib/viz/types";
import { GRAPH_CODE, type GraphMode, graphFrames } from "@/lib/viz/algorithms/graph-traversal";
import { circularLayout, parseEdges, randomGraph } from "@/lib/viz/structures";
import { InputBar, VizShell, usePlayer } from "../player";
import { ChipStrip, GraphView, ModeToggle, StackPanel } from "../structures";

const DEFAULT = "0-1, 0-2, 1-3, 2-4, 3-5, 4-5";

export default function GraphTraversalViz() {
  const [text, setText] = useState(DEFAULT);
  const [edgesText, setEdgesText] = useState(DEFAULT);
  const [startText, setStartText] = useState("0");
  const [start, setStart] = useState(0);
  const [mode, setMode] = useState<GraphMode>("bfs");
  const [error, setError] = useState<string | null>(null);

  const graph = useMemo(() => parseEdges(edgesText)!, [edgesText]);
  const positions = useMemo(() => circularLayout(graph.nodes), [graph]);
  const frames = useMemo(() => graphFrames(graph, start, mode), [graph, start, mode]);
  const player = usePlayer(frames, "graph-traversal");
  const s = player.frame.state;

  const tones: Record<number, Tone> = {};
  const badges: Record<number, string> = {};
  for (const id of s.visited) tones[id] = "window";
  s.order.forEach((id, i) => {
    tones[id] = "done";
    badges[id] = String(i + 1);
  });
  if (s.checking !== null) tones[s.checking] = s.treeEdges.includes(s.checkingEdge ?? "") ? "found" : "compare";
  if (s.active !== null) tones[s.active] = "active";
  const edgeTones: Record<string, Tone> = {};
  for (const key of s.treeEdges) edgeTones[key] = "done";
  if (s.checkingEdge) edgeTones[s.checkingEdge] = edgeTones[s.checkingEdge] === "done" ? "active" : "compare";

  const apply = () => {
    const parsed = parseEdges(text);
    if (!parsed) return setError("Use edges like 0-1, 1-2 with node ids 0 to 11 (no self loops).");
    const s0 = Number(startText);
    if (!parsed.nodes.includes(s0)) return setError(`Start node must be one of: ${parsed.nodes.join(", ")}.`);
    setError(null);
    setEdgesText(text);
    setStart(s0);
  };

  return (
    <VizShell
      player={player}
      code={GRAPH_CODE[mode]}
      input={
        <div className="flex flex-col gap-3">
          <ModeToggle<GraphMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: "bfs", label: "BFS (queue)" },
              { value: "dfs", label: "DFS (recursion)" },
            ]}
          />
          <InputBar
            label="Edges"
            value={text}
            onChange={setText}
            onApply={apply}
            error={error}
            hint="Undirected edges a-b, node ids 0 to 11. Neighbours are visited in increasing order."
            onRandom={() => {
              const count = 6 + Math.floor(Math.random() * 4);
              const next = randomGraph(count, 2 + Math.floor(Math.random() * 3));
              setText(next);
              setEdgesText(next);
              setStartText("0");
              setStart(0);
              setError(null);
            }}
          >
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
              start
              <input
                value={startText}
                onChange={(e) => setStartText(e.target.value)}
                className="w-12 rounded-lg border border-line bg-bg px-2 py-1.5 font-mono text-sm text-fg outline-none focus:border-accent"
              />
            </label>
          </InputBar>
        </div>
      }
      stage={<GraphView nodes={graph.nodes} edges={graph.edges} positions={positions} tones={tones} edgeTones={edgeTones} badges={badges} />}
      legend={[
        { tone: "active", label: "current node" },
        { tone: "compare", label: "neighbour being checked" },
        { tone: "window", label: mode === "bfs" ? "discovered, in queue" : "discovered" },
        { tone: "done", label: "visited (badge = order) / tree edge" },
      ]}
      aside={
        <>
          <StackPanel
            title={mode === "bfs" ? "Queue" : "Call stack"}
            kind={mode === "bfs" ? "queue" : "stack"}
            items={s.container.map((id) => (mode === "bfs" ? String(id) : `dfs(${id})`))}
          />
          <ChipStrip title="Visit order" items={s.order} />
        </>
      }
    />
  );
}
