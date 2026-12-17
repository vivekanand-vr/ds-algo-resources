import type { ReactNode } from "react";
import { CheckCircle2, CircleDashed, CircleDot, RotateCcw } from "lucide-react";
import type { Difficulty, ProblemStatus } from "@/lib/game";

const DIFF_STYLE: Record<Difficulty, string> = {
  easy: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  medium: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
  hard: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25",
};

const DIFF_DOT: Record<Difficulty, string> = {
  easy: "bg-emerald-500",
  medium: "bg-amber-500",
  hard: "bg-rose-500",
};

export function DifficultyBadge({ difficulty, className = "" }: { difficulty: Difficulty; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${DIFF_STYLE[difficulty]} ${className}`}>
      {difficulty}
    </span>
  );
}

export function DifficultyDot({ difficulty }: { difficulty: Difficulty }) {
  return <span title={difficulty} className={`inline-block h-2 w-2 shrink-0 rounded-full ${DIFF_DOT[difficulty]}`} />;
}

export function StatusIcon({ status, size = 16 }: { status?: ProblemStatus; size?: number }) {
  if (status === "solved") return <CheckCircle2 size={size} className="text-emerald-500" aria-label="Solved" />;
  if (status === "attempted") return <CircleDot size={size} className="text-amber-500" aria-label="Attempted" />;
  if (status === "revisit") return <RotateCcw size={size} className="text-sky-500" aria-label="Revisit" />;
  return <CircleDashed size={size} className="text-subtle/50" aria-label="Not started" />;
}

export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-xs font-medium text-muted ${className}`}>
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
          strokeLinecap="round"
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
    <div className={`h-2 overflow-hidden rounded-full bg-line ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-700 ${color ? "" : "bg-gradient-brand"}`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }}
      />
    </div>
  );
}
