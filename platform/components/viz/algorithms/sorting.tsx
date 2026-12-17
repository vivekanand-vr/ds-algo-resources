"use client";

import { useMemo, useState } from "react";
import { Bars, InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { SORT_CODE, SORT_COMPLEXITY, SORT_LABELS, sortingFrames, type SortAlgorithm } from "@/lib/viz/algorithms/sorting";

const DEFAULT = [38, 27, 43, 3, 9, 82, 10, 55, 21];
const ALGORITHMS = Object.keys(SORT_LABELS) as SortAlgorithm[];

export default function SortingViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [values, setValues] = useState(DEFAULT);
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>("bubble");
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => sortingFrames(values, algorithm), [values, algorithm]);
  const player = usePlayer(frames, "sorting");
  const max = Math.max(1, ...values);

  const apply = () => {
    const parsed = parseNumbers(text, { min: 2, max: 12 });
    if (!parsed || parsed.some((n) => n < 0)) {
      setError("Enter 2 to 12 non-negative numbers, separated by commas.");
      return;
    }
    setError(null);
    setValues(parsed);
  };

  return (
    <VizShell
      player={player}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-xl border border-line p-1">
              {ALGORITHMS.map((name) => (
                <button
                  key={name}
                  onClick={() => setAlgorithm(name)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    algorithm === name ? "bg-gradient-brand text-white shadow" : "text-muted hover:text-fg"
                  }`}
                >
                  {SORT_LABELS[name]}
                </button>
              ))}
            </div>
            <span className="text-xs text-subtle">{SORT_COMPLEXITY[algorithm]}</span>
          </div>
          <InputBar
            label="Array"
            value={text}
            onChange={setText}
            onApply={apply}
            onRandom={() => {
              const next = randomInts(10, 1, 99);
              setText(next.join(", "));
              setValues(next);
              setError(null);
            }}
            error={error}
            hint="Up to 12 values."
          />
        </div>
      }
      stage={<Bars values={player.frame.state.values} tones={player.frame.state.tones} max={max} />}
      code={SORT_CODE[algorithm]}
      legend={[
        { tone: "compare", label: "comparing" },
        { tone: "swap", label: "swapping / writing" },
        { tone: "active", label: "pivot / key / minimum" },
        { tone: "window", label: "current range" },
        { tone: "done", label: "in final position" },
      ]}
    />
  );
}
