"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { ArrayCells, InputBar, VizShell, usePlayer } from "../player";
import { StackColumn } from "./monotonic-stack";
import { BALANCED_CODE, bracketFrames } from "@/lib/viz/algorithms/balanced-parentheses";

const SAMPLES = ["{[()()]}", "([)]", "(()", "{[]}()", "())(", "[{()}](){}", "((([])))"];

export default function BalancedParenthesesViz() {
  const [text, setText] = useState("{[()()]}");
  const [value, setValue] = useState("{[()()]}");
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => bracketFrames(value), [value]);
  const player = usePlayer(frames, "balanced-parentheses");
  const { state } = player.frame;

  return (
    <VizShell
      player={player}
      input={
        <InputBar
          label="Brackets"
          value={text}
          onChange={setText}
          onApply={() => {
            const trimmed = text.replace(/\s+/g, "");
            if (!trimmed.length || trimmed.length > 16) {
              setError("Enter 1 to 16 characters, e.g. {[()]}");
              return;
            }
            setError(null);
            setValue(trimmed);
          }}
          onRandom={() => {
            const pick = SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
            setText(pick);
            setValue(pick);
            setError(null);
          }}
          error={error}
        />
      }
      stage={
        <div className="flex flex-col items-center gap-4">
          <ArrayCells values={state.chars} tones={state.tones} pointers={state.pointers} cellSize={42} />
          {state.verdict && (
            <div
              className={`animate-pop flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
                state.verdict === "valid" ? "bg-[var(--tone-done)]/15 text-[var(--tone-done)]" : "bg-[var(--tone-bad)]/15 text-[var(--tone-bad)]"
              }`}
            >
              {state.verdict === "valid" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {state.verdict === "valid" ? "Balanced" : "Not balanced"}
            </div>
          )}
        </div>
      }
      code={BALANCED_CODE}
      legend={[
        { tone: "active", label: "current char" },
        { tone: "window", label: "waiting on stack" },
        { tone: "found", label: "matching pair" },
        { tone: "done", label: "closed" },
        { tone: "bad", label: "problem" },
      ]}
      aside={
        <StackColumn
          title="Openers"
          items={state.stack.map((index) => ({ key: index, label: state.chars[index] }))}
          focusIndex={state.focus === null ? null : state.stack.indexOf(state.focus)}
        />
      }
    />
  );
}
