// Parser for the repo's house-format problem files:
//
//   // Q: statement ...            -> statement + examples
//   /* Approach: ... */             -> approaches (intuition, steps, complexity)
//   <solution code>                 -> per-approach code
//   int main() { ... }              -> main
//   /* DRY RUN: ... */              -> step-by-step trace
//
// Everything is best-effort: a file that deviates from the format still
// renders (as code), it just gets fewer structured sections.

export type Segment = { type: "text"; text: string } | { type: "code"; text: string };

export interface ProseItem {
  kind: "bullet" | "number" | "para";
  marker?: string;
  depth: number;
  segments: Segment[];
}

export interface Complexity {
  bigO: string;
  reason: string;
}

export interface Approach {
  label: string; // "Approach", "Approach 2"
  title: string; // "Hash Map (value -> index)"
  intuition: ProseItem[];
  steps: ProseItem[];
  time: Complexity | null;
  space: Complexity | null;
  extra: ProseItem[];
  code: string;
}

export interface DryRunStep {
  title: string;
  body: string;
}

export interface DryRun {
  title: string;
  steps: DryRunStep[];
}

export interface ParsedCpp {
  hasQuestion: boolean;
  statement: ProseItem[];
  statementText: string;
  examples: string | null;
  source: string | null;
  approaches: Approach[];
  dryRuns: DryRun[];
  preamble: string;
  solutionCode: string;
  mainCode: string;
  cleanFile: string;
  starterCode: string;
  functions: string[];
  isDesign: boolean;
}

// ---------------------------------------------------------------------------
// Small text helpers
// ---------------------------------------------------------------------------

function indentOf(line: string) {
  return line.match(/^\s*/)![0].replace(/\t/g, "    ").length;
}

export function dedent(lines: string[]) {
  const expanded = lines.map((l) => l.replace(/\t/g, "    ").replace(/\s+$/, ""));
  const widths = expanded.filter((l) => l.trim()).map(indentOf);
  const common = widths.length ? Math.min(...widths) : 0;
  return expanded.map((l) => l.slice(Math.min(common, indentOf(l))));
}

function trimBlankEdges(lines: string[]) {
  let start = 0;
  let end = lines.length;
  while (start < end && !lines[start].trim()) start++;
  while (end > start && !lines[end - 1].trim()) end--;
  return lines.slice(start, end);
}

function tidyCode(code: string) {
  return code
    .replace(/\r/g, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+|\n+$/g, "");
}

const MARKER = /^([-*•]|\d+[.)]|[a-z][.)])\s+(.*)$/;

/**
 * Turn a comment's text into structured prose: bullets, numbered steps,
 * paragraphs, and indented "code-ish" lines (formulas, ASCII diagrams) that
 * must keep their spacing.
 */
export function formatProse(rawLines: string[]): ProseItem[] {
  const lines = dedent(rawLines);
  const items: ProseItem[] = [];
  let current: (ProseItem & { textIndent: number }) | null = null;
  const markerIndents: number[] = [];

  const pushText = (item: ProseItem, text: string) => {
    const last = item.segments[item.segments.length - 1];
    if (last && last.type === "text") last.text += ` ${text}`;
    else item.segments.push({ type: "text", text });
  };
  const pushCode = (item: ProseItem, text: string) => {
    const last = item.segments[item.segments.length - 1];
    if (last && last.type === "code") last.text += `\n${text}`;
    else item.segments.push({ type: "code", text });
  };

  for (const line of lines) {
    if (!line.trim()) {
      if (current) {
        // a blank line inside code keeps the code block going
        const last = current.segments[current.segments.length - 1];
        if (last?.type === "code") last.text += "\n";
      }
      current = current && current.segments[current.segments.length - 1]?.type === "code" ? current : null;
      continue;
    }
    const indent = indentOf(line);
    const content = line.trim();
    const match = content.match(MARKER);

    if (match && (!current || indent <= current.textIndent + 1)) {
      if (!markerIndents.includes(indent)) markerIndents.push(indent);
      const depth = markerIndents.filter((i) => i < indent).length;
      const marker = match[1];
      current = {
        kind: /^\d/.test(marker) || /^[a-z][.)]$/.test(marker) ? "number" : "bullet",
        marker,
        depth: Math.min(depth, 2),
        segments: [],
        textIndent: indent + marker.length + 1,
      };
      pushText(current, match[2]);
      items.push(current);
      continue;
    }

    if (!current) {
      current = { kind: "para", depth: 0, segments: [], textIndent: indent };
      pushText(current, content);
      items.push(current);
      continue;
    }

    const last = current.segments[current.segments.length - 1];
    if (indent > current.textIndent + 1 || (last?.type === "code" && indent > current.textIndent)) {
      pushCode(current, line.slice(Math.min(indent, current.textIndent)));
    } else if (indent >= current.textIndent - 1) {
      if (last?.type === "code") current.segments.push({ type: "text", text: content });
      else pushText(current, content);
    } else {
      current = { kind: "para", depth: 0, segments: [], textIndent: indent };
      pushText(current, content);
      items.push(current);
    }
  }
  return items.map((item) => ({
    kind: item.kind,
    marker: item.marker,
    depth: item.depth,
    segments: item.segments.map((seg) => (seg.type === "code" ? { ...seg, text: seg.text.replace(/\n+$/, "") } : seg)),
  }));
}

export function proseToText(items: ProseItem[]) {
  return items
    .map((item) => item.segments.map((s) => s.text).join(" "))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The leading O(...) / Θ(...) term of a complexity string, parens balanced. */
export function complexityCore(text: string) {
  const start = text.search(/[OΘΩ]\(/);
  if (start < 0) return null;
  let depth = 0;
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function parseComplexity(text: string): Complexity {
  const full = parseComplexityRaw(text);
  const core = complexityCore(full.bigO);
  if (core && full.bigO.length > 28 && full.bigO.indexOf(core) <= 12) {
    const rest = full.bigO.slice(full.bigO.indexOf(core) + core.length).replace(/^[\s,;.]+/, "");
    const prefix = full.bigO.slice(0, full.bigO.indexOf(core)).trim();
    return { bigO: `${prefix ? prefix + " " : ""}${core}`, reason: [rest, full.reason].filter(Boolean).join(" — ") };
  }
  return full;
}

function parseComplexityRaw(text: string): Complexity {
  const body = text.replace(/^\s*(Time|Space)\s+Complexity\s*:?\s*/i, "").replace(/\s+/g, " ").trim();
  // split at the first " - " that is outside parentheses
  let depth = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (depth === 0 && /[-–—]/.test(ch) && body[i - 1] === " " && body[i + 1] === " ") {
      return { bigO: body.slice(0, i).trim(), reason: body.slice(i + 1).trim() };
    }
  }
  return { bigO: body, reason: "" };
}

// ---------------------------------------------------------------------------
// Block comments
// ---------------------------------------------------------------------------

interface BlockComment {
  start: number;
  end: number;
  inner: string;
}

function findBlockComments(source: string): BlockComment[] {
  const blocks: BlockComment[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "/" && next === "/") {
      const eol = source.indexOf("\n", i);
      i = eol === -1 ? source.length : eol;
    } else if (ch === "/" && next === "*") {
      const close = source.indexOf("*/", i + 2);
      const end = close === -1 ? source.length : close + 2;
      blocks.push({ start: i, end, inner: source.slice(i + 2, close === -1 ? source.length : close) });
      i = end;
    } else if (ch === '"' || ch === "'") {
      i++;
      while (i < source.length && source[i] !== ch && source[i] !== "\n") {
        if (source[i] === "\\") i++;
        i++;
      }
      i++;
    } else i++;
  }
  return blocks;
}

function parseApproach(inner: string): Omit<Approach, "code"> {
  const lines = dedent(inner.split("\n"));
  const firstIdx = lines.findIndex((l) => l.trim());
  const first = lines[firstIdx].trim();
  const colon = first.indexOf(":");
  const label = colon >= 0 ? first.slice(0, colon).trim() : "Approach";
  const title = colon >= 0 ? first.slice(colon + 1).trim() : first;

  const find = (re: RegExp, from = 0) => {
    for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i;
    return -1;
  };
  const algIdx = find(/^\s*Algorithm Steps/i);
  const timeIdx = find(/^\s*Time Complexity/i);
  const spaceIdx = find(/^\s*Space Complexity/i);
  const bodyEnd = [algIdx, timeIdx, spaceIdx].filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? lines.length;

  const intuition = formatProse(lines.slice(firstIdx + 1, bodyEnd));

  let steps: ProseItem[] = [];
  if (algIdx >= 0) {
    let from = algIdx + 1;
    if (lines[from] && /^\s*-{3,}\s*$/.test(lines[from])) from++;
    const to = [timeIdx, spaceIdx].filter((i) => i > algIdx).sort((a, b) => a - b)[0] ?? lines.length;
    steps = formatProse(lines.slice(from, to));
  }

  // complexity lines + their indented continuations
  const collect = (idx: number) => {
    if (idx < 0) return { text: "", end: idx };
    const parts = [lines[idx]];
    let j = idx + 1;
    const base = indentOf(lines[idx]);
    while (j < lines.length && lines[j].trim() && indentOf(lines[j]) > base && !/Complexity/i.test(lines[j])) {
      parts.push(lines[j].trim());
      j++;
    }
    return { text: parts.join(" "), end: j };
  };
  const time = collect(timeIdx);
  const space = collect(spaceIdx);
  const tailStart = Math.max(time.end, space.end, bodyEnd === lines.length ? lines.length : -1);
  const extra = tailStart >= 0 && tailStart < lines.length && (timeIdx >= 0 || spaceIdx >= 0) ? formatProse(lines.slice(tailStart)) : [];

  return {
    label,
    title,
    intuition,
    steps,
    time: timeIdx >= 0 ? parseComplexity(time.text) : null,
    space: spaceIdx >= 0 ? parseComplexity(space.text) : null,
    extra,
  };
}

function parseDryRun(inner: string): DryRun {
  const lines = dedent(inner.split("\n"));
  let title = "Dry run";
  const segments: string[][] = [[]];
  for (const line of lines) {
    if (/^\s*[-=]{8,}\s*$/.test(line)) {
      segments.push([]);
      continue;
    }
    const titleMatch = line.match(/^\s*DRY RUN\b\s*(?:of\s+)?[:\-–]?\s*(.*)$/i);
    if (titleMatch && title === "Dry run") {
      title = titleMatch[1].trim() || "Dry run";
      continue;
    }
    segments[segments.length - 1].push(line);
  }
  const cleaned = segments.map((s) => trimBlankEdges(dedent(s))).filter((s) => s.length);
  const steps: DryRunStep[] = [];
  let pendingTitle: string | null = null;
  cleaned.forEach((seg, i) => {
    const isHeading = seg.length === 1 && seg[0].trim().length < 48 && i < cleaned.length - 1 && !/^\s*\|/.test(seg[0]);
    if (isHeading) {
      pendingTitle = seg[0].trim();
      return;
    }
    const firstLine = seg[0].trim();
    const stepTitle = pendingTitle ?? (steps.length === 0 ? "Setup" : firstLine.length > 70 ? `${firstLine.slice(0, 67)}...` : firstLine);
    const body = stepTitle === firstLine && seg.length > 1 && !pendingTitle ? trimBlankEdges(dedent(seg.slice(1))) : seg;
    steps.push({ title: stepTitle, body: body.join("\n") });
    pendingTitle = null;
  });
  return { title, steps };
}

// ---------------------------------------------------------------------------
// Top-level C++ chunks (for the starter-code generator)
// ---------------------------------------------------------------------------

interface Chunk {
  kind: "block" | "statement" | "preprocessor";
  header: string;
  text: string;
  body: string;
}

function stripComments(code: string) {
  return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function topLevelChunks(code: string): Chunk[] {
  const chunks: Chunk[] = [];
  let i = 0;
  let chunkStart = 0;
  while (i < code.length) {
    const ch = code[i];
    if (code.startsWith("//", i)) {
      const eol = code.indexOf("\n", i);
      i = eol === -1 ? code.length : eol;
      continue;
    }
    if (code.startsWith("/*", i)) {
      const close = code.indexOf("*/", i + 2);
      i = close === -1 ? code.length : close + 2;
      continue;
    }
    if (ch === "#" && code.slice(chunkStart, i).trim() === "") {
      const eol = code.indexOf("\n", i);
      const end = eol === -1 ? code.length : eol;
      chunks.push({ kind: "preprocessor", header: code.slice(i, end), text: code.slice(i, end), body: "" });
      i = chunkStart = end;
      continue;
    }
    if (ch === '"' || ch === "'") {
      i++;
      while (i < code.length && code[i] !== ch) {
        if (code[i] === "\\") i++;
        i++;
      }
      i++;
      continue;
    }
    if (ch === ";") {
      const text = code.slice(chunkStart, i + 1);
      if (stripComments(text).trim()) chunks.push({ kind: "statement", header: text, text, body: "" });
      i = chunkStart = i + 1;
      continue;
    }
    if (ch === "{") {
      const header = code.slice(chunkStart, i);
      const close = matchBrace(code, i);
      let end = close + 1;
      const after = code.slice(end).match(/^\s*;/);
      if (after) end += after[0].length;
      chunks.push({ kind: "block", header, text: code.slice(chunkStart, end), body: code.slice(i + 1, close) });
      i = chunkStart = end;
      continue;
    }
    i++;
  }
  return chunks;
}

function matchBrace(code: string, open: number) {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    const ch = code[i];
    if (code.startsWith("//", i)) {
      const eol = code.indexOf("\n", i);
      i = eol === -1 ? code.length : eol;
      continue;
    }
    if (code.startsWith("/*", i)) {
      const close = code.indexOf("*/", i + 2);
      i = close === -1 ? code.length : close + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      i++;
      while (i < code.length && code[i] !== ch) {
        if (code[i] === "\\") i++;
        i++;
      }
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return code.length - 1;
}

const UTILITY_FN =
  /^(free\w*|print\w*|display\w*|show\w*|destroy\w*|newNode|getNode|createNode|createList|createLinkedList|buildList|buildLinkedList|makeList|arrayToList|vectorToList|listToVector|toVector|vectorFromList|insertAtTail|deleteList|deleteTree|buildFromLevelOrder|buildTreeFromLevelOrder|levelOrderBuild|makeTree|createTree|readInput|test\w*|run\w*|check\w*Result|roundTrip|toString|buildExampleTree|buildStack|buildColumns|isDeepCopy|findNode)$/;

// When several candidate entry points remain, drop alternates and helpers.
const SECONDARY = /(Brute|Naive|BruteForce|DSU|Better)$|^(insert|build|make|create|construct)[A-Z]/;

function functionName(header: string) {
  const clean = stripComments(header);
  const match = clean.match(/([A-Za-z_~]\w*)\s*\(/);
  return match ? match[1] : null;
}

function cleanSignature(header: string) {
  return stripComments(header)
    .replace(/\)\s*:[^{]*$/, ")")
    .replace(/\s+/g, " ")
    .trim();
}

interface StarterResult {
  starter: string;
  functions: string[];
  isDesign: boolean;
}

export function buildStarter(solutionCode: string, mainCode: string): StarterResult {
  const chunks = topLevelChunks(solutionCode);
  const keep: string[] = [];
  const fns: { name: string; header: string; body: string }[] = [];
  let isDesign = false;
  const designStubs: string[] = [];

  for (const chunk of chunks) {
    if (chunk.kind === "preprocessor") continue;
    if (chunk.kind === "statement") {
      const text = stripComments(chunk.text).trim();
      if (/^using\s+namespace/.test(text)) continue;
      if (/\(.*\)\s*(const)?\s*;$/.test(text) && !/=/.test(text)) continue; // prototypes
      keep.push(text);
      continue;
    }
    const header = stripComments(chunk.header).trim();
    const typeMatch = header.match(/^(?:template\s*<[^>]*>\s*)?(struct|class)\s+(\w+)/);
    if (typeMatch) {
      const className = typeMatch[2];
      const methods = classMethods(chunk.body, className, typeMatch[1] === "struct");
      if (methods.length === 0) {
        keep.push(chunk.text.trim());
      } else {
        isDesign = true;
        const lines = [`class ${className} {`, "public:"];
        for (const m of methods) {
          lines.push(`    ${m} {`, "        // your code here", "    }", "");
        }
        if (lines[lines.length - 1] === "") lines.pop();
        lines.push("};");
        designStubs.push(lines.join("\n"));
      }
      continue;
    }
    const name = functionName(header);
    if (name && name !== "main") fns.push({ name, header, body: chunk.body });
  }

  const calledByOthers = new Set<string>();
  for (const f of fns) {
    if (UTILITY_FN.test(f.name)) continue;
    for (const g of fns) {
      if (f !== g && new RegExp(`\\b${g.name}\\s*\\(`).test(f.body)) calledByOthers.add(g.name);
    }
  }
  let entries = fns.filter((f) => !UTILITY_FN.test(f.name) && !calledByOthers.has(f.name));
  const calledFromMain = entries.filter((f) => new RegExp(`\\b${f.name}\\s*\\(`).test(mainCode));
  if (calledFromMain.length) entries = calledFromMain;
  if (entries.length > 1) {
    const primary = entries.filter((f) => !SECONDARY.test(f.name));
    if (primary.length) entries = primary;
  }
  if (!entries.length && fns.length) entries = [fns[fns.length - 1]];

  const parts = ["#include <bits/stdc++.h>", "using namespace std;", ""];
  if (keep.length) parts.push(keep.join("\n\n"), "");
  for (const stub of designStubs) parts.push(stub, "");
  if (!isDesign) {
    for (const f of entries) parts.push(`${cleanSignature(f.header)} {`, "    // your code here", "}", "");
  }
  return {
    starter: parts.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n",
    functions: fns.map((f) => f.name),
    isDesign,
  };
}

function classMethods(body: string, className: string, isStruct: boolean) {
  const methods: string[] = [];
  let access = isStruct ? "public" : "private";
  let i = 0;
  let start = 0;
  while (i < body.length) {
    if (body.startsWith("//", i)) {
      const eol = body.indexOf("\n", i);
      i = eol === -1 ? body.length : eol;
      continue;
    }
    if (body.startsWith("/*", i)) {
      const close = body.indexOf("*/", i + 2);
      i = close === -1 ? body.length : close + 2;
      continue;
    }
    const label = body.slice(i).match(/^(public|private|protected)\s*:(?!:)/);
    if (label && stripComments(body.slice(start, i)).trim() === "") {
      access = label[1];
      i += label[0].length;
      start = i;
      continue;
    }
    const ch = body[i];
    if (ch === ";") {
      start = i + 1;
    } else if (ch === "{") {
      const header = stripComments(body.slice(start, i)).trim();
      const close = matchBrace(body, i);
      const name = functionName(header);
      if (name && access === "public" && !header.includes("~") && header.includes("(")) {
        if (name !== className || true) methods.push(cleanSignature(header));
      }
      i = close + 1;
      const after = body.slice(i).match(/^\s*;/);
      if (after) i += after[0].length;
      start = i;
      continue;
    }
    i++;
  }
  // a plain data struct only has constructors
  const nonCtor = methods.filter((m) => functionName(m) !== className);
  return nonCtor.length ? methods : [];
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

export function parseCpp(source: string): ParsedCpp {
  const text = source.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");

  // ---- question header ---------------------------------------------------
  const qStart = lines.findIndex((l) => /^\s*\/\/\s*Q\s*:/.test(l));
  let qEnd = qStart;
  const headerLines: string[] = [];
  if (qStart >= 0) {
    for (let i = qStart; i < lines.length && /^\s*\/\//.test(lines[i]); i++) {
      qEnd = i;
      headerLines.push(
        lines[i]
          .replace(/^\s*\/\/ ?/, "")
          .replace(/\\\s+\/\/\s*$/, "\\")
          .replace(/^Q\s*:\s?/, "   "),
      );
    }
  }
  const exampleIdx = headerLines.findIndex((l) => /^\s*(Examples?|Input)\b\s*\d*\s*:?/i.test(l));
  const statementLines = exampleIdx >= 0 ? headerLines.slice(0, exampleIdx) : headerLines;
  const exampleLines = exampleIdx >= 0 ? headerLines.slice(exampleIdx) : [];

  let statementRaw = statementLines;
  let sourceLabel: string | null = null;
  const lc = statementRaw.join(" ").match(/\((?:LeetCode|LC)\s*#?\s*(\d+)\)/i);
  if (lc) sourceLabel = `LeetCode ${lc[1]}`;
  else if (/\b(GfG|GFG|GeeksforGeeks|Geeks for Geeks)\b/.test(statementRaw.join(" "))) sourceLabel = "GeeksforGeeks";
  else if (/\bLeetCode\b/i.test(statementRaw.join(" "))) sourceLabel = "LeetCode";
  statementRaw = statementRaw.map((l) => l.replace(/\((?:LeetCode|LC)\s*#?\s*\d+\)\s*/i, ""));
  const statement = formatProse(statementRaw);

  let examples: string | null = null;
  if (exampleLines.length) {
    examples = trimBlankEdges(dedent(exampleLines)).join("\n");
  }

  // ---- block comments -------------------------------------------------------
  const lineStarts: number[] = [];
  {
    let offset = 0;
    for (const l of lines) {
      lineStarts.push(offset);
      offset += l.length + 1;
    }
  }
  const qRange = qStart >= 0 ? [lineStarts[qStart], lineStarts[qEnd] + lines[qEnd].length] : null;

  const blocks = findBlockComments(text);
  const approaches: Omit<Approach, "code">[] = [];
  const dryRuns: DryRun[] = [];
  const cut: { start: number; end: number; replacement: string }[] = [];
  if (qRange) cut.push({ start: qRange[0], end: qRange[1], replacement: "" });

  for (const block of blocks) {
    const firstLine = block.inner.split("\n").find((l) => l.trim().replace(/^\*+/, "").trim()) ?? "";
    if (/^\s*\**\s*Approach\b/i.test(firstLine)) {
      cut.push({ start: block.start, end: block.end, replacement: `\u0000A${approaches.length}\u0000` });
      approaches.push(parseApproach(block.inner));
    } else if (/DRY RUN/i.test(block.inner.slice(0, 400))) {
      cut.push({ start: block.start, end: block.end, replacement: "" });
      dryRuns.push(parseDryRun(block.inner));
    }
  }
  cut.sort((a, b) => a.start - b.start);
  let cleaned = "";
  let pos = 0;
  for (const c of cut) {
    if (c.start < pos) continue;
    cleaned += text.slice(pos, c.start) + c.replacement;
    pos = c.end;
  }
  cleaned += text.slice(pos);

  // ---- split solution vs main ----------------------------------------------
  const mainMatch = cleaned.match(/^[ \t]*int\s+main\s*\(/m);
  const mainAt = mainMatch ? cleaned.indexOf(mainMatch[0]) : cleaned.length;
  const before = cleaned.slice(0, mainAt);
  let mainCode = tidyCode(cleaned.slice(mainAt).replace(/\u0000A\d+\u0000/g, ""));
  // anything after main's closing brace that is not a comment stays with main
  mainCode = mainCode.trim();

  const pieces = before.split(/\u0000A(\d+)\u0000/);
  // pieces = [preamble, idx0, code0, idx1, code1, ...]
  const preamble = tidyCode(pieces[0]);
  const approachCode: string[] = approaches.map(() => "");
  for (let i = 1; i < pieces.length; i += 2) {
    approachCode[Number(pieces[i])] = tidyCode(pieces[i + 1] ?? "");
  }

  // Code that sits in the preamble after the includes (e.g. a struct defined
  // before the first Approach block) belongs to the solution too.
  const preambleLines = preamble.split("\n");
  const firstCodeLine = preambleLines.findIndex((l) => l.trim() && !/^\s*(#|using\s+namespace)/.test(l));
  const includes = tidyCode((firstCodeLine >= 0 ? preambleLines.slice(0, firstCodeLine) : preambleLines).join("\n"));
  const leading = firstCodeLine >= 0 ? tidyCode(preambleLines.slice(firstCodeLine).join("\n")) : "";

  const finalApproaches: Approach[] = approaches.map((a, i) => ({
    ...a,
    code: tidyCode([i === 0 ? leading : "", approachCode[i]].filter(Boolean).join("\n\n")),
  }));
  const solutionCode = finalApproaches.length
    ? tidyCode(finalApproaches.map((a) => a.code).join("\n\n"))
    : tidyCode(leading);

  const cleanFile = tidyCode([includes, solutionCode, mainCode].filter(Boolean).join("\n\n"));
  const { starter, functions, isDesign } = buildStarter(
    finalApproaches.length ? finalApproaches[0].code : solutionCode,
    mainCode,
  );

  return {
    hasQuestion: qStart >= 0,
    statement,
    statementText: proseToText(statement),
    examples,
    source: sourceLabel,
    approaches: finalApproaches,
    dryRuns,
    preamble: includes,
    solutionCode,
    mainCode,
    cleanFile,
    starterCode: starter,
    functions,
    isDesign,
  };
}
