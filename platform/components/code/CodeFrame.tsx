"use client";

import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";

interface CodeFrameProps {
  code: string;
  lang?: string;
  title?: string;
  numbered?: boolean;
  /** collapse long blocks behind a "show all" button */
  collapseAfter?: number;
  children: ReactNode;
}

export function CodeFrame({ code, lang, title, numbered = false, collapseAfter, children }: CodeFrameProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n").length;
  const collapsible = collapseAfter !== undefined && lines > collapseAfter;
  const [expanded, setExpanded] = useState(!collapsible);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  const label = title ?? (lang && lang !== "text" ? lang.toUpperCase() : null);

  return (
    <div className={`code-frame group relative overflow-hidden rounded-xl border border-line ${numbered ? "numbered" : ""}`}>
      {label && (
        <div className="flex items-center justify-between border-b border-line bg-card-hover/60 px-4 py-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-subtle">{label}</span>
        </div>
      )}
      <button
        onClick={copy}
        className={`absolute right-2 ${label ? "top-1" : "top-2"} z-10 flex items-center gap-1 rounded-md border border-line bg-card/90 px-2 py-1 text-[11px] text-muted opacity-0 backdrop-blur transition group-hover:opacity-100 focus:opacity-100`}
        aria-label="Copy code"
      >
        {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
        {copied ? "Copied" : "Copy"}
      </button>
      <div className={expanded ? "" : "relative max-h-[22rem] overflow-hidden"}>
        {children}
        {!expanded && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--code-bg)] to-transparent" />}
      </div>
      {collapsible && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="flex w-full items-center justify-center gap-1 border-t border-line bg-card-hover/50 py-1.5 text-xs font-medium text-muted hover:text-fg"
        >
          <ChevronDown size={14} className={`transition ${expanded ? "rotate-180" : ""}`} />
          {expanded ? "Collapse" : `Show all ${lines} lines`}
        </button>
      )}
    </div>
  );
}
