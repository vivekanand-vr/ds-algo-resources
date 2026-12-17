"use client";

import { useMemo, useState } from "react";
import {
  FIB_CODE,
  FIB_MEMO_CODE,
  SUBSETS_CODE,
  type RecursionState,
  fibFrames,
  subsetFrames,
} from "@/lib/viz/algorithms/recursion-tree";
import { InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { ChipStrip, ModeToggle, StackPanel, edgeColor, toneSvg } from "../structures";

type Mode = "fib" | "subsets";

function CallTree({ state }: { state: RecursionState }) {
  const shown = state.nodes.slice(0, state.visible);
  if (shown.length === 0) return null;
  const all = state.nodes;
  const maxX = Math.max(...all.map((n) => n.x));
  const maxDepth = Math.max(...all.map((n) => n.depth));
  const xGap = all.length > 20 ? 50 : 70;
  const yGap = 74;
  const boxW = Math.min(xGap - 6, 76);
  const width = (maxX + 1) * xGap + 30;
  const height = (maxDepth + 1) * yGap + 30;
  const at = (id: number) => ({ x: 15 + all[id].x * xGap + xGap / 2, y: 26 + all[id].depth * yGap });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="max-w-full" role="img" aria-label="Recursion tree">
      {shown.map((node) => {
        if (node.parent === null) return null;
        const p = at(node.parent);
        const c = at(node.id);
        const status = state.status[node.id];
        const live = state.stack.includes(node.id);
        return (
          <g key={`e${node.id}`} className="animate-fade-up">
            <line x1={p.x} y1={p.y + 14} x2={c.x} y2={c.y - 14} stroke={edgeColor(live ? "active" : status === "memo" ? "compare" : undefined)} strokeWidth={live ? 3 : 1.6} />
            {node.edge && (
              <text x={(p.x + c.x) / 2 + (c.x < p.x ? -6 : 6)} y={(p.y + c.y) / 2} textAnchor={c.x < p.x ? "end" : "start"} fontSize={10} fill="var(--fg-subtle)" className="font-mono">
                {node.edge}
              </text>
            )}
          </g>
        );
      })}
      {shown.map((node) => {
        const { x, y } = at(node.id);
        const status = state.status[node.id];
        const isActive = state.active === node.id;
        const colors = toneSvg(isActive ? "active" : status === "memo" ? "compare" : status === "done" ? "done" : status === "waiting" ? "window" : undefined);
        const result = state.results[node.id];
        return (
          <g key={node.id} className="animate-pop" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <rect x={x - boxW / 2} y={y - 14} width={boxW} height={28} rx={8} fill={colors.fill} stroke={colors.stroke} strokeWidth={isActive ? 3 : 2} style={{ transition: "all .35s" }} />
            <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={all.length > 20 ? 9.5 : 11} fontWeight={700} fill={colors.text} className="font-mono">
              {node.label}
            </text>
            {result !== undefined && (
              <text x={x} y={y + 27} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="var(--accent-2)" className="font-mono">
                → {result}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function RecursionTreeViz() {
  const [mode, setMode] = useState<Mode>("fib");
  const [memo, setMemo] = useState(false);
  const [fibN, setFibN] = useState(5);
  const [fibText, setFibText] = useState("5");
  const [setText, setSetText] = useState("1, 2, 3");
  const [nums, setNums] = useState([1, 2, 3]);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => (mode === "fib" ? fibFrames(fibN, memo) : subsetFrames(nums)), [mode, fibN, memo, nums]);
  const player = usePlayer(frames, "recursion-tree");
  const s = player.frame.state;
  const code = mode === "fib" ? (memo ? FIB_MEMO_CODE : FIB_CODE) : SUBSETS_CODE;

  const apply = () => {
    if (mode === "fib") {
      const n = Number(fibText);
      if (!Number.isInteger(n) || n < 0 || n > 6) return setError("Pick n from 0 to 6 (the tree doubles with every n).");
      setError(null);
      setFibN(n);
    } else {
      const parsed = parseNumbers(setText, { min: 1, max: 4 });
      if (!parsed) return setError("Enter 1 to 4 numbers, e.g. 1, 2, 3");
      setError(null);
      setNums(parsed);
    }
  };

  return (
    <VizShell
      player={player}
      code={code}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <ModeToggle<Mode>
              value={mode}
              onChange={(m) => {
                setMode(m);
                setError(null);
              }}
              options={[
                { value: "fib", label: "Fibonacci" },
                { value: "subsets", label: "Subsets" },
              ]}
            />
            {mode === "fib" && (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
                <input type="checkbox" checked={memo} onChange={(e) => setMemo(e.target.checked)} className="accent-accent" />
                Memoization
              </label>
            )}
          </div>
          <InputBar
            label={mode === "fib" ? "n" : "nums"}
            value={mode === "fib" ? fibText : setText}
            onChange={mode === "fib" ? setFibText : setSetText}
            onApply={apply}
            error={error}
            hint={mode === "fib" ? "n from 0 to 6. Toggle memoization to see repeated calls disappear." : "Up to 4 numbers: every subset is a leaf."}
            onRandom={() => {
              setError(null);
              if (mode === "fib") {
                const n = 3 + Math.floor(Math.random() * 4);
                setFibText(String(n));
                setFibN(n);
              } else {
                const next = randomInts(2 + Math.floor(Math.random() * 2), 1, 9);
                setSetText(next.join(", "));
                setNums(next);
              }
            }}
          />
        </div>
      }
      stage={<CallTree state={s} />}
      legend={[
        { tone: "active", label: "running now" },
        { tone: "window", label: "waiting for a child" },
        { tone: "done", label: "returned" },
        ...(mode === "fib" && memo ? [{ tone: "compare" as const, label: "answered from memo" }] : []),
      ]}
      aside={
        <>
          <StackPanel title="Call stack" items={s.stack.map((id) => s.nodes[id].label)} />
          {mode === "subsets" && <ChipStrip title={`Subsets found (${s.output.length})`} items={s.output} />}
        </>
      }
    />
  );
}
