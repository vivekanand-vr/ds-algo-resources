"use client";

import { useMemo, useState } from "react";
import { ArrayCells, InputBar, VizShell, usePlayer } from "../player";
import { SLIDING_WINDOW_CODE, slidingWindowFrames } from "@/lib/viz/algorithms/sliding-window";

const SAMPLES = ["abcabcbb", "pwwkew", "dvdfabcda", "tmmzuxt", "abba", "geeksforgeeks"];

export default function SlidingWindowViz() {
  const [text, setText] = useState("abcabcbb");
  const [value, setValue] = useState("abcabcbb");
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => slidingWindowFrames(value), [value]);
  const player = usePlayer(frames, "sliding-window");
  const { state } = player.frame;

  return (
    <VizShell
      player={player}
      input={
        <InputBar
          label="String"
          value={text}
          onChange={setText}
          onApply={() => {
            const trimmed = text.replace(/\s+/g, "");
            if (trimmed.length < 1 || trimmed.length > 16) {
              setError("Enter 1 to 16 characters (no spaces).");
              return;
            }
            setError(null);
            setValue(trimmed);
          }}
          onRandom={() => {
            const pick = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
            setText(pick);
            setValue(pick);
            setError(null);
          }}
          error={error}
        />
      }
      stage={<ArrayCells values={state.chars} tones={state.tones} pointers={state.pointers} range={state.range} cellSize={42} />}
      code={SLIDING_WINDOW_CODE}
      legend={[
        { tone: "window", label: "current window" },
        { tone: "compare", label: "incoming char" },
        { tone: "bad", label: "duplicate" },
        { tone: "found", label: "best window" },
      ]}
      aside={
        <div className="card p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle">Set: chars in window</div>
          <div className="flex min-h-9 flex-wrap gap-1.5">
            {state.inWindow.length === 0 && <span className="text-sm text-subtle">empty</span>}
            {state.inWindow.map((c) => (
              <span key={c} className="animate-pop grid h-8 w-8 place-items-center rounded-lg border border-sky-400 bg-sky-500/15 font-mono font-bold">
                {c}
              </span>
            ))}
          </div>
          {state.best && (
            <div className="mt-3 text-sm text-muted">
              Best so far:{" "}
              <span className="font-mono font-bold text-emerald-500">&quot;{state.chars.slice(state.best[0], state.best[1] + 1).join("")}&quot;</span>
            </div>
          )}
        </div>
      }
    />
  );
}
