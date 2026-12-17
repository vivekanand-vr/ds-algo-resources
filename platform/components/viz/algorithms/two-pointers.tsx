"use client";

import { useMemo, useState } from "react";
import { ArrayCells, InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { TWO_POINTERS_CODE, twoPointerFrames } from "@/lib/viz/algorithms/two-pointers";

const DEFAULT = [1, 3, 4, 6, 8, 11, 14, 17];

export default function TwoPointersViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [targetText, setTargetText] = useState("19");
  const [values, setValues] = useState(DEFAULT);
  const [target, setTarget] = useState(19);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => twoPointerFrames(values, target), [values, target]);
  const player = usePlayer(frames, "two-pointers");
  const { state } = player.frame;

  const apply = () => {
    const parsed = parseNumbers(text, { min: 2, max: 14 });
    const t = Number(targetText);
    if (!parsed || !Number.isFinite(t)) {
      setError("Enter 2 to 14 numbers and a numeric target.");
      return;
    }
    const sorted = [...parsed].sort((a, b) => a - b);
    setError(null);
    setValues(sorted);
    setText(sorted.join(", "));
    setTarget(Math.trunc(t));
  };

  return (
    <VizShell
      player={player}
      input={
        <InputBar
          label="Sorted array"
          value={text}
          onChange={setText}
          onApply={apply}
          onRandom={() => {
            const next = randomInts(9, 1, 40).sort((a, b) => a - b);
            const i = Math.floor(Math.random() * 4);
            const j = 4 + Math.floor(Math.random() * 5);
            const t = Math.random() < 0.8 ? next[i] + next[j] : 100;
            setValues(next);
            setText(next.join(", "));
            setTarget(t);
            setTargetText(String(t));
            setError(null);
          }}
          error={error}
          hint="Values are sorted for you: the trick only works on sorted input."
        >
          <label className="text-xs font-semibold uppercase tracking-wider text-subtle">Target</label>
          <input
            value={targetText}
            onChange={(e) => setTargetText(e.target.value)}
            className="w-20 rounded-lg border border-line bg-bg px-3 py-1.5 font-mono text-sm outline-none focus:border-accent"
          />
        </InputBar>
      }
      stage={<ArrayCells values={state.values} tones={state.tones} pointers={state.pointers} range={state.range} />}
      code={TWO_POINTERS_CODE}
      legend={[
        { tone: "compare", label: "pair being summed" },
        { tone: "found", label: "pair found" },
        { tone: "dim", label: "ruled out" },
      ]}
    />
  );
}
