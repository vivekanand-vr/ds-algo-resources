"use client";

import { useMemo, useState } from "react";
import { ArrayCells, InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { KADANE_CODE, kadaneFrames } from "@/lib/viz/algorithms/kadane";

const DEFAULT = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

export default function KadaneViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [values, setValues] = useState(DEFAULT);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => kadaneFrames(values), [values]);
  const player = usePlayer(frames, "kadane");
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
            const parsed = parseNumbers(text, { min: 1, max: 14 });
            if (!parsed) {
              setError("Enter 1 to 14 integers (negatives welcome).");
              return;
            }
            setError(null);
            setValues(parsed);
          }}
          onRandom={() => {
            const next = randomInts(10, -9, 9);
            setText(next.join(", "));
            setValues(next);
            setError(null);
          }}
          error={error}
        />
      }
      stage={
        <div className="flex flex-col items-start gap-3">
          <ArrayCells values={state.values} tones={state.tones} pointers={state.pointers} range={state.range} />
          <div className="flex items-center gap-1.5">
            {state.endingHere.map((value, i) => (
              <div
                key={i}
                className={`grid h-8 w-12 place-items-center rounded-lg border font-mono text-xs transition ${
                  value === null ? "border-dashed border-line text-subtle" : "border-[var(--tone-active)]/60 bg-[var(--tone-active)]/10 font-bold"
                }`}
              >
                {value ?? "·"}
              </div>
            ))}
          </div>
          <span className="text-xs text-subtle">bottom row: best sum of a subarray that ends exactly at each index</span>
        </div>
      }
      code={KADANE_CODE}
      legend={[
        { tone: "window", label: "current run [start..i]" },
        { tone: "compare", label: "extend" },
        { tone: "swap", label: "restart here" },
        { tone: "done", label: "best run so far" },
        { tone: "found", label: "new best / final answer" },
      ]}
    />
  );
}
