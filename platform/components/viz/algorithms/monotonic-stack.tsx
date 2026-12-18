"use client";

import { useMemo, useState } from "react";
import { ArrayCells, InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { MONOTONIC_STACK_CODE, monotonicStackFrames } from "@/lib/viz/algorithms/monotonic-stack";

const DEFAULT = [4, 5, 2, 10, 8, 3, 7];

export function StackColumn({ items, focusIndex, title = "Stack" }: { items: { key: string | number; label: string }[]; focusIndex?: number | null; title?: string }) {
  return (
    <div className="card p-4">
      <div className="mb-2 label-retro text-subtle">{title} (top ↑)</div>
      <div className="mx-auto flex min-h-[180px] w-28 flex-col-reverse justify-start gap-1.5 rounded-b-2xl border-x-2 border-b-2 border-line-strong p-2">
        {items.length === 0 && <span className="py-6 text-center text-xs text-subtle">empty</span>}
        {items.map((item, i) => (
          <div
            key={item.key}
            className={`animate-pop grid h-9 place-items-center rounded-lg border-2 font-mono text-sm font-bold transition ${
              focusIndex === i ? "border-[var(--tone-compare)] bg-[var(--tone-compare)] text-black" : i === items.length - 1 ? "border-[var(--tone-active)] bg-[var(--tone-active)] text-white" : "border-line-strong bg-card-hover"
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MonotonicStackViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [values, setValues] = useState(DEFAULT);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => monotonicStackFrames(values), [values]);
  const player = usePlayer(frames, "monotonic-stack");
  const { state } = player.frame;

  return (
    <VizShell
      player={player}
      input={
        <InputBar
          label="Array"
          value={text}
          onChange={setText}
          onApply={() => {
            const parsed = parseNumbers(text, { min: 1, max: 12 });
            if (!parsed) {
              setError("Enter 1 to 12 numbers.");
              return;
            }
            setError(null);
            setValues(parsed);
          }}
          onRandom={() => {
            const next = randomInts(9, 1, 20);
            setText(next.join(", "));
            setValues(next);
            setError(null);
          }}
          error={error}
        />
      }
      stage={
        <div className="flex flex-col items-start gap-2">
          <ArrayCells values={state.values} tones={state.tones} pointers={state.pointers} />
          <div className="label-retro text-subtle">result (next greater)</div>
          <div className="flex gap-1.5">
            {state.result.map((value, i) => (
              <div
                key={i}
                className={`grid h-10 w-12 place-items-center rounded-xl border-2 font-mono text-sm font-bold transition ${
                  value === null ? "border-dashed border-line text-subtle" : value === -1 ? "border-[var(--tone-bad)]/60 bg-[var(--tone-bad)]/10 text-[var(--tone-bad)]" : "border-[var(--tone-done)]/60 bg-[var(--tone-done)]/10 text-[var(--tone-done)]"
                }`}
              >
                {value ?? "?"}
              </div>
            ))}
          </div>
        </div>
      }
      code={MONOTONIC_STACK_CODE}
      legend={[
        { tone: "active", label: "current element" },
        { tone: "compare", label: "stack top being checked" },
        { tone: "window", label: "on the stack" },
        { tone: "dim", label: "popped (never an answer again)" },
      ]}
      aside={
        <StackColumn
          items={state.stack.map((index) => ({ key: index, label: String(state.values[index]) }))}
          focusIndex={state.stackFocus === null ? null : state.stack.indexOf(state.stackFocus)}
        />
      }
    />
  );
}
