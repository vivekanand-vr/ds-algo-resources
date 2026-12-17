"use client";

import { useEffect, useState } from "react";
import { BookCheck, CheckCircle2, ListTree } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import type { TocItem } from "@/lib/content/markdown";

export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;
  return (
    <nav className="text-sm">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-subtle">
        <ListTree size={14} /> On this page
      </div>
      <ul className="space-y-1 border-l border-line">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={`-ml-px block border-l-2 py-1 leading-snug transition ${item.depth === 3 ? "pl-6 text-[13px]" : "pl-3"} ${
                active === item.id ? "border-accent font-medium text-fg" : "border-transparent text-muted hover:text-fg"
              }`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MarkReadButton({ id, title }: { id: string; title: string }) {
  const state = useAppState();
  const read = !!state.notes[id];
  return (
    <div
      className={`card flex flex-wrap items-center gap-4 p-5 transition ${read ? "border-emerald-500/40 bg-emerald-500/5" : "border-accent/30 bg-accent-soft/40"}`}
    >
      <span className="text-3xl">{read ? "🎉" : "📖"}</span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">{read ? "Nice, you finished this note." : "Reached the end?"}</p>
        <p className="text-sm text-muted">{read ? "It counts toward your streak and the Bookworm badges." : `Mark “${title}” as read for +15 XP.`}</p>
      </div>
      <button
        onClick={() => actions.markNoteRead(id, !read)}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
          read ? "border border-line bg-card text-muted hover:text-fg" : "bg-gradient-brand text-white shadow-lg shadow-accent/25 hover:scale-[1.02]"
        }`}
      >
        {read ? <CheckCircle2 size={16} className="text-emerald-500" /> : <BookCheck size={16} />}
        {read ? "Read (undo)" : "Mark as read"}
      </button>
    </div>
  );
}
