"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Check, CornerDownLeft, FileCode2, Layers, Search, Sparkles, Zap } from "lucide-react";
import { useCatalog } from "@/lib/catalog-client";
import { useAppState } from "@/lib/store";
import { DifficultyDot } from "@/components/ui/badges";
import { Icon } from "@/components/ui/Icon";

const OPEN_EVENT = "algoquest:palette";

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

interface Item {
  id: string;
  group: "Pages" | "Problems" | "Notes" | "Visualizers" | "Modules";
  title: string;
  subtitle?: string;
  href: string;
  difficulty?: "easy" | "medium" | "hard";
  icon?: string;
  solved?: boolean;
}

const PAGES: Item[] = [
  { id: "p-home", group: "Pages", title: "Dashboard", href: "/", icon: "home" },
  { id: "p-learn", group: "Pages", title: "Learn: all modules", href: "/learn/", icon: "book-open" },
  { id: "p-problems", group: "Pages", title: "Problem set", href: "/problems/", icon: "swords" },
  { id: "p-viz", group: "Pages", title: "Visualizers", href: "/visualize/", icon: "sparkles" },
  { id: "p-arcade", group: "Pages", title: "Complexity Arcade", href: "/arcade/", icon: "gamepad" },
  { id: "p-review", group: "Pages", title: "Review deck (spaced repetition)", href: "/review/", icon: "brain" },
  { id: "p-progress", group: "Pages", title: "Progress & achievements", href: "/progress/", icon: "trophy" },
  { id: "p-settings", group: "Pages", title: "Settings, export & import", href: "/settings/", icon: "settings" },
];

/** Higher is better; 0 = no match. Substring > word-prefix > subsequence. */
function score(query: string, text: string) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return 1;
  const at = t.indexOf(q);
  if (at === 0) return 100 - t.length * 0.1;
  if (at > 0) return (t[at - 1] === " " || t[at - 1] === "-" ? 80 : 60) - t.length * 0.1;
  // all query words present
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every((w) => t.includes(w))) return 50 - t.length * 0.1;
  // subsequence
  let i = 0;
  let gaps = 0;
  for (const ch of t) {
    if (ch === q[i]) i++;
    else if (i > 0) gaps++;
    if (i === q.length) break;
  }
  return i === q.length ? Math.max(1, 30 - gaps) : 0;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const catalog = useCatalog();
  const state = useAppState();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      setOpen(true);
      setQuery("");
      setActive(0);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      } else if (e.key === "/" && !(e.target as HTMLElement).closest("input, textarea, .cm-editor, [contenteditable=true]")) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  const allItems = useMemo<Item[]>(() => {
    if (!catalog) return PAGES;
    const items: Item[] = [...PAGES];
    for (const m of catalog.modules) {
      items.push({ id: `m-${m.slug}`, group: "Modules", title: m.title, subtitle: `${m.problems.length} problems · ${m.notes} notes`, href: `/learn/${m.slug}/`, icon: m.icon });
    }
    for (const v of catalog.viz) items.push({ id: `v-${v.slug}`, group: "Visualizers", title: v.title, subtitle: v.description, href: `/visualize/${v.slug}/`, icon: v.icon });
    for (const n of catalog.notes) items.push({ id: `n-${n.id}`, group: "Notes", title: n.t, subtitle: `${n.n} min read`, href: n.h });
    for (const p of catalog.problems) {
      items.push({
        id: `q-${p.s}`,
        group: "Problems",
        title: p.t,
        subtitle: [catalog.modules.find((m) => m.slug === p.m)?.title, p.x].filter(Boolean).join(" · "),
        href: `/problems/${p.s}/`,
        difficulty: p.k === "lesson" ? undefined : p.d,
        icon: p.k === "lesson" ? "book-text" : undefined,
      });
    }
    return items;
  }, [catalog]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) {
      const recent: Item[] = state.lastVisited
        ? [{ id: "recent", group: "Pages", title: `Continue: ${state.lastVisited.title}`, href: state.lastVisited.href, icon: "play" }]
        : [];
      return [...recent, ...PAGES];
    }
    const groupLimit: Record<Item["group"], number> = { Pages: 4, Modules: 4, Visualizers: 4, Notes: 6, Problems: 12 };
    const scored = allItems
      .map((item) => ({ item, s: Math.max(score(q, item.title), score(q, `${item.title} ${item.subtitle ?? ""}`) * 0.6) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s);
    const counts: Record<string, number> = {};
    const out: Item[] = [];
    for (const { item } of scored) {
      counts[item.group] = (counts[item.group] ?? 0) + 1;
      if (counts[item.group] <= groupLimit[item.group]) out.push({ ...item, solved: state.problems[item.id.slice(2)]?.status === "solved" });
    }
    return out.slice(0, 30);
  }, [query, allItems, state.problems, state.lastVisited]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  function go(item: Item | undefined) {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  }

  const icon = (group: Item["group"]) =>
    group === "Problems" ? <FileCode2 size={15} /> : group === "Notes" ? <BookOpen size={15} /> : group === "Visualizers" ? <Sparkles size={15} /> : group === "Modules" ? <Layers size={15} /> : <Zap size={15} />;

  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[#0b0220]/70 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="animate-pop w-full max-w-xl overflow-hidden rounded-xl border border-accent/40 bg-elevated shadow-2xl glow" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") go(results[active]);
              else if (e.key === "Escape") setOpen(false);
            }}
            placeholder="Search problems, notes, visualizers_"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-subtle">ESC</kbd>
        </div>
        <div ref={listRef} data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-10 text-center text-sm text-subtle">Nothing found. Try “window”, “tree” or “O(log n)”.</p>}
          {results.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <div key={item.id + i}>
                {header && <div className="label-retro px-3 pb-1 pt-3 text-accent-2">{header}</div>}
                <button
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                  className={`flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition ${i === active ? "border-accent/50 bg-accent-soft" : "border-transparent"}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border ${i === active ? "border-accent/60 text-accent" : "border-line text-muted"} bg-card`}>
                    {item.icon ? <Icon name={item.icon} size={15} /> : icon(item.group)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 truncate text-sm font-medium">
                      {item.title}
                      {item.solved && <Check size={13} className="text-[var(--tone-done)]" />}
                    </span>
                    {item.subtitle && <span className="block truncate text-xs text-subtle">{item.subtitle}</span>}
                  </span>
                  {item.difficulty && <DifficultyDot difficulty={item.difficulty} />}
                  {i === active && <CornerDownLeft size={14} className="text-subtle" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 border-t border-line px-4 py-2 text-[11px] text-subtle">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>/ or Ctrl K anywhere</span>
        </div>
      </div>
    </div>
  );
}
