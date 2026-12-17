"use client";

import { useSyncExternalStore } from "react";
import type { Card, Catalog } from "./content/catalog";
import { withBase } from "./site";
import { setCatalog } from "./store";

// Lazily fetched static JSON, shared by every component that needs it.

function createResource<T>(url: string, onLoad?: (data: T) => void) {
  let data: T | null = null;
  let promise: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  function load() {
    promise ??= fetch(withBase(url))
      .then((r) => r.json() as Promise<T>)
      .then((json) => {
        data = json;
        onLoad?.(json);
        for (const l of listeners) l();
      })
      .catch(() => {
        promise = null;
      });
  }

  return function useResource(): T | null {
    return useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        load();
        return () => listeners.delete(listener);
      },
      () => data,
      () => null,
    );
  };
}

export const useCatalog = createResource<Catalog>("/catalog.json", (catalog) => {
  setCatalog({
    modules: Object.fromEntries(catalog.modules.map((m) => [m.slug, { title: m.title, emoji: m.emoji, problems: m.problems }])),
    vizCount: catalog.viz.length,
    noteCount: catalog.notes.length,
  });
});

export const useCards = createResource<Card[]>("/cards.json");

/** Deterministic daily pick: same problem for everyone on a given day. */
export function dailyProblem(catalog: Catalog, day: string, solved: Set<string>) {
  const pool = catalog.problems.filter((p) => p.k !== "lesson");
  let hash = 0;
  for (const ch of day) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  // Walk forward from the day's hash to the first unsolved problem, so solving
  // other problems never changes today's pick.
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(hash + i * 7919) % pool.length];
    if (!solved.has(candidate.s)) return candidate;
  }
  return pool[hash % pool.length];
}
