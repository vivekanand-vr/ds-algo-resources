import type { ReactNode } from "react";
import { CheckCircle2, CircleDashed, CircleDot, RotateCcw } from "lucide-react";
import type { Difficulty, ProblemStatus } from "@/lib/game";

const DIFF_STYLE: Record<Difficulty, string> = {
  easy: "text-[var(--tone-done)] border-[var(--tone-done)]/50 bg-[var(--tone-done)]/10 shadow-[0_0_10px_-4px_var(--tone-done)]",
  medium: "text-[var(--tone-compare)] border-[var(--tone-compare)]/50 bg-[var(--tone-compare)]/10 shadow-[0_0_10px_-4px_var(--tone-compare)]",
  hard: "text-[var(--tone-swap)] border-[var(--tone-swap)]/50 bg-[var(--tone-swap)]/10 shadow-[0_0_10px_-4px_var(--tone-swap)]",
};

const DIFF_DOT: Record<Difficulty, string> = {
  easy: "bg-[var(--tone-done)] shadow-[0_0_6px_var(--tone-done)]",
  medium: "bg-[var(--tone-compare)] shadow-[0_0_6px_var(--tone-compare)]",
  hard: "bg-[var(--tone-swap)] shadow-[0_0_6px_var(--tone-swap)]",
};

export function DifficultyBadge({ difficulty, className = "" }: { difficulty: Difficulty; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${DIFF_STYLE[difficulty]} ${className}`}>
      {difficulty}
    </span>
  );
}

export function DifficultyDot({ difficulty }: { difficulty: Difficulty }) {
  return <span title={difficulty} className={`inline-block h-2 w-2 shrink-0 rotate-45 ${DIFF_DOT[difficulty]}`} />;
}

export function StatusIcon({ status, size = 16 }: { status?: ProblemStatus; size?: number }) {
  if (status === "solved") return <CheckCircle2 size={size} className="text-[var(--tone-done)] drop-shadow-[0_0_4px_var(--tone-done)]" aria-label="Solved" />;
  if (status === "attempted") return <CircleDot size={size} className="text-[var(--tone-compare)]" aria-label="Attempted" />;
  if (status === "revisit") return <RotateCcw size={size} className="text-[var(--tone-window)]" aria-label="Revisit" />;
  return <CircleDashed size={size} className="text-subtle/50" aria-label="Not started" />;
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded border border-line bg-card px-2 py-0.5 text-xs font-medium text-muted ${className}`}>
      {children}
    </span>
  );
}

export function ProgressRing({
  value,
  size = 44,
  stroke = 5,
  color = "var(--accent)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="butt"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center text-[11px] font-bold">{children}</span>}
    </span>
  );
}

export function ProgressBar({ value, color, className = "" }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-sm bg-line ${className}`}>
      <div
        className={`h-full transition-all duration-700 ${color ? "" : "bg-gradient-brand"}`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color, boxShadow: `0 0 8px ${color ?? "var(--accent)"}` }}
      />
    </div>
  );
}
