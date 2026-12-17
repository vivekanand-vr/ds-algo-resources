// Build-time content loader. Reads the repo (one level above platform/)
// directly, so the .cpp and .md files stay the single source of truth:
// add a file, rebuild, and it is on the site.

import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { Difficulty } from "../game";
import { MODULE_STYLES, REFERENCE_COLLECTIONS, fallbackStyle, kebab, sectionDifficulty, titleCase } from "./modules";
import { type ParsedCpp, complexityCore, parseCpp } from "./parse-cpp";

export const REPO_ROOT = path.resolve(process.cwd(), "..");

export type ProblemKind = "problem" | "design" | "lesson";

export interface ProblemSummary {
  slug: string;
  title: string;
  module: string;
  moduleTitle: string;
  moduleEmoji: string;
  section: string;
  sectionTitle: string;
  difficulty: Difficulty;
  kind: ProblemKind;
  source: string | null;
  time: string | null;
  approach: string | null;
  technique: string | null;
  path: string;
  order: number;
}

export interface Problem extends ProblemSummary {
  parsed: ParsedCpp;
  relatedNotes: { id: string; title: string; href: string }[];
}

export interface NoteSummary {
  id: string; // "<collection>/<slug>"
  collection: string;
  slug: string;
  title: string;
  description: string;
  path: string;
  minutes: number;
  order: number;
  isOverview: boolean;
}

export interface Section {
  slug: string;
  title: string;
  difficulty: Difficulty;
  problems: ProblemSummary[];
}

export interface Collection {
  kind: "module" | "reference";
  number: number | null;
  slug: string;
  title: string;
  folder: string;
  emoji: string;
  gradient: string;
  color: string;
  blurb: string;
  sections: Section[];
  notes: NoteSummary[];
}

interface Content {
  collections: Collection[];
  problems: Map<string, Problem>;
  problemByPath: Map<string, Problem>;
  notes: Map<string, NoteSummary>;
  noteByPath: Map<string, NoteSummary>;
}

let cache: Content | null = null;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const toPosix = (p: string) => p.split(path.sep).join("/");

function list(dir: string) {
  try {
    return readdirSync(dir).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  } catch {
    return [];
  }
}

function isDir(p: string) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function stripOrder(name: string) {
  return name.replace(/^\d+[-_ ]+/, "");
}

function plainMarkdown(text: string) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function noteMeta(markdown: string) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const h1 = lines.find((l) => /^#\s+/.test(l));
  const title = h1 ? plainMarkdown(h1.replace(/^#\s+/, "")) : null;
  let description = "";
  const start = h1 ? lines.indexOf(h1) + 1 : 0;
  const para: string[] = [];
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      if (para.length) break;
      continue;
    }
    if (/^(#|---|\||```)/.test(line.trim())) {
      if (para.length) break;
      continue;
    }
    para.push(line);
  }
  description = plainMarkdown(para.join(" "));
  if (description.length > 220) description = `${description.slice(0, 217).replace(/\s+\S*$/, "")}...`;
  const words = markdown.split(/\s+/).length;
  return { title, description, minutes: Math.max(1, Math.round(words / 220)) };
}

// ---------------------------------------------------------------------------
// Discovery
// ---------------------------------------------------------------------------

function loadNotes(collection: string, folders: string[], order: { n: number }): NoteSummary[] {
  const notes: NoteSummary[] = [];
  for (const folder of folders) {
    for (const file of list(folder)) {
      if (!file.toLowerCase().endsWith(".md")) continue;
      const full = path.join(folder, file);
      const markdown = readFileSync(full, "utf8");
      const base = file.replace(/\.md$/i, "");
      const isOverview = /^readme$/i.test(base);
      const slug = isOverview ? "overview" : kebab(stripOrder(base));
      const meta = noteMeta(markdown);
      notes.push({
        id: `${collection}/${slug}`,
        collection,
        slug,
        title: meta.title ?? titleCase(stripOrder(base)),
        description: meta.description,
        path: toPosix(path.relative(REPO_ROOT, full)),
        minutes: meta.minutes,
        order: order.n++,
        isOverview,
      });
    }
  }
  // overview first
  return notes.sort((a, b) => Number(b.isOverview) - Number(a.isOverview) || a.order - b.order);
}

interface RawProblem {
  file: string;
  name: string;
  module: Collection;
  section: Section;
}

function discover(): Content {
  const collections: Collection[] = [];
  const rawProblems: RawProblem[] = [];
  const noteOrder = { n: 0 };

  const moduleFolders = list(REPO_ROOT)
    .map((name) => ({ name, match: name.match(/^Module\s+(\d+)\s*-\s*(.+)$/) }))
    .filter((m) => m.match && isDir(path.join(REPO_ROOT, m.name)))
    .sort((a, b) => Number(a.match![1]) - Number(b.match![1]));

  for (const { name, match } of moduleFolders) {
    const number = Number(match![1]);
    const title = match![2].trim();
    const style = MODULE_STYLES[number] ?? fallbackStyle(number, title);
    const folder = path.join(REPO_ROOT, name);
    const collection: Collection = {
      kind: "module",
      number,
      slug: style.slug,
      title,
      folder: name,
      emoji: style.emoji,
      gradient: style.gradient,
      color: style.color,
      blurb: style.blurb,
      sections: [],
      notes: [],
    };

    const noteFolders = [folder];
    const rootFiles: string[] = [];
    for (const entry of list(folder)) {
      const full = path.join(folder, entry);
      if (isDir(full)) {
        if (entry.toLowerCase() === "notes") {
          noteFolders.push(full);
          continue;
        }
        const sectionTitle = stripOrder(entry);
        const section: Section = { slug: kebab(sectionTitle), title: sectionTitle, difficulty: sectionDifficulty(sectionTitle), problems: [] };
        collection.sections.push(section);
        for (const file of list(full)) {
          if (file.endsWith(".cpp")) rawProblems.push({ file: path.join(full, file), name: file, module: collection, section });
        }
      } else if (entry.endsWith(".cpp")) rootFiles.push(full);
    }
    if (rootFiles.length) {
      const section: Section = { slug: "algorithms", title: "Algorithms", difficulty: "easy", problems: [] };
      collection.sections.unshift(section);
      for (const file of rootFiles) rawProblems.push({ file, name: path.basename(file), module: collection, section });
    }
    collection.notes = loadNotes(collection.slug, noteFolders, noteOrder);
    collections.push(collection);
  }

  for (const ref of REFERENCE_COLLECTIONS) {
    const folder = path.join(REPO_ROOT, ref.folder);
    if (!isDir(folder)) continue;
    collections.push({
      kind: "reference",
      number: null,
      slug: ref.slug,
      title: ref.title,
      folder: ref.folder,
      emoji: ref.emoji,
      gradient: ref.gradient,
      color: ref.color,
      blurb: ref.blurb,
      sections: [],
      notes: loadNotes(ref.slug, [folder], noteOrder),
    });
  }

  // ---- problems ------------------------------------------------------------
  const baseSlugs = rawProblems.map((p) => kebab(stripOrder(p.name.replace(/\.cpp$/, ""))));
  const counts = new Map<string, number>();
  for (const s of baseSlugs) counts.set(s, (counts.get(s) ?? 0) + 1);
  const used = new Set<string>();

  const problems = new Map<string, Problem>();
  const problemByPath = new Map<string, Problem>();
  rawProblems.forEach((raw, order) => {
    let slug = baseSlugs[order];
    if ((counts.get(slug) ?? 0) > 1) slug = `${slug}-${raw.module.slug}`;
    let unique = slug;
    for (let n = 2; used.has(unique); n++) unique = `${slug}-${n}`;
    used.add(unique);

    const source = readFileSync(raw.file, "utf8");
    const parsed = parseCpp(source);
    const kind: ProblemKind = !parsed.hasQuestion ? "lesson" : parsed.isDesign ? "design" : "problem";
    const first = parsed.approaches[0];
    const problem: Problem = {
      slug: unique,
      title: titleCase(stripOrder(raw.name.replace(/\.cpp$/, ""))),
      module: raw.module.slug,
      moduleTitle: raw.module.title,
      moduleEmoji: raw.module.emoji,
      section: raw.section.slug,
      sectionTitle: raw.section.title,
      difficulty: kind === "lesson" ? "easy" : raw.section.difficulty,
      kind,
      source: parsed.source,
      time: first?.time ? (complexityCore(first.time.bigO) ?? first.time.bigO) : null,
      approach: first?.title ?? null,
      technique: null,
      path: toPosix(path.relative(REPO_ROOT, raw.file)),
      order,
      parsed,
      relatedNotes: [],
    };
    problems.set(unique, problem);
    problemByPath.set(problem.path, problem);
    raw.section.problems.push(summarize(problem));
  });

  const notes = new Map<string, NoteSummary>();
  const noteByPath = new Map<string, NoteSummary>();
  for (const c of collections) {
    for (const n of c.notes) {
      notes.set(n.id, n);
      noteByPath.set(n.path, n);
    }
  }

  // ---- cross links: notes -> problems ----------------------------------------
  for (const note of notes.values()) {
    const markdown = readFileSync(path.join(REPO_ROOT, note.path), "utf8");
    const dir = path.posix.dirname(note.path);
    for (const line of markdown.split("\n")) {
      for (const m of line.matchAll(/\]\(([^)\s]+\.cpp)(?:#[^)]*)?\)/g)) {
        const target = resolveRepoPath(dir, m[1]);
        const problem = problemByPath.get(target);
        if (!problem) continue;
        if (!problem.relatedNotes.some((r) => r.id === note.id)) {
          problem.relatedNotes.push({ id: note.id, title: note.title, href: noteHref(note) });
        }
        // technique index rows: | [Problem](../x.cpp) | technique text |
        if (note.isOverview && !problem.technique) {
          const cells = line.split("|").map((c) => c.trim());
          const idx = cells.findIndex((c) => c.includes(m[0]));
          const technique = cells[idx + 1];
          if (idx >= 0 && technique) problem.technique = plainMarkdown(technique).replace(/\s*§[\d.,\s§]+/g, "").trim() || null;
        }
      }
    }
  }
  // refresh summaries now that techniques are known
  for (const c of collections) for (const s of c.sections) s.problems = s.problems.map((p) => summarize(problems.get(p.slug)!));

  return { collections, problems, problemByPath, notes, noteByPath };
}

function summarize(p: Problem): ProblemSummary {
  return {
    slug: p.slug,
    title: p.title,
    module: p.module,
    moduleTitle: p.moduleTitle,
    moduleEmoji: p.moduleEmoji,
    section: p.section,
    sectionTitle: p.sectionTitle,
    difficulty: p.difficulty,
    kind: p.kind,
    source: p.source,
    time: p.time,
    approach: p.approach,
    technique: p.technique,
    path: p.path,
    order: p.order,
  };
}

export function resolveRepoPath(fromDir: string, href: string) {
  let decoded = href;
  try {
    decoded = decodeURIComponent(href);
  } catch {
    /* keep raw */
  }
  return path.posix.normalize(path.posix.join(fromDir, decoded)).replace(/\/$/, "");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

function content() {
  if (!cache) cache = discover();
  return cache;
}

export function getCollections() {
  return content().collections;
}

export function getModules() {
  return content().collections.filter((c) => c.kind === "module");
}

export function getReferences() {
  return content().collections.filter((c) => c.kind === "reference");
}

export function getCollection(slug: string) {
  return content().collections.find((c) => c.slug === slug) ?? null;
}

export function getProblem(slug: string) {
  return content().problems.get(slug) ?? null;
}

export function getAllProblems(): ProblemSummary[] {
  return [...content().problems.values()].map(summarize);
}

export function getProblemByPath(repoPath: string) {
  return content().problemByPath.get(repoPath) ?? null;
}

export function getNote(collection: string, slug: string) {
  return content().notes.get(`${collection}/${slug}`) ?? null;
}

export function getAllNotes() {
  return [...content().notes.values()];
}

export function getNoteByPath(repoPath: string) {
  return content().noteByPath.get(repoPath) ?? null;
}

export function readNoteMarkdown(note: NoteSummary) {
  return readFileSync(path.join(REPO_ROOT, note.path), "utf8");
}

export function noteHref(note: Pick<NoteSummary, "collection" | "slug">) {
  return `/learn/${note.collection}/${note.slug}/`;
}

export function problemHref(slug: string) {
  return `/problems/${slug}/`;
}

/** Neighbouring problems in site order (same module first). */
export function problemNeighbours(slug: string) {
  const all = [...content().problems.values()].filter((p) => p.kind !== "lesson" || p.slug === slug);
  const idx = all.findIndex((p) => p.slug === slug);
  return {
    prev: idx > 0 ? summarize(all[idx - 1]) : null,
    next: idx >= 0 && idx < all.length - 1 ? summarize(all[idx + 1]) : null,
  };
}

/** Map a repo-relative path (from a markdown link) to a site route. */
export function routeForRepoPath(repoPath: string): string | null {
  const c = content();
  const problem = c.problemByPath.get(repoPath);
  if (problem) return problemHref(problem.slug);
  const note = c.noteByPath.get(repoPath);
  if (note) return noteHref(note);
  for (const col of c.collections) {
    if (repoPath === col.folder || repoPath === `${col.folder}/notes`) return `/learn/${col.slug}/`;
    for (const s of col.sections) {
      if (col.kind === "module" && repoPath.startsWith(`${col.folder}/`) && kebab(stripOrder(path.posix.basename(repoPath))) === s.slug) {
        return `/learn/${col.slug}/#${s.slug}`;
      }
    }
  }
  if (repoPath === "README.md" || repoPath === "") return "/learn/";
  return null;
}
