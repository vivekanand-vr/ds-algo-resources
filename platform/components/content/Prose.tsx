import type { ReactNode } from "react";
import type { ProseItem } from "@/lib/content/parse-cpp";

/** Inline text with `backtick` code spans. */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[0.86em] text-accent">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function Segments({ item }: { item: ProseItem }) {
  return (
    <>
      {item.segments.map((seg, i) =>
        seg.type === "code" ? (
          <pre key={i} className="my-2 overflow-x-auto rounded-lg border border-line bg-code px-3 py-2 font-mono text-[12.5px] leading-relaxed text-fg">
            {seg.text}
          </pre>
        ) : (
          <span key={i} className={i > 0 ? "mt-1 block" : ""}>
            <InlineText text={seg.text} />
          </span>
        ),
      )}
    </>
  );
}

/** Render prose parsed from a C++ comment block (bullets, steps, formulas). */
export function Prose({ items, numbered = false, className = "" }: { items: ProseItem[]; numbered?: boolean; className?: string }) {
  const out: ReactNode[] = [];
  let stepNo = 0;
  items.forEach((item, i) => {
    if (item.kind === "para") {
      out.push(
        <p key={i} className="leading-relaxed">
          <Segments item={item} />
        </p>,
      );
      return;
    }
    const isNumber = item.kind === "number" || numbered;
    if (isNumber && item.depth === 0) stepNo++;
    out.push(
      <div key={i} className="flex gap-3" style={{ marginLeft: item.depth * 22 }}>
        {isNumber ? (
          <span
            className={`mt-0.5 grid h-6 min-w-6 shrink-0 place-items-center rounded-full px-1.5 font-mono text-[11px] font-bold ${
              item.depth === 0 ? "bg-accent text-white dark:text-black" : "bg-accent-soft text-accent"
            }`}
          >
            {item.depth === 0 ? stepNo : item.marker?.replace(/[.)]$/, "")}
          </span>
        ) : (
          <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        )}
        <div className="min-w-0 flex-1 leading-relaxed">
          <Segments item={item} />
        </div>
      </div>,
    );
  });
  return <div className={`flex flex-col gap-2.5 text-[15px] ${className}`}>{out}</div>;
}
