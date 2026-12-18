"use client";

import { useMemo, useState } from "react";
import { Crown, Undo2 } from "lucide-react";
import { N_QUEENS_CODE, type QueensState, nQueensFrames } from "@/lib/viz/algorithms/n-queens";
import { VizShell, usePlayer } from "../player";
import { ModeToggle } from "../structures";

const same = (a: [number, number] | null, r: number, c: number) => !!a && a[0] === r && a[1] === c;

function Board({ state }: { state: QueensState }) {
  const size = state.n <= 4 ? 64 : state.n === 5 ? 56 : 50;
  return (
    <div
      className={`inline-grid overflow-hidden rounded-xl border-2 transition-colors ${state.justSolved ? "border-[var(--tone-done)] shadow-lg shadow-[var(--tone-done)]/30" : "border-line-strong"}`}
      style={{ gridTemplateColumns: `repeat(${state.n}, ${size}px)` }}
    >
      {Array.from({ length: state.n }, (_, r) =>
        Array.from({ length: state.n }, (_, c) => {
          const dark = (r + c) % 2 === 1;
          const hasQueen = state.queens[r] === c;
          const trying = same(state.trying, r, c);
          const attacker = same(state.attacker, r, c);
          const onLine = state.attackLine.some(([lr, lc]) => lr === r && lc === c);
          const removed = same(state.removed, r, c);
          let cls = dark ? "bg-line-strong/60" : "bg-card-hover";
          if (onLine) cls = "bg-[var(--tone-bad)]/30";
          if (trying) cls = state.attacker ? "bg-[var(--tone-bad)]/70" : "bg-[var(--tone-done)]/70";
          if (attacker) cls = "bg-[var(--tone-bad)]";
          if (hasQueen && state.justSolved) cls = "bg-[var(--tone-done)]";
          return (
            <div key={`${r}-${c}`} style={{ width: size, height: size }} className={`grid place-items-center text-3xl transition-colors duration-300 ${cls}`}>
              {hasQueen && <Crown className="animate-pop h-[55%] w-[55%] drop-shadow-[0_0_6px_currentColor]" />}
              {!hasQueen && trying && <Crown className={`animate-pop h-[55%] w-[55%] opacity-70 ${state.attacker ? "animate-wiggle" : ""}`} />}
              {removed && <Undo2 className="h-[45%] w-[45%] opacity-40" />}
            </div>
          );
        }),
      )}
    </div>
  );
}

function MiniBoard({ queens }: { queens: number[] }) {
  const n = queens.length;
  return (
    <div className="inline-grid gap-px rounded bg-line p-px" style={{ gridTemplateColumns: `repeat(${n}, 10px)` }}>
      {Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => (
          <div key={`${r}-${c}`} className={`h-2.5 w-2.5 ${queens[r] === c ? "bg-accent" : "bg-card"}`} />
        )),
      )}
    </div>
  );
}

export default function NQueensViz() {
  const [n, setN] = useState(4);
  const [firstOnly, setFirstOnly] = useState(true);
  const frames = useMemo(() => nQueensFrames(n, firstOnly), [n, firstOnly]);
  const player = usePlayer(frames, "n-queens");
  const s = player.frame.state;

  return (
    <VizShell
      player={player}
      code={N_QUEENS_CODE}
      input={
        <div className="flex flex-wrap items-center gap-3">
          <span className="label-retro text-subtle">Board</span>
          <ModeToggle<string>
            value={String(n)}
            onChange={(v) => setN(Number(v))}
            options={[4, 5, 6].map((k) => ({ value: String(k), label: `${k}×${k}` }))}
          />
          <ModeToggle<string>
            value={firstOnly ? "first" : "all"}
            onChange={(v) => setFirstOnly(v === "first")}
            options={[
              { value: "first", label: "First solution" },
              { value: "all", label: "All solutions" },
            ]}
          />
          <span className="text-xs text-subtle">{frames.length} steps</span>
        </div>
      }
      stage={<Board state={s} />}
      legend={[
        { tone: "found", label: "safe to place" },
        { tone: "bad", label: "attacked / attacker" },
        { tone: "done", label: "solved board" },
      ]}
      aside={
        <div className="card p-4">
          <div className="mb-2 label-retro text-subtle">Solutions found: {s.solutions.length}</div>
          <div className="flex flex-wrap gap-2">
            {s.solutions.length === 0 && <span className="font-mono text-xs text-subtle">none yet</span>}
            {s.solutions.map((sol, i) => (
              <div key={i} className="animate-pop flex flex-col items-center gap-1">
                <MiniBoard queens={sol} />
                <span className="font-mono text-[10px] text-subtle">#{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      }
    />
  );
}
