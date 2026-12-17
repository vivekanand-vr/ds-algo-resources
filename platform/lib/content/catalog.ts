// Compact JSON payloads served as static files (/catalog.json, /cards.json)
// for client features that need the whole library: search, achievements,
// the dashboard, the review deck and the arcade.

import { VISUALIZERS } from "../viz/registry";
import { getAllNotes, getAllProblems, getModules, getProblem, noteHref } from "./load";
import { proseToText } from "./parse-cpp";

export interface CatalogProblem {
  s: string; // slug
  t: string; // title
  m: string; // module slug
  d: "easy" | "medium" | "hard";
  k: "problem" | "design" | "lesson";
  x: string | null; // technique / approach
  o: string | null; // time complexity
}

export interface CatalogNote {
  id: string;
  t: string;
  c: string; // collection slug
  h: string; // href
  n: number; // minutes
}

export interface CatalogModule {
  slug: string;
  number: number | null;
  title: string;
  emoji: string;
  color: string;
  gradient: string;
  problems: string[];
  notes: number;
}

export interface Catalog {
  problems: CatalogProblem[];
  notes: CatalogNote[];
  modules: CatalogModule[];
  viz: { slug: string; title: string; emoji: string; module: string; description: string }[];
}

export function buildCatalog(): Catalog {
  return {
    problems: getAllProblems().map((p) => ({
      s: p.slug,
      t: p.title,
      m: p.module,
      d: p.difficulty,
      k: p.kind,
      x: p.technique ?? p.approach,
      o: p.time,
    })),
    notes: getAllNotes().map((n) => ({ id: n.id, t: n.title, c: n.collection, h: noteHref(n), n: n.minutes })),
    modules: getModules().map((m) => ({
      slug: m.slug,
      number: m.number,
      title: m.title,
      emoji: m.emoji,
      color: m.color,
      gradient: m.gradient,
      problems: m.sections.flatMap((s) => s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug)),
      notes: m.notes.length,
    })),
    viz: VISUALIZERS.map((v) => ({ slug: v.slug, title: v.title, emoji: v.emoji, module: v.module, description: v.description })),
  };
}

export interface Card {
  slug: string;
  title: string;
  module: string;
  difficulty: "easy" | "medium" | "hard";
  statement: string;
  examples: string | null;
  approach: string | null;
  insight: string[];
  steps: string[];
  time: string | null;
  timeWhy: string | null;
  space: string | null;
}

function clip(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : text;
}

export function buildCards(): Card[] {
  return getAllProblems()
    .filter((p) => p.kind !== "lesson")
    .map((summary) => {
      const p = getProblem(summary.slug)!;
      const a = p.parsed.approaches[0];
      return {
        slug: p.slug,
        title: p.title,
        module: p.module,
        difficulty: p.difficulty,
        statement: clip(p.parsed.statementText, 600),
        examples: p.parsed.examples ? clip(p.parsed.examples, 500) : null,
        approach: a?.title ?? null,
        insight: (a?.intuition ?? []).slice(0, 3).map((i) => clip(proseToText([i]), 260)),
        steps: (a?.steps ?? []).filter((s) => s.depth === 0).slice(0, 8).map((s) => clip(proseToText([s]), 200)),
        time: p.time,
        timeWhy: a?.time?.reason ? clip(a.time.reason, 200) : null,
        space: a?.space?.bigO ?? null,
      };
    });
}
