"use client";

import { useMemo, useState } from "react";
import type { Tone } from "@/lib/viz/types";
import { TRAVERSAL_CODE, type TraversalMode, traversalFrames } from "@/lib/viz/algorithms/tree-traversals";
import { buildTreeFromLevelOrder, formatLevelOrder, parseLevelOrder, randomLevelOrder } from "@/lib/viz/structures";
import { InputBar, VizShell, usePlayer } from "../player";
import { ChipStrip, ModeToggle, StackPanel, TreeView } from "../structures";

const DEFAULT = "[1,2,3,4,5,null,6]";

export default function TreeTraversalsViz() {
  const [text, setText] = useState(DEFAULT);
  const [values, setValues] = useState<(number | null)[]>([1, 2, 3, 4, 5, null, 6]);
  const [mode, setMode] = useState<TraversalMode>("pre");
  const [error, setError] = useState<string | null>(null);

  const tree = useMemo(() => buildTreeFromLevelOrder(values), [values]);
  const frames = useMemo(() => traversalFrames(tree, mode), [tree, mode]);
  const player = usePlayer(frames, "tree-traversals");
  const s = player.frame.state;

  const tones: Record<number, Tone> = {};
  const badges: Record<number, string> = {};
  const edgeTones: Record<number, Tone> = {};
  s.visited.forEach((id, i) => {
    tones[id] = "done";
    badges[id] = String(i + 1);
  });
  if (mode === "level") for (const id of s.container) tones[id] = tones[id] ?? "window";
  else for (const id of s.path) edgeTones[id] = "active";
  if (s.active !== null) tones[s.active] = "active";

  const apply = () => {
    const parsed = parseLevelOrder(text, 15);
    if (!parsed) return setError('Use LeetCode level order, e.g. [1,2,3,null,4]. The root cannot be null.');
    const built = buildTreeFromLevelOrder(parsed);
    if (built.nodes.length > 15) return setError("Keep it to 15 nodes or fewer.");
    setError(null);
    setValues(parsed);
  };

  return (
    <VizShell
      player={player}
      code={TRAVERSAL_CODE[mode]}
      input={
        <div className="flex flex-col gap-3">
          <ModeToggle<TraversalMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: "pre", label: "Preorder" },
              { value: "in", label: "Inorder" },
              { value: "post", label: "Postorder" },
              { value: "level", label: "Level order" },
            ]}
          />
          <InputBar
            label="Tree"
            value={text}
            onChange={setText}
            onApply={apply}
            error={error}
            hint="Level order with null for missing children, up to 15 nodes."
            onRandom={() => {
              const next = randomLevelOrder(5 + Math.floor(Math.random() * 6));
              setText(formatLevelOrder(next));
              setValues(next);
              setError(null);
            }}
          />
        </div>
      }
      stage={<TreeView tree={tree} tones={tones} badges={badges} edgeTones={edgeTones} />}
      legend={[
        { tone: "active", label: mode === "level" ? "just dequeued" : "current call" },
        { tone: "done", label: "visited (badge = order)" },
        ...(mode === "level" ? [{ tone: "window" as const, label: "waiting in queue" }] : []),
      ]}
      aside={
        <>
          <ChipStrip title="Visit order" items={s.visited.map((id) => tree.nodes[id].value)} />
          <StackPanel
            title={mode === "level" ? "Queue" : "Call stack"}
            kind={mode === "level" ? "queue" : "stack"}
            items={s.container.map((id) => (mode === "level" ? String(tree.nodes[id].value) : `${mode}order(${tree.nodes[id].value})`))}
          />
        </>
      }
    />
  );
}
