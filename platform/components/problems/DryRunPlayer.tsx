"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Layers, Pause, Play, Rows3 } from "lucide-react";
import type { DryRun } from "@/lib/content/parse-cpp";

/** Split a step body into monospace text and markdown-style tables. */
function blocks(body: string) {
  const out: ({ type: "pre"; text: string } | { type: "table"; rows: string[][] })[] = [];
  let buffer: string[] = [];
  let table: string[][] | null = null;
  const flushPre = () => {
    if (buffer.length) out.push({ type: "pre", text: buffer.join("\n").replace(/^\n+|\n+$/g, "") });
    buffer = [];
  };
  for (const line of body.split("\n")) {
    const isRow = /^\s*\|.*\|\s*$/.test(line);
    if (isRow) {
      if (!table) {
        flushPre();
        table = [];
      }
      if (/^\s*\|[\s:|-]+\|\s*$/.test(line)) continue; // separator
      table.push(
        line
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim()),
      );
    } else {
      if (table) {
        if (table.length) out.push({ type: "table", rows: table });
        table = null;
      }
      buffer.push(line);
    }
  }
  if (table && table.length) out.push({ type: "table", rows: table });
  flushPre();
  return out.filter((b) => b.type === "table" || b.text.trim());
}

function StepBody({ body }: { body: string }) {
  return (
    <div className="space-y-3">
      {blocks(body).map((b, i) =>
        b.type === "pre" ? (
          <pre key={i} className="overflow-x-auto rounded-xl bg-code p-4 font-mono text-[12.5px] leading-relaxed text-fg">
            {b.text}
          </pre>
        ) : (
          <div key={i} className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full border-collapse font-mono text-[12px]">
              <thead>
                <tr className="bg-card-hover">
                  {b.rows[0].map((cell, j) => (
                    <th key={j} className="border-b border-line px-3 py-2 text-left font-semibold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.slice(1).map((row, r) => (
                  <tr key={r} className="even:bg-card-hover/40">
                    {row.map((cell, j) => (
                      <td key={j} className="border-b border-line/60 px-3 py-1.5 whitespace-pre">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      )}
    </div>
  );
}

export function DryRunPlayer({ dryRuns, active }: { dryRuns: DryRun[]; active: boolean }) {
  const [runIndex, setRunIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const run = dryRuns[runIndex];
  const total = run?.steps.length ?? 0;

  const running = playing && step < total - 1;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), 2600);
    return () => window.clearTimeout(id);
  }, [running, step]);

  useEffect(() => {
    if (!active || showAll) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, .cm-editor")) return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, total - 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, showAll, total]);

  if (!run) {
    return <p className="text-sm text-muted">This file has no dry run yet.</p>;
  }

  return (
    <div className="space-y-4">
      {dryRuns.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {dryRuns.map((d, i) => (
            <button
              key={i}
              onClick={() => {
                setRunIndex(i);
                setStep(0);
                setPlaying(false);
              }}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold ${i === runIndex ? "border-accent bg-accent-soft text-fg" : "border-line text-muted"}`}
            >
              Trace {i + 1}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">Tracing</p>
          <p className="font-mono text-sm font-semibold">{run.title}</p>
        </div>
        <button
          onClick={() => setShowAll((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-fg"
        >
          {showAll ? <Layers size={14} /> : <Rows3 size={14} />}
          {showAll ? "Step mode" : "Full trace"}
        </button>
      </div>

      {showAll ? (
        <div className="space-y-5">
          {run.steps.map((s, i) => (
            <div key={i}>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent-soft px-1.5 font-mono text-[11px] text-accent">{i + 1}</span>
                {s.title}
              </p>
              <StepBody body={s.body} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* step dots */}
          <div className="flex flex-wrap gap-1">
            {run.steps.map((s, i) => (
              <button
                key={i}
                title={s.title}
                onClick={() => {
                  setStep(i);
                  setPlaying(false);
                }}
                className={`h-2 rounded-full transition-all ${i === step ? "w-8 bg-gradient-brand" : i < step ? "w-4 bg-accent/50" : "w-4 bg-line"}`}
              />
            ))}
          </div>

          <div key={`${runIndex}-${step}`} className="animate-fade-up card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line bg-card-hover/50 px-4 py-2.5">
              <span className="grid h-7 min-w-7 place-items-center rounded-full bg-gradient-brand px-2 font-mono text-xs font-bold text-white">
                {step + 1}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-sm font-semibold">{run.steps[step].title}</span>
              <span className="font-mono text-xs text-subtle">
                {step + 1}/{total}
              </span>
            </div>
            <div className="p-4">
              <StepBody body={run.steps[step].body} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted transition hover:text-fg disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              onClick={() => {
                if (step >= total - 1) {
                  setStep(0);
                  setPlaying(true);
                } else setPlaying(!running);
              }}
              className="grid h-10 w-10 place-items-center rounded-full bg-gradient-brand text-white shadow-lg shadow-accent/25"
              aria-label={running ? "Pause" : "Play"}
            >
              {running ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <button
              onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
              disabled={step >= total - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-muted transition hover:text-fg disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
            <span className="ml-auto hidden text-xs text-subtle sm:inline">← → to step</span>
          </div>
        </>
      )}
    </div>
  );
}
