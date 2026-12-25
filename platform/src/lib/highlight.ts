import { createHighlighter } from 'shiki';

const hl = await createHighlighter({ themes: ['github-light-default', 'github-dark-default'], langs: ['cpp'] });
const opts = { lang: 'cpp', themes: { light: 'github-light-default', dark: 'github-dark-default' }, defaultColor: false } as const;

export const cpp = (code: string) => hl.codeToHtml(code, opts);

/** One HTML string per line, for the player to highlight lines on its own. */
export function cppLines(lines: string[]): { text: string; html: string }[] {
  const { tokens } = hl.codeToTokens(lines.join('\n'), opts);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return lines.map((text, i) => ({
    text,
    html: (tokens[i] ?? [])
      .map((t) => `<span style="${Object.entries(t.htmlStyle ?? {}).map(([k, v]) => `${k}:${v}`).join(';')}">${esc(t.content)}</span>`)
      .join(''),
  }));
}
