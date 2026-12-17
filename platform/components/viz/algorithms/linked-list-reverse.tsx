"use client";

import { useMemo, useState } from "react";
import type { Tone } from "@/lib/viz/types";
import { REVERSE_LIST_CODE, reverseListFrames } from "@/lib/viz/algorithms/linked-list-reverse";
import { InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { ListView } from "../structures";

const DEFAULT = "1, 2, 3, 4, 5";

export default function LinkedListReverseViz() {
  const [text, setText] = useState(DEFAULT);
  const [values, setValues] = useState<number[]>([1, 2, 3, 4, 5]);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => reverseListFrames(values), [values]);
  const player = usePlayer(frames, "linked-list-reverse");
  const s = player.frame.state;

  const tones: Record<number, Tone> = {};
  const labels: Record<number, string[]> = {};
  const arrowTones: Record<number, Tone> = {};
  // nodes reachable from prev form the reversed part
  const seen = new Set<number>();
  for (let i = s.prev; i !== null && !seen.has(i); i = s.next[i]) {
    seen.add(i);
    tones[i] = "done";
  }
  if (s.curr !== null) tones[s.curr] = "active";
  if (s.done && s.head !== null) tones[s.head] = "found";
  const addLabel = (i: number | null, label: string) => {
    if (i === null) return;
    labels[i] = [...(labels[i] ?? []), label];
  };
  addLabel(s.prev, "prev");
  addLabel(s.curr, "curr");
  if (s.nextNode !== s.curr) addLabel(s.nextNode, "next");
  if (s.flipped !== null) arrowTones[s.flipped] = "swap";

  const apply = () => {
    const parsed = parseNumbers(text, { min: 1, max: 8 });
    if (!parsed) return setError("Enter 1 to 8 numbers, e.g. 1, 2, 3, 4, 5");
    setError(null);
    setValues(parsed);
  };

  return (
    <VizShell
      player={player}
      code={REVERSE_LIST_CODE}
      input={
        <InputBar
          label="List"
          value={text}
          onChange={setText}
          onApply={apply}
          error={error}
          hint="Up to 8 node values, head first."
          onRandom={() => {
            const next = randomInts(3 + Math.floor(Math.random() * 4), 1, 9);
            setText(next.join(", "));
            setValues(next);
            setError(null);
          }}
        />
      }
      stage={
        <ListView
          values={s.values}
          next={s.next}
          tones={tones}
          labels={labels}
          arrowTones={arrowTones}
          head={s.done ? s.head : null}
        />
      }
      legend={[
        { tone: "active", label: "curr (being rewired)" },
        { tone: "done", label: "already reversed" },
        { tone: "swap", label: "arrow just flipped" },
        { tone: "found", label: "new head" },
      ]}
    />
  );
}
