"use client";

import { addDays, dayKey } from "@/lib/game";

/** GitHub-style activity grid for the last `weeks` weeks. */
export function Heatmap({ activity, weeks = 20 }: { activity: Record<string, number>; weeks?: number }) {
  const today = new Date();
  const start = addDays(today, -(weeks * 7 - 1) - today.getDay());
  const days = Array.from({ length: weeks * 7 + today.getDay() + 1 }, (_, i) => addDays(start, i));
  const columns: Date[][] = [];
  days.forEach((d, i) => {
    if (i % 7 === 0) columns.push([]);
    columns[columns.length - 1].push(d);
  });
  const level = (n: number) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);
  const fills = [
    "bg-line/60",
    "bg-[var(--tone-active)]/30",
    "bg-[var(--tone-active)]/55",
    "bg-[var(--tone-active)]/75",
    "bg-gradient-to-br from-[var(--tone-active)] to-[var(--tone-compare)]",
  ];
  const months: { label: string; col: number }[] = [];
  columns.forEach((col, i) => {
    const first = col[0];
    if (first.getDate() <= 7) months.push({ label: first.toLocaleString(undefined, { month: "short" }), col: i });
  });
  const total = Object.values(activity).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="relative inline-block">
          <div className="mb-1 flex h-4 text-[10px] text-subtle">
            {columns.map((_, i) => (
              <span key={i} className="w-[15px] shrink-0">
                {months.find((m) => m.col === i)?.label ?? ""}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {columns.map((col, i) => (
              <div key={i} className="flex flex-col gap-[3px]">
                {col.map((d) => {
                  const key = dayKey(d);
                  const n = activity[key] ?? 0;
                  const future = d > today;
                  return (
                    <span
                      key={key}
                      title={`${d.toLocaleDateString()}: ${n} action${n === 1 ? "" : "s"}`}
                      className={`h-3 w-3 rounded-[3px] ${future ? "opacity-0" : fills[level(n)]} ${key === dayKey(today) ? "ring-1 ring-accent" : ""}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-subtle">
        <span>{total} actions in total</span>
        <span className="flex items-center gap-1">
          Less
          {fills.map((f, i) => (
            <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${f}`} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
