"use client";

import { useMemo, useState } from "react";
import { InputBar, VizShell, randomInts, toneText, usePlayer } from "../player";
import { DUTCH_FLAG_CODE, dutchFlagFrames, type DutchFlagState } from "@/lib/viz/algorithms/dutch-flag";

const DEFAULT = [2, 0, 2, 1, 1, 0, 1, 2, 0];
const COLORS = ["bg-[var(--tone-bad)] border-[var(--tone-bad)] text-white", "bg-slate-100 border-slate-300 text-slate-900", "bg-[var(--tone-window)] border-[var(--tone-window)] text-white"];
const CELL = 48;

function Stage({ state }: { state: DutchFlagState }) {
  const zone = (i: number) => (i < state.low ? "0s" : i < state.mid ? "1s" : i > state.high ? "2s" : "?");
  return (
    <div className="inline-flex flex-col items-start">
      <div className="mb-1 flex gap-1.5">
        {state.values.map((_, i) => (
          <div key={i} style={{ width: CELL }} className={`text-center font-mono text-[10px] uppercase ${zone(i) === "?" ? "text-subtle" : "text-muted"}`}>
            {zone(i)}
          </div>
        ))}
      </div>
      <div className="flex gap-1.5">
        {state.values.map((value, i) => {
          const unknown = i >= state.mid && i <= state.high;
          return (
            <div
              key={i}
              style={{ width: CELL, height: CELL }}
              className={`grid place-items-center rounded-xl border-2 font-mono text-base font-bold transition-all duration-300 ${COLORS[value] ?? COLORS[1]} ${
                state.swapping.includes(i) ? "-translate-y-2 ring-4 ring-[var(--tone-compare)]/60" : ""
              } ${unknown ? "opacity-60" : ""}`}
            >
              {value}
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex gap-1.5">
        {state.values.map((_, i) => (
          <div key={i} style={{ width: CELL }} className="text-center font-mono text-[11px] text-subtle">
            {i}
          </div>
        ))}
      </div>
      <div className="mt-1 flex min-h-[40px] gap-1.5">
        {state.values.map((_, i) => (
          <div key={i} style={{ width: CELL }} className="flex flex-col items-center">
            {state.pointers
              .filter((p) => p.index === i)
              .map((p) => (
                <span key={p.label} className={`flex flex-col items-center font-mono text-xs font-bold leading-tight ${toneText(p.tone)}`}>
                  <span>▲</span>
                  <span>{p.label}</span>
                </span>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DutchFlagViz() {
  const [text, setText] = useState(DEFAULT.join(", "));
  const [values, setValues] = useState(DEFAULT);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => dutchFlagFrames(values), [values]);
  const player = usePlayer(frames, "dutch-flag");

  return (
    <VizShell
      player={player}
      input={
        <InputBar
          label="0s, 1s and 2s"
          value={text}
          onChange={setText}
          onApply={() => {
            const parsed = text
              .split(/[\s,]+/)
              .filter(Boolean)
              .map(Number);
            if (parsed.length < 1 || parsed.length > 14 || parsed.some((n) => n !== 0 && n !== 1 && n !== 2)) {
              setError("Enter 1 to 14 values, each 0, 1 or 2.");
              return;
            }
            setError(null);
            setValues(parsed);
          }}
          onRandom={() => {
            const next = randomInts(11, 0, 2);
            setText(next.join(", "));
            setValues(next);
            setError(null);
          }}
          error={error}
        />
      }
      stage={<Stage state={player.frame.state} />}
      code={DUTCH_FLAG_CODE}
      aside={
        <div className="card space-y-2 p-4 text-sm">
          <div className="label-retro text-subtle">Zones</div>
          {[
            ["0", "[0 .. low-1] all 0s", COLORS[0]],
            ["1", "[low .. mid-1] all 1s", COLORS[1]],
            ["?", "[mid .. high] unknown", "border-line bg-card-hover text-subtle"],
            ["2", "[high+1 .. n-1] all 2s", COLORS[2]],
          ].map(([value, label, cls]) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`grid h-6 w-6 place-items-center rounded-md border-2 font-mono text-xs font-bold ${cls}`}>{value}</span>
              <span className="font-mono text-xs text-muted">{label}</span>
            </div>
          ))}
        </div>
      }
    />
  );
}
