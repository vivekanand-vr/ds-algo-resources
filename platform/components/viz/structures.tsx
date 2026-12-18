"use client";

// SVG / grid renderers shared by the list, tree, graph and grid visualizers.

import type { ReactNode } from "react";
import type { Tone } from "@/lib/viz/types";
import type { BinaryTree } from "@/lib/viz/structures";
import { edgeKey } from "@/lib/viz/structures";

// ---------------------------------------------------------------------------
// Colours for SVG shapes (work in light and dark themes)
// ---------------------------------------------------------------------------

export function toneSvg(tone: Tone | undefined): { fill: string; stroke: string; text: string; opacity?: number } {
  switch (tone) {
    case "active":
      return { fill: "var(--tone-active)", stroke: "var(--tone-active)", text: "#ffffff" };
    case "compare":
      return { fill: "var(--tone-compare)", stroke: "var(--tone-compare)", text: "#1a0533" };
    case "swap":
      return { fill: "var(--tone-swap)", stroke: "var(--tone-swap)", text: "#ffffff" };
    case "done":
      return { fill: "var(--tone-done)", stroke: "var(--tone-found)", text: "#ffffff" };
    case "found":
      return { fill: "var(--tone-found)", stroke: "var(--tone-done)", text: "#04261b" };
    case "window":
      return { fill: "color-mix(in oklab, var(--tone-window) 22%, transparent)", stroke: "var(--tone-window)", text: "var(--fg)" };
    case "bad":
      return { fill: "var(--tone-bad)", stroke: "var(--tone-bad)", text: "#ffffff" };
    case "dim":
      return { fill: "var(--card)", stroke: "var(--line)", text: "var(--fg-subtle)", opacity: 0.45 };
    default:
      return { fill: "var(--card-hover)", stroke: "var(--line-strong)", text: "var(--fg)" };
  }
}

export function edgeColor(tone: Tone | undefined) {
  switch (tone) {
    case "active":
      return "var(--tone-active)";
    case "compare":
      return "var(--tone-compare)";
    case "swap":
      return "var(--tone-swap)";
    case "done":
    case "found":
      return "var(--tone-done)";
    case "window":
      return "var(--tone-window)";
    case "bad":
      return "var(--tone-bad)";
    case "dim":
      return "var(--line)";
    default:
      return "var(--line-strong)";
  }
}

function ArrowDefs({ id }: { id: string }) {
  const tones: (Tone | "default")[] = ["default", "active", "compare", "swap", "done", "bad", "window", "dim"];
  return (
    <defs>
      {tones.map((tone) => (
        <marker
          key={tone}
          id={`${id}-${tone}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10 z" fill={edgeColor(tone === "default" ? undefined : tone)} />
        </marker>
      ))}
    </defs>
  );
}

const svgTransition = { transition: "all 0.45s cubic-bezier(0.3, 0.9, 0.3, 1)" };

// ---------------------------------------------------------------------------
// Binary tree
// ---------------------------------------------------------------------------

interface TreeViewProps {
  tree: BinaryTree;
  tones?: Record<number, Tone>;
  /** keyed by CHILD id: the edge from its parent */
  edgeTones?: Record<number, Tone>;
  hidden?: Set<number>;
  /** small label above a node (e.g. "curr") */
  labels?: Record<number, string>;
  /** small badge below a node (e.g. visit order) */
  badges?: Record<number, string>;
}

export function TreeView({ tree, tones = {}, edgeTones = {}, hidden, labels = {}, badges = {} }: TreeViewProps) {
  const xGap = 56;
  const yGap = 78;
  const radius = 21;
  const visible = tree.nodes.filter((n) => !hidden?.has(n.id));
  if (tree.root === null || visible.length === 0) {
    return <p className="text-sm text-muted">The tree is empty.</p>;
  }
  const maxX = Math.max(...tree.nodes.map((n) => n.x));
  const maxY = Math.max(...tree.nodes.map((n) => n.y));
  const width = (maxX + 1) * xGap + 40;
  const height = (maxY + 1) * yGap + 40;
  const pos = (id: number) => ({ cx: 20 + tree.nodes[id].x * xGap + xGap / 2, cy: 34 + tree.nodes[id].y * yGap });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="max-w-full" role="img" aria-label="Binary tree">
      {visible.map((node) =>
        [node.left, node.right].map((child) => {
          if (child === null || hidden?.has(child)) return null;
          const a = pos(node.id);
          const b = pos(child);
          const tone = edgeTones[child];
          return (
            <line
              key={`${node.id}-${child}`}
              x1={a.cx}
              y1={a.cy}
              x2={b.cx}
              y2={b.cy}
              stroke={edgeColor(tone)}
              strokeWidth={tone && tone !== "dim" ? 3.5 : 2}
              style={svgTransition}
            />
          );
        }),
      )}
      {visible.map((node) => {
        const { cx, cy } = pos(node.id);
        const colors = toneSvg(tones[node.id]);
        return (
          <g key={node.id} style={{ ...svgTransition, transform: `translate(${cx}px, ${cy}px)` }} opacity={colors.opacity ?? 1}>
            <circle r={radius} fill={colors.fill} stroke={colors.stroke} strokeWidth={2.5} style={svgTransition} />
            <text textAnchor="middle" dy="0.35em" fontSize={14} fontWeight={700} fill={colors.text} className="font-mono">
              {node.value}
            </text>
            {labels[node.id] && (
              <text textAnchor="middle" y={-radius - 7} fontSize={11} fontWeight={700} fill="var(--accent)" className="font-mono">
                {labels[node.id]}
              </text>
            )}
            {badges[node.id] && (
              <g transform={`translate(${radius - 2}, ${-radius + 2})`}>
                <circle r={9} fill="var(--accent-2)" />
                <text textAnchor="middle" dy="0.35em" fontSize={10} fontWeight={800} fill="#fff">
                  {badges[node.id]}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Linked list
// ---------------------------------------------------------------------------

interface ListViewProps {
  values: (number | string)[];
  /** next[i] = index of the node i points to, or null */
  next: (number | null)[];
  tones?: Record<number, Tone>;
  /** pointer names shown above each node */
  labels?: Record<number, string[]>;
  /** tone per arrow, keyed by source node index */
  arrowTones?: Record<number, Tone>;
  /** show a "head" flag on this node */
  head?: number | null;
}

export function ListView({ values, next, tones = {}, labels = {}, arrowTones = {}, head }: ListViewProps) {
  const nodeW = 52;
  const nodeH = 40;
  const step = 98;
  const top = 58;
  const width = values.length * step + 20;
  const height = top + nodeH + 92;
  const left = (i: number) => 20 + i * step;
  const midY = top + nodeH / 2;
  const markerId = "list-arrow";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="max-w-full" role="img" aria-label="Linked list">
      <ArrowDefs id={markerId} />
      {next.map((target, i) => {
        const tone = arrowTones[i];
        const stroke = edgeColor(tone);
        const marker = `url(#${markerId}-${tone ?? "default"})`;
        const strokeWidth = tone ? 3 : 2;
        if (target === null) {
          // null pointer: a short arrow down to a ∅ symbol
          const x = left(i) + nodeW / 2;
          return (
            <g key={i} style={svgTransition}>
              <line x1={x} y1={top + nodeH} x2={x} y2={top + nodeH + 22} stroke={stroke} strokeWidth={strokeWidth} markerEnd={marker} />
              <text x={x} y={top + nodeH + 40} textAnchor="middle" fontSize={12} fill="var(--fg-subtle)" className="font-mono">
                null
              </text>
            </g>
          );
        }
        if (target === i + 1) {
          return (
            <line
              key={i}
              x1={left(i) + nodeW}
              y1={midY}
              x2={left(target) - 3}
              y2={midY}
              stroke={stroke}
              strokeWidth={strokeWidth}
              markerEnd={marker}
              style={svgTransition}
            />
          );
        }
        if (target === i - 1) {
          return (
            <line
              key={i}
              x1={left(i)}
              y1={midY}
              x2={left(target) + nodeW + 3}
              y2={midY}
              stroke={stroke}
              strokeWidth={strokeWidth}
              markerEnd={marker}
              style={svgTransition}
            />
          );
        }
        // a long jump (cycle back-edge): curve underneath
        const x1 = left(i) + nodeW / 2 + (target === i ? 12 : 0);
        const x2 = left(target) + nodeW / 2 - (target === i ? 12 : 0);
        const y = top + nodeH;
        return (
          <path
            key={i}
            d={`M ${x1} ${y} C ${x1} ${y + 70}, ${x2} ${y + 70}, ${x2} ${y + 4}`}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray="6 4"
            markerEnd={marker}
            style={svgTransition}
          />
        );
      })}
      {values.map((value, i) => {
        const colors = toneSvg(tones[i]);
        const names = labels[i] ?? [];
        return (
          <g key={i} opacity={colors.opacity ?? 1}>
            <rect
              x={left(i)}
              y={top}
              width={nodeW}
              height={nodeH}
              rx={10}
              fill={colors.fill}
              stroke={colors.stroke}
              strokeWidth={2.5}
              style={svgTransition}
            />
            <text x={left(i) + nodeW / 2} y={midY} dy="0.35em" textAnchor="middle" fontSize={15} fontWeight={700} fill={colors.text} className="font-mono">
              {value}
            </text>
            {head === i && (
              <text x={left(i) + nodeW / 2} y={top - 40} textAnchor="middle" fontSize={11} fontWeight={800} fill="var(--accent-2)" className="font-mono">
                HEAD
              </text>
            )}
            {names.map((name, k) => (
              <text
                key={name}
                x={left(i) + nodeW / 2}
                y={top - 8 - k * 14}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={800}
                fill="var(--accent)"
                className="font-mono"
              >
                {name}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Graph
// ---------------------------------------------------------------------------

interface GraphViewProps {
  nodes: number[];
  edges: [number, number][];
  positions: Record<number, { x: number; y: number }>;
  tones?: Record<number, Tone>;
  /** keyed by edgeKey(a, b) */
  edgeTones?: Record<string, Tone>;
  badges?: Record<number, string>;
  width?: number;
  height?: number;
}

export function GraphView({ nodes, edges, positions, tones = {}, edgeTones = {}, badges = {}, width = 440, height = 340 }: GraphViewProps) {
  const radius = 21;
  const at = (id: number) => ({ x: 30 + positions[id].x * (width - 60), y: 30 + positions[id].y * (height - 60) });
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="max-w-full" role="img" aria-label="Graph">
      {edges.map(([a, b]) => {
        const p = at(a);
        const q = at(b);
        const tone = edgeTones[edgeKey(a, b)];
        return (
          <line
            key={edgeKey(a, b)}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke={edgeColor(tone)}
            strokeWidth={tone && tone !== "dim" ? 4 : 2}
            strokeLinecap="round"
            style={svgTransition}
          />
        );
      })}
      {nodes.map((id) => {
        const { x, y } = at(id);
        const colors = toneSvg(tones[id]);
        return (
          <g key={id} style={{ ...svgTransition, transform: `translate(${x}px, ${y}px)` }} opacity={colors.opacity ?? 1}>
            <circle r={radius} fill={colors.fill} stroke={colors.stroke} strokeWidth={2.5} style={svgTransition} />
            <text textAnchor="middle" dy="0.35em" fontSize={14} fontWeight={700} fill={colors.text} className="font-mono">
              {id}
            </text>
            {badges[id] && (
              <g transform={`translate(${radius - 2}, ${-radius + 2})`}>
                <circle r={9} fill="var(--accent-2)" />
                <text textAnchor="middle" dy="0.35em" fontSize={10} fontWeight={800} fill="#fff">
                  {badges[id]}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Grid
// ---------------------------------------------------------------------------

interface GridViewProps<T> {
  grid: T[][];
  renderCell: (value: T, row: number, col: number) => { className: string; content?: ReactNode; title?: string };
  onCellClick?: (row: number, col: number) => void;
  cellSize?: number;
}

export function GridView<T>({ grid, renderCell, onCellClick, cellSize = 46 }: GridViewProps<T>) {
  const cols = grid[0]?.length ?? 0;
  return (
    <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, ${cellSize}px)` }}>
      {grid.map((row, r) =>
        row.map((value, c) => {
          const cell = renderCell(value, r, c);
          return (
            <button
              key={`${r}-${c}`}
              type="button"
              title={cell.title}
              onClick={onCellClick ? () => onCellClick(r, c) : undefined}
              disabled={!onCellClick}
              style={{ width: cellSize, height: cellSize }}
              className={`grid place-items-center rounded-lg border-2 text-xl transition-all duration-300 ${onCellClick ? "cursor-pointer hover:scale-105" : "cursor-default"} ${cell.className}`}
            >
              {cell.content}
            </button>
          );
        }),
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Side panels
// ---------------------------------------------------------------------------

export function StackPanel({
  title,
  items,
  kind = "stack",
  empty = "empty",
}: {
  title: string;
  items: string[];
  kind?: "stack" | "queue";
  empty?: string;
}) {
  // stack: top drawn first; queue: front on the left
  const shown = kind === "stack" ? [...items].reverse() : items;
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 label-retro text-subtle">
        <span>{title}</span>
        <span className="font-mono normal-case">{kind === "stack" ? "top ↑" : "front →"}</span>
      </div>
      <div className={`flex gap-1.5 p-3 ${kind === "stack" ? "flex-col" : "flex-row flex-wrap"}`}>
        {shown.length === 0 && <span className="font-mono text-xs text-subtle">{empty}</span>}
        {shown.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className={`animate-pop rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
              i === 0 ? "border-accent bg-accent-soft text-fg" : "border-line bg-card-hover text-muted"
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ChipStrip({ title, items, empty = "nothing yet" }: { title: string; items: (string | number)[]; empty?: string }) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-4 py-2 label-retro text-subtle">{title}</div>
      <div className="flex flex-wrap gap-1.5 p-3">
        {items.length === 0 && <span className="font-mono text-xs text-subtle">{empty}</span>}
        {items.map((item, i) => (
          <span key={i} className="animate-pop rounded-md bg-gradient-brand px-2 py-0.5 font-mono text-xs font-bold text-white">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ModeToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-line p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
            value === option.value ? "bg-accent text-white" : "text-muted hover:text-fg"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
