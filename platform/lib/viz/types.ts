// Shared types for the algorithm visualizers.
//
// A visualizer is a pure "frame generator" (input -> Frame[]) plus a React
// component that renders one frame. The player only knows about frames, so
// every algorithm gets play / pause / step / scrub / speed / keyboard control
// for free.

export interface Frame<S> {
  /** the algorithm state to draw */
  state: S;
  /** 0-based index into the code panel's lines to highlight */
  line?: number;
  /** one short sentence explaining what just happened */
  message: string;
  /** live variable values shown in the side panel */
  vars?: Record<string, string | number | boolean | null>;
}

export type Tone = "active" | "compare" | "swap" | "done" | "found" | "dim" | "window" | "bad";

export interface Pointer {
  label: string;
  index: number;
  tone?: Tone;
}

export interface VizMeta {
  slug: string;
  title: string;
  /** lucide icon name, see components/ui/Icon.tsx */
  icon: string;
  /** module slug from lib/content/modules.ts */
  module: string;
  description: string;
  tags: string[];
  /** regex source matched against problem slugs to cross-link problems */
  relatedProblems?: string;
  /** note slugs ("module/note") that should link to this visualizer */
  relatedNotes?: string[];
  difficulty: "easy" | "medium" | "hard";
}
