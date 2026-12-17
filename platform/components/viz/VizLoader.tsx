"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

function Loading() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="card shimmer h-[420px]" />
      <div className="card shimmer h-[420px]" />
    </div>
  );
}


// Each visualizer is its own chunk: a page only downloads the one it shows.
const COMPONENTS: Record<string, ComponentType> = {
  sorting: dynamic(() => import("./algorithms/sorting"), { loading: Loading, ssr: false }),
  "binary-search": dynamic(() => import("./algorithms/binary-search"), { loading: Loading, ssr: false }),
  "two-pointers": dynamic(() => import("./algorithms/two-pointers"), { loading: Loading, ssr: false }),
  "sliding-window": dynamic(() => import("./algorithms/sliding-window"), { loading: Loading, ssr: false }),
  kadane: dynamic(() => import("./algorithms/kadane"), { loading: Loading, ssr: false }),
  "dutch-flag": dynamic(() => import("./algorithms/dutch-flag"), { loading: Loading, ssr: false }),
  "monotonic-stack": dynamic(() => import("./algorithms/monotonic-stack"), { loading: Loading, ssr: false }),
  "balanced-parentheses": dynamic(() => import("./algorithms/balanced-parentheses"), { loading: Loading, ssr: false }),
  heap: dynamic(() => import("./algorithms/heap"), { loading: Loading, ssr: false }),
  "bit-playground": dynamic(() => import("./algorithms/bit-playground"), { loading: Loading, ssr: false }),
  "linked-list-reverse": dynamic(() => import("./algorithms/linked-list-reverse"), { loading: Loading, ssr: false }),
  "tortoise-hare": dynamic(() => import("./algorithms/tortoise-hare"), { loading: Loading, ssr: false }),
  "recursion-tree": dynamic(() => import("./algorithms/recursion-tree"), { loading: Loading, ssr: false }),
  "n-queens": dynamic(() => import("./algorithms/n-queens"), { loading: Loading, ssr: false }),
  "tree-traversals": dynamic(() => import("./algorithms/tree-traversals"), { loading: Loading, ssr: false }),
  bst: dynamic(() => import("./algorithms/bst"), { loading: Loading, ssr: false }),
  "graph-traversal": dynamic(() => import("./algorithms/graph-traversal"), { loading: Loading, ssr: false }),
  "grid-bfs": dynamic(() => import("./algorithms/grid-bfs"), { loading: Loading, ssr: false }),
};

export function VizLoader({ slug }: { slug: string }) {
  const Component = COMPONENTS[slug];
  if (!Component) return <p className="text-muted">Unknown visualizer.</p>;
  return <Component />;
}
