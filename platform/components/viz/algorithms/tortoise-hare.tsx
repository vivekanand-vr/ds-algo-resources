"use client";

import { useMemo, useState } from "react";
import type { Tone } from "@/lib/viz/types";
import { TORTOISE_HARE_CODE, tortoiseHareFrames } from "@/lib/viz/algorithms/tortoise-hare";
import { InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { ListView } from "../structures";

export default function TortoiseHareViz() {
  const [text, setText] = useState("3, 1, 4, 1, 5, 9, 2");
  const [posText, setPosText] = useState("2");
  const [input, setInput] = useState({ values: [3, 1, 4, 1, 5, 9, 2], pos: 2 });
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => tortoiseHareFrames(input.values, input.pos), [input]);
  const player = usePlayer(frames, "tortoise-hare");
  const s = player.frame.state;

  const tones: Record<number, Tone> = {};
  const labels: Record<number, string[]> = {};
  const add = (i: number | null, label: string) => {
    if (i === null) return;
    labels[i] = [...(labels[i] ?? []), label];
  };
  if (input.pos >= 0) {
    // nodes on the loop are tinted
    for (let i = input.pos; i < s.values.length; i++) tones[i] = "window";
  }
  if (s.meet !== null && s.phase === 2 && s.answer === null) tones[s.meet] = "swap";
  if (s.slow !== null) tones[s.slow] = "active";
  if (s.fast !== null && s.phase === 1) tones[s.fast] = s.fast === s.slow ? "swap" : "compare";
  if (s.entry !== null) tones[s.entry] = s.entry === s.slow ? "swap" : "compare";
  if (typeof s.answer === "number") tones[s.answer] = "found";
  add(s.slow, "🐢 slow");
  if (s.phase === 1) add(s.fast, "🐇 fast");
  if (s.phase === 2) add(s.entry, "entry");

  const lastIndex = s.values.length - 1;
  const arrowTones: Record<number, Tone> = {};
  if (input.pos >= 0) arrowTones[lastIndex] = "window";

  const apply = () => {
    const values = parseNumbers(text, { min: 2, max: 8 });
    const pos = Number(posText);
    if (!values) return setError("Enter 2 to 8 numbers.");
    if (!Number.isInteger(pos) || pos < -1 || pos >= values.length)
      return setError(`Cycle position must be -1 (no loop) or 0..${values.length - 1}.`);
    setError(null);
    setInput({ values, pos });
  };

  return (
    <VizShell
      player={player}
      code={TORTOISE_HARE_CODE}
      input={
        <InputBar
          label="List"
          value={text}
          onChange={setText}
          onApply={apply}
          error={error}
          hint="The last node links back to the node at the cycle position (-1 means no cycle)."
          onRandom={() => {
            const values = randomInts(4 + Math.floor(Math.random() * 4), 1, 9);
            const pos = Math.random() < 0.25 ? -1 : Math.floor(Math.random() * values.length);
            setText(values.join(", "));
            setPosText(String(pos));
            setInput({ values, pos });
            setError(null);
          }}
        >
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
            pos
            <input
              value={posText}
              onChange={(e) => setPosText(e.target.value)}
              className="w-14 rounded-lg border border-line bg-bg px-2 py-1.5 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </label>
        </InputBar>
      }
      stage={<ListView values={s.values} next={s.next} tones={tones} labels={labels} arrowTones={arrowTones} head={0} />}
      legend={[
        { tone: "active", label: "slow (tortoise)" },
        { tone: "compare", label: "fast (hare) / entry" },
        { tone: "swap", label: "meeting point" },
        { tone: "window", label: "nodes on the loop" },
        { tone: "found", label: "loop start" },
      ]}
      aside={
        <div className="card p-4 text-sm">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-subtle">Result</div>
          {s.answer === null && <p className="text-muted">Phase {s.phase}: {s.phase === 1 ? "is there a loop?" : "where does it start?"}</p>}
          {s.answer === "none" && <p className="font-semibold text-emerald-500">No cycle. The list ends in null.</p>}
          {typeof s.answer === "number" && (
            <p className="font-semibold text-emerald-500">
              Cycle starts at index {s.answer} (value {s.values[s.answer]}).
            </p>
          )}
        </div>
      }
    />
  );
}
