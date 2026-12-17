import { createCssVariablesTheme, createHighlighter, type Highlighter, type ShikiTransformer } from "shiki";
import type { Root } from "hast";

const LANGS = ["cpp", "c", "bash", "shell", "json", "python", "javascript", "typescript", "text"];
const ALIASES: Record<string, string> = {
  "c++": "cpp",
  cc: "cpp",
  h: "cpp",
  hpp: "cpp",
  sh: "bash",
  console: "bash",
  js: "javascript",
  ts: "typescript",
  py: "python",
  txt: "text",
  plaintext: "text",
  "": "text",
};

// One theme whose colors are CSS variables; the actual palette for light and
// dark mode lives in globals.css (.tk-*). Tokens get a short class instead of
// an inline style, which keeps the static HTML small.
const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: true });

const toClasses: ShikiTransformer = {
  name: "style-to-class",
  pre(node) {
    delete node.properties.style;
    node.properties.tabindex = undefined;
  },
  span(node) {
    const style = String(node.properties.style ?? "");
    const match = style.match(/var\(--shiki-(?:token-)?([a-z-]+)\)/);
    const classes: string[] = [];
    if (match && match[1] !== "foreground") classes.push(`tk-${match[1]}`);
    if (/font-style:\s*italic/.test(style)) classes.push("tk-i");
    if (/font-weight:\s*bold/.test(style)) classes.push("tk-b");
    delete node.properties.style;
    if (classes.length) node.properties.className = classes;
  },
};

let highlighter: Promise<Highlighter> | null = null;

function getHighlighter() {
  highlighter ??= createHighlighter({ themes: [theme], langs: LANGS });
  return highlighter;
}

export function normalizeLang(lang: string | null | undefined) {
  const key = (lang ?? "").toLowerCase();
  const resolved = ALIASES[key] ?? key;
  return LANGS.includes(resolved) ? resolved : "text";
}

/** Highlight code into a compact hast tree (token classes, no inline styles). */
export async function highlightToHast(code: string, lang?: string | null): Promise<Root> {
  const hl = await getHighlighter();
  return hl.codeToHast(code.replace(/\n$/, ""), {
    lang: normalizeLang(lang),
    theme: "css-variables",
    transformers: [toClasses],
  });
}
