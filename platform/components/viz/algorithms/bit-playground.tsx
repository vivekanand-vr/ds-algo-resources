"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { actions } from "@/lib/store";
import { clamp, operations, toBits, toSigned, tricks, type BitWidth } from "@/lib/viz/algorithms/bit-playground";

function BitRow({
  value,
  width,
  onToggle,
  highlight = [],
  tone = "accent",
}: {
  value: number;
  width: BitWidth;
  onToggle?: (position: number) => void;
  highlight?: number[];
  tone?: "accent" | "result";
}) {
  const bits = toBits(value, width);
  return (
    <div className="flex gap-1">
      {bits.map((bit, i) => {
        const position = width - 1 - i;
        const lit = highlight.includes(position);
        const on = bit === 1;
        const base = on
          ? tone === "accent"
            ? "bg-gradient-brand text-white border-transparent shadow shadow-accent/30"
            : "bg-[var(--tone-window)] text-white border-[var(--tone-window)]"
          : "bg-card-hover text-subtle border-line";
        const Tag = onToggle ? "button" : "div";
        return (
          <Tag
            key={i}
            onClick={onToggle ? () => onToggle(position) : undefined}
            title={`bit ${position} (2^${position} = ${2 ** position})`}
            className={`grid h-8 w-7 shrink-0 place-items-center rounded-md border-2 font-mono text-sm font-bold transition ${base} ${
              lit ? "ring-2 ring-[var(--tone-compare)] ring-offset-1 ring-offset-[var(--card)]" : ""
            } ${onToggle ? "cursor-pointer hover:scale-110 active:scale-95" : ""} ${position % 4 === 0 && position !== 0 ? "mr-1.5" : ""}`}
          >
            {bit}
          </Tag>
        );
      })}
    </div>
  );
}

function Decimal({ value, width }: { value: number; width: BitWidth }) {
  return (
    <div className="font-mono text-xs leading-tight">
      <div className="text-sm font-bold">{value}</div>
      <div className="text-subtle">signed {toSigned(value, width)}</div>
      <div className="text-subtle">0x{value.toString(16).toUpperCase().padStart(width / 4, "0")}</div>
    </div>
  );
}

export default function BitPlaygroundViz() {
  const [width, setWidth] = useState<BitWidth>(8);
  const [a, setA] = useState(0b10110100);
  const [b, setB] = useState(0b01101100);
  const [shift, setShift] = useState(2);
  const [k, setK] = useState(2);
  const [interactions, setInteractions] = useState(0);

  const touch = () => {
    const next = interactions + 1;
    setInteractions(next);
    if (next === 3) actions.completeViz("bit-playground");
  };

  const toggleA = (position: number) => {
    setA((v) => clamp(v ^ (1 << position), width));
    touch();
  };
  const toggleB = (position: number) => {
    setB((v) => clamp(v ^ (1 << position), width));
    touch();
  };

  const rows = operations(a, b, shift, width);
  const trickRows = tricks(a, Math.min(k, width - 1), width);
  const input = "w-16 rounded-lg border border-line bg-bg px-2 py-1 font-mono text-sm outline-none focus:border-accent";

  return (
    <div className="flex flex-col gap-4">
      <div className="card flex flex-wrap items-center gap-3 p-3 text-sm">
        <div className="flex gap-1 rounded-xl border border-line p-1">
          {([8, 16] as BitWidth[]).map((w) => (
            <button
              key={w}
              onClick={() => {
                setWidth(w);
                setA((v) => clamp(v, w));
                setB((v) => clamp(v, w));
              }}
              className={`rounded-lg px-3 py-1 font-semibold transition ${width === w ? "bg-gradient-brand text-white" : "text-muted hover:text-fg"}`}
            >
              {w}-bit
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-muted">
          A =
          <input
            className={input}
            value={a}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setA(clamp(Math.trunc(n), width));
            }}
          />
        </label>
        <label className="flex items-center gap-2 text-muted">
          B =
          <input
            className={input}
            value={b}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setB(clamp(Math.trunc(n), width));
            }}
          />
        </label>
        <label className="flex items-center gap-2 text-muted">
          shift k =
          <input type="number" min={0} max={width - 1} className={input} value={shift} onChange={(e) => setShift(Math.max(0, Math.min(width - 1, Number(e.target.value) || 0)))} />
        </label>
        <button
          onClick={() => {
            setA(Math.floor(Math.random() * (1 << width)));
            setB(Math.floor(Math.random() * (1 << width)));
            touch();
          }}
          className="flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-muted hover:text-fg"
        >
          <Shuffle size={14} /> Random
        </button>
        <span className="text-xs text-subtle">Click any bit to flip it.</span>
      </div>

      <div className="card overflow-x-auto p-5">
        <div className="grid min-w-max grid-cols-[90px_auto_110px] items-center gap-x-5 gap-y-3">
          <div className="text-xs text-subtle" />
          <div className="flex gap-1">
            {Array.from({ length: width }, (_, i) => width - 1 - i).map((position) => (
              <div key={position} className={`w-7 text-center font-mono text-[10px] text-subtle ${position % 4 === 0 && position !== 0 ? "mr-1.5" : ""}`}>
                {position}
              </div>
            ))}
          </div>
          <div />
          <div className="font-mono text-lg font-bold text-accent">A</div>
          <BitRow value={a} width={width} onToggle={toggleA} />
          <Decimal value={a} width={width} />
          <div className="font-mono text-lg font-bold text-accent">B</div>
          <BitRow value={b} width={width} onToggle={toggleB} />
          <Decimal value={b} width={width} />
          <div className="col-span-3 my-1 h-px bg-line" />
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <div title={row.explain}>
                <div className="font-mono text-sm font-bold">{row.expression}</div>
                <div className="text-[10px] uppercase tracking-wider text-subtle">{row.label}</div>
              </div>
              <BitRow value={row.value} width={width} tone="result" />
              <Decimal value={row.value} width={width} />
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-subtle">Hover an operation name for what it is good for.</p>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-bold">Classic tricks on n = A ({a})</h3>
          <label className="flex items-center gap-2 text-sm text-muted">
            k =
            <input type="number" min={0} max={width - 1} className={input} value={k} onChange={(e) => setK(Math.max(0, Math.min(width - 1, Number(e.target.value) || 0)))} />
          </label>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {trickRows.map((trick) => (
            <div key={trick.name} className="rounded-xl border border-line bg-bg/40 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{trick.name}</span>
                <code className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-xs text-accent">{trick.expression}</code>
              </div>
              <div className="mt-3 overflow-x-auto">
                <BitRow value={trick.value ?? a} width={width} tone={trick.value === null ? "accent" : "result"} highlight={trick.highlight} />
              </div>
              <div className="mt-2 font-mono text-sm font-bold text-[var(--tone-done)]">
                {trick.value !== null ? `= ${trick.value}` : trick.verdict}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{trick.explain}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
