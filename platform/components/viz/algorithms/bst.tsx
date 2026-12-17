"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import type { Tone } from "@/lib/viz/types";
import { BST_CODE, type BstOp, bstFrames } from "@/lib/viz/algorithms/bst";
import { InputBar, VizShell, parseNumbers, randomInts, usePlayer } from "../player";
import { ModeToggle, TreeView } from "../structures";

export default function BstViz() {
  const [keysText, setKeysText] = useState("50, 30, 70, 20, 40, 60, 80");
  const [keys, setKeys] = useState([50, 30, 70, 20, 40, 60, 80]);
  const [op, setOp] = useState<BstOp>("insert");
  const [keyText, setKeyText] = useState("65");
  const [key, setKey] = useState(65);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => bstFrames(keys, op, key), [keys, op, key]);
  const player = usePlayer(frames, "bst");
  const s = player.frame.state;

  const hidden = useMemo(() => new Set(s.hidden), [s.hidden]);
  const tones: Record<number, Tone> = {};
  const edgeTones: Record<number, Tone> = {};
  for (const id of s.path) {
    tones[id] = "compare";
    edgeTones[id] = "active";
  }
  if (s.active !== null) tones[s.active] = "active";
  if (s.resultNode !== null) {
    tones[s.resultNode] = s.result === "duplicate" ? "bad" : "found";
    edgeTones[s.resultNode] = "done";
  }

  const apply = () => {
    const parsed = parseNumbers(keysText, { min: 0, max: 15 });
    const k = Number(keyText);
    if (!parsed) return setError("Keys must be numbers separated by commas.");
    if (!Number.isInteger(k)) return setError("The key must be a whole number.");
    setError(null);
    setKeys(parsed);
    setKey(k);
  };

  const canCommit = op === "insert" && s.result === "inserted" && !keys.includes(key);

  return (
    <VizShell
      player={player}
      code={BST_CODE[op]}
      input={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <ModeToggle<BstOp>
              value={op}
              onChange={setOp}
              options={[
                { value: "insert", label: "Insert" },
                { value: "search", label: "Search" },
              ]}
            />
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-subtle">
              key
              <input
                value={keyText}
                onChange={(e) => setKeyText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && apply()}
                className="w-20 rounded-lg border border-line bg-bg px-2 py-1.5 font-mono text-sm text-fg outline-none focus:border-accent"
              />
            </label>
            {canCommit && (
              <button
                type="button"
                onClick={() => {
                  const next = [...keys, key];
                  setKeys(next);
                  setKeysText(next.join(", "));
                }}
                className="flex items-center gap-1 rounded-lg border border-emerald-400/60 px-2.5 py-1 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/10"
              >
                <Plus size={13} /> Keep {key} in the tree
              </button>
            )}
          </div>
          <InputBar
            label="Build from"
            value={keysText}
            onChange={setKeysText}
            onApply={apply}
            error={error}
            hint="Keys are inserted in this order (up to 15). The order decides the shape."
            onRandom={() => {
              const next = [...new Set(randomInts(7, 1, 99))];
              setKeysText(next.join(", "));
              setKeys(next);
              const k = Math.floor(Math.random() * 99) + 1;
              setKeyText(String(k));
              setKey(k);
              setError(null);
            }}
          />
        </div>
      }
      stage={<TreeView tree={s.tree} tones={tones} edgeTones={edgeTones} hidden={hidden} />}
      legend={[
        { tone: "active", label: "current node" },
        { tone: "compare", label: "compared on the way" },
        { tone: "found", label: op === "insert" ? "new leaf" : "match" },
      ]}
      aside={
        <div className="card p-4 text-sm">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-subtle">Path</div>
          <p className="font-mono">{s.path.map((id) => s.tree.nodes[id].value).join(" → ") || "—"}</p>
          {s.result && (
            <p className={`mt-2 font-semibold ${s.result === "missing" || s.result === "duplicate" ? "text-rose-500" : "text-emerald-500"}`}>
              {s.result === "found" && `Found ${key}`}
              {s.result === "missing" && `${key} is not in the tree`}
              {s.result === "inserted" && `Inserted ${key}`}
              {s.result === "duplicate" && `${key} already exists`}
            </p>
          )}
        </div>
      }
    />
  );
}
