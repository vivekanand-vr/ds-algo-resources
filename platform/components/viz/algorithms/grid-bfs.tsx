"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import {
  EMPTY,
  FLOOD_CODE,
  FRESH,
  ROTTING_CODE,
  floodFrames,
  randomCell,
  randomColorGrid,
  randomOrangeGrid,
  rottingFrames,
} from "@/lib/viz/algorithms/grid-bfs";
import { VizShell, usePlayer } from "../player";
import { GridView, ModeToggle } from "../structures";

type Mode = "rotting" | "flood";
type ClickMode = "start" | "paint";

const DEFAULT_ORANGES = [
  [2, 1, 1],
  [1, 1, 0],
  [0, 1, 1],
];

const DEFAULT_COLORS = [
  [1, 1, 1, 0],
  [1, 1, 0, 2],
  [1, 0, 1, 2],
  [2, 1, 1, 1],
];

const PALETTE = [
  "bg-sky-400/80 border-sky-300",
  "bg-amber-300/90 border-amber-200",
  "bg-emerald-400/80 border-emerald-300",
  "bg-fuchsia-500/80 border-fuchsia-400",
];

const SIZES: [number, number][] = [
  [3, 3],
  [4, 5],
  [6, 6],
];

const same = (cell: [number, number] | null, r: number, c: number) => !!cell && cell[0] === r && cell[1] === c;
const inList = (list: [number, number][], r: number, c: number) => list.some(([a, b]) => a === r && b === c);

export default function GridBfsViz() {
  const [mode, setMode] = useState<Mode>("rotting");
  const [oranges, setOranges] = useState(DEFAULT_ORANGES);
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [start, setStart] = useState<[number, number]>([0, 0]);
  const [newColor, setNewColor] = useState(3);
  const [clickMode, setClickMode] = useState<ClickMode>("start");

  // keep the start cell inside the grid if the size changed
  const startRow = Math.min(start[0], colors.length - 1);
  const startCol = Math.min(start[1], colors[0].length - 1);
  const safeStart: [number, number] = [startRow, startCol];

  const frames = useMemo(
    () => (mode === "rotting" ? rottingFrames(oranges) : floodFrames(colors, startRow, startCol, newColor)),
    [mode, oranges, colors, startRow, startCol, newColor],
  );
  const player = usePlayer(frames, "grid-bfs");
  const s = player.frame.state;

  const onCellClick = (r: number, c: number) => {
    if (mode === "rotting") {
      setOranges((g) => g.map((row, i) => row.map((v, j) => (i === r && j === c ? (v + 1) % 3 : v))));
    } else if (clickMode === "start") {
      setStart([r, c]);
    } else {
      setColors((g) => g.map((row, i) => row.map((v, j) => (i === r && j === c ? (v + 1) % PALETTE.length : v))));
    }
  };

  const randomize = (rows: number, cols: number) => {
    if (mode === "rotting") setOranges(randomOrangeGrid(rows, cols));
    else {
      setColors(randomColorGrid(rows, cols));
      setStart(randomCell(rows, cols));
    }
  };

  const currentRows = mode === "rotting" ? oranges.length : colors.length;
  const currentCols = mode === "rotting" ? oranges[0].length : colors[0].length;

  const stage = (
    <div className="flex flex-col items-center gap-4">
      {mode === "rotting" && (
        <div className="flex items-center gap-3 font-mono text-sm">
          <span className="rounded-full bg-accent-soft px-3 py-1 font-bold">⏱ minute {s.minutes}</span>
          {s.answer !== null && (
            <span className={`animate-pop rounded-full px-3 py-1 font-bold ${s.answer === -1 ? "bg-rose-500 text-white" : "bg-emerald-400 text-black"}`}>
              answer = {s.answer}
            </span>
          )}
        </div>
      )}
      <GridView
        grid={s.grid}
        onCellClick={onCellClick}
        renderCell={(value, r, c) => {
          const active = same(s.active, r, c);
          const changed = inList(s.changed, r, c);
          const queued = inList(s.queued, r, c);
          const ring = active ? "ring-4 ring-violet-500/70 scale-110 z-10" : changed ? "ring-4 ring-pink-500/60" : queued ? "ring-2 ring-sky-400/70" : "";
          if (mode === "rotting") {
            const minute = s.rotMinute[`${r},${c}`];
            if (value === EMPTY) return { className: `border-line bg-bg ${ring}`, content: null, title: "empty" };
            if (value === FRESH) return { className: `border-amber-300/70 bg-amber-300/25 ${ring}`, content: "🍊", title: "fresh" };
            return {
              className: `border-lime-700/60 bg-lime-900/40 ${ring}`,
              content: (
                <span className="relative">
                  🤢
                  {minute !== undefined && (
                    <span className="absolute -right-3 -top-2 rounded-full bg-fg px-1 font-mono text-[9px] font-bold text-bg">{minute}</span>
                  )}
                </span>
              ),
              title: "rotten",
            };
          }
          const isStart = r === safeStart[0] && c === safeStart[1];
          return {
            className: `${PALETTE[value % PALETTE.length]} ${ring}`,
            content: isStart ? <span className="text-base">📍</span> : null,
            title: `colour ${value}`,
          };
        }}
      />
    </div>
  );

  const btn = "rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-muted transition hover:border-accent hover:text-fg";

  return (
    <VizShell
      player={player}
      code={mode === "rotting" ? ROTTING_CODE : FLOOD_CODE}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <ModeToggle<Mode>
              value={mode}
              onChange={setMode}
              options={[
                { value: "rotting", label: "🍊 Rotting oranges" },
                { value: "flood", label: "🎨 Flood fill" },
              ]}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-subtle">Size</span>
            {SIZES.map(([rows, cols]) => (
              <button key={`${rows}x${cols}`} type="button" className={btn} onClick={() => randomize(rows, cols)}>
                {rows}×{cols}
              </button>
            ))}
            <button type="button" className={`${btn} flex items-center gap-1`} onClick={() => randomize(currentRows, currentCols)}>
              <Shuffle size={13} /> Random
            </button>
          </div>
          {mode === "rotting" ? (
            <p className="text-xs text-subtle">Click a cell to cycle it: empty → 🍊 fresh → 🤢 rotten. The animation restarts with your grid.</p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-subtle">Click to</span>
              <ModeToggle<ClickMode>
                value={clickMode}
                onChange={setClickMode}
                options={[
                  { value: "start", label: "📍 set start" },
                  { value: "paint", label: "🖌 change colour" },
                ]}
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-subtle">New colour</span>
              <div className="flex gap-1.5">
                {PALETTE.map((cls, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`colour ${i}`}
                    onClick={() => setNewColor(i)}
                    className={`h-7 w-7 rounded-md border-2 transition ${cls} ${newColor === i ? "scale-110 ring-2 ring-accent" : "opacity-70"}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      }
      stage={stage}
      legend={[
        { tone: "active", label: "cell being expanded" },
        { tone: "swap", label: mode === "rotting" ? "just rotted" : "just painted" },
        { tone: "window", label: "waiting in queue" },
      ]}
      aside={
        <div className="card p-4 text-sm">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-subtle">Why BFS?</div>
          <p className="text-muted">
            {mode === "rotting"
              ? "All rotten oranges start in the queue together, so the queue holds one ring of cells per minute. The number of layers is the answer."
              : "Each cell is painted when it is enqueued, so a cell is never added twice. DFS works too; BFS just spreads in rings from the start."}
          </p>
          <p className="mt-2 font-mono text-xs text-subtle">queue size: {s.queued.length}</p>
        </div>
      }
    />
  );
}
