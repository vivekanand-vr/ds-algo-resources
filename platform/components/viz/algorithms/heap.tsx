"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Layers, Trash2 } from "lucide-react";
import { ArrayCells, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { HEAP_CODE, heapFrames, type HeapOperation, type HeapState } from "@/lib/viz/algorithms/heap";
import type { Tone } from "@/lib/viz/types";

const TONE_FILL: Partial<Record<Tone, string>> = {
  active: "fill-[var(--tone-active)] stroke-[var(--tone-active)]",
  compare: "fill-[var(--tone-compare)] stroke-[var(--tone-compare)]",
  swap: "fill-[var(--tone-swap)] stroke-[var(--tone-swap)]",
  done: "fill-[var(--tone-done)] stroke-[var(--tone-done)]",
  found: "fill-[var(--tone-done)] stroke-[var(--tone-done)]",
  bad: "fill-[var(--tone-bad)] stroke-[var(--tone-bad)]",
};

function HeapTree({ state }: { state: HeapState }) {
  const { heap, tones } = state;
  if (!heap.length) return <div className="text-sm text-subtle">empty heap</div>;
  const depth = Math.floor(Math.log2(heap.length)) + 1;
  const width = Math.max(320, 2 ** (depth - 1) * 64);
  const levelHeight = 72;
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const indexInLevel = i + 1 - 2 ** level;
    const slots = 2 ** level;
    return { x: ((indexInLevel + 0.5) / slots) * width, y: 32 + level * levelHeight };
  };
  return (
    <svg width={width} height={depth * levelHeight + 8} className="max-w-full overflow-visible">
      {heap.map((_, i) => {
        if (i === 0) return null;
        const a = pos(Math.floor((i - 1) / 2));
        const b = pos(i);
        return <line key={`e${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-line-strong" strokeWidth={2} />;
      })}
      {heap.map((value, i) => {
        const { x, y } = pos(i);
        const tone = tones[i];
        return (
          <g key={i} style={{ transition: "all 0.3s" }}>
            <circle cx={x} cy={y} r={20} strokeWidth={2} className={tone ? TONE_FILL[tone] : "fill-[var(--card-hover)] stroke-[var(--line-strong)]"} />
            <text x={x} y={y + 5} textAnchor="middle" className={`font-mono text-sm font-bold ${tone && tone !== "compare" && tone !== "found" ? "fill-white" : tone ? "fill-black" : "fill-[var(--fg)]"}`}>
              {value}
            </text>
            <text x={x} y={y - 26} textAnchor="middle" className="fill-[var(--fg-subtle)] font-mono text-[10px]">
              {i}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const START = [3, 8, 5, 12, 10, 9];

export default function HeapViz() {
  const [base, setBase] = useState<number[]>(START);
  const [op, setOp] = useState<HeapOperation | null>(null);
  const [valueText, setValueText] = useState("4");
  const [arrayText, setArrayText] = useState("15, 7, 22, 3, 9, 1, 18");
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => heapFrames(base, op), [base, op]);
  const player = usePlayer(frames, "heap");
  const { state } = player.frame;
  const finalHeap = frames[frames.length - 1].state.heap;

  const run = (next: HeapOperation) => {
    setBase(finalHeap);
    setOp(next);
    setError(null);
  };

  const btn = "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition";

  return (
    <VizShell
      player={player}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              className="w-20 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm outline-none focus:border-accent"
              aria-label="Value to push"
            />
            <button
              className={`${btn} bg-accent text-white`}
              onClick={() => {
                const value = Number(valueText);
                if (!Number.isFinite(value)) return setError("Push needs a number.");
                if (finalHeap.length >= 15) return setError("The heap is full (15 nodes) for this demo. Pop some first.");
                run({ type: "push", value: Math.trunc(value) });
                setValueText(String(randomInts(1, 1, 50)[0]));
              }}
            >
              <ArrowDownToLine size={15} /> Push
            </button>
            <button className={`${btn} border border-line text-muted hover:text-fg`} onClick={() => run({ type: "pop" })}>
              <ArrowUpFromLine size={15} /> Pop min
            </button>
            <button className={`${btn} border border-line text-muted hover:text-fg`} onClick={() => { setBase([]); setOp(null); }}>
              <Trash2 size={15} /> Clear
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={arrayText}
              onChange={(e) => setArrayText(e.target.value)}
              className="min-w-[180px] flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm outline-none focus:border-accent"
              aria-label="Array to heapify"
            />
            <button
              className={`${btn} border border-line text-muted hover:text-fg`}
              onClick={() => {
                const parsed = parseNumbers(arrayText, { min: 1, max: 15 });
                if (!parsed) return setError("Heapify needs 1 to 15 numbers.");
                run({ type: "heapify", values: parsed });
              }}
            >
              <Layers size={15} /> Heapify array
            </button>
          </div>
          {error && <p className="text-xs text-[var(--tone-bad)]">{error}</p>}
        </div>
      }
      stage={
        <div className="flex flex-col items-center gap-6">
          <HeapTree state={state} />
          {state.heap.length > 0 && <ArrayCells values={state.heap} tones={state.tones} cellSize={40} />}
        </div>
      }
      code={HEAP_CODE[op?.type ?? "push"]}
      legend={[
        { tone: "active", label: "node being placed" },
        { tone: "compare", label: "compared" },
        { tone: "swap", label: "swapped" },
        { tone: "found", label: "minimum / settled" },
      ]}
      aside={
        <div className="card p-4 text-sm text-muted">
          <div className="mb-2 label-retro text-subtle">Array ↔ tree</div>
          <p>
            Node <span className="font-mono">i</span> has children <span className="font-mono">2i+1</span> and{" "}
            <span className="font-mono">2i+2</span>, and parent <span className="font-mono">(i-1)/2</span>. No pointers needed.
          </p>
          {state.popped !== null && (
            <p className="mt-3">
              Last popped: <span className="font-mono font-bold text-[var(--tone-done)]">{state.popped}</span>
            </p>
          )}
        </div>
      }
    />
  );
}
