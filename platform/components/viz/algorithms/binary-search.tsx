"use client";

import { useMemo, useState } from "react";
import { ArrayCells, InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { BINARY_SEARCH_CODE, binarySearchFrames, type SearchMode } from "@/lib/viz/algorithms/binary-search";

const DEFAULT = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];

export default function BinarySearchViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [targetText, setTargetText] = useState("23");
  const [values, setValues] = useState(DEFAULT);
  const [target, setTarget] = useState(23);
  const [mode, setMode] = useState<SearchMode>("exact");
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => binarySearchFrames(values, target, mode), [values, target, mode]);
  const player = usePlayer(frames, "binary-search");
  const { state } = player.frame;

  const apply = () => {
    const parsed = parseNumbers(text, { min: 1, max: 14 });
    const t = Number(targetText);
    if (!parsed || !Number.isFinite(t)) {
      setError("Enter up to 14 numbers and a numeric target.");
      return;
    }
    setError(null);
    setValues([...parsed].sort((a, b) => a - b));
    setText([...parsed].sort((a, b) => a - b).join(", "));
    setTarget(Math.trunc(t));
  };

  return (
    <VizShell
      player={player}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["exact", "lower-bound"] as SearchMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${mode === m ? "bg-gradient-brand text-white" : "border border-line text-muted hover:text-fg"}`}
              >
                {m === "exact" ? "Exact match" : "Lower bound"}
              </button>
            ))}
          </div>
          <InputBar
            label="Sorted array"
            value={text}
            onChange={setText}
            onApply={apply}
            onRandom={() => {
              const next = Array.from(new Set(randomInts(11, 1, 99))).sort((a, b) => a - b);
              const pick = Math.random() < 0.75 ? next[Math.floor(Math.random() * next.length)] : 50;
              setValues(next);
              setText(next.join(", "));
              setTarget(pick);
              setTargetText(String(pick));
              setError(null);
            }}
            error={error}
            hint="Values are sorted for you."
          >
            <label className="text-xs font-semibold uppercase tracking-wider text-subtle">Target</label>
            <input
              value={targetText}
              onChange={(e) => setTargetText(e.target.value)}
              className="w-20 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm outline-none focus:border-accent"
            />
          </InputBar>
        </div>
      }
      stage={<ArrayCells values={state.values} tones={state.tones} pointers={state.pointers} range={state.range} />}
      code={BINARY_SEARCH_CODE[mode]}
      legend={[
        { tone: "window", label: "search space [low..high]" },
        { tone: "compare", label: "mid" },
        { tone: "active", label: "best answer so far" },
        { tone: "found", label: "answer" },
        { tone: "dim", label: "eliminated" },
      ]}
    />
  );
}
