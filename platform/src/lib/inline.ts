// Comment prose -> HTML. The comments rarely use backticks, so code-looking words are detected.
import { resolveLink } from '../../scripts/links.ts';
import { problems, url } from './content.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAREN = String.raw`\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)`;
const TOKEN = new RegExp(
  [
    '`[^`]+`',
    String.raw`\[[^\]]+\]\([^)\s]+\)`,
    String.raw`\b[\w-]+\.cpp\b`,
    String.raw`\bO${PAREN}`,
    // identifier followed by at least one of  [..]  (..)  ->x  ::x  .x(
    String.raw`\b(?!(?:and|or|if|is|at|to|of|in|the|by|for|as|so)\b)[A-Za-z_]\w*(?:->\w+|::\w+|\.\w+(?=\()|\[[^\][]*(?:\[[^\]]*\][^\][]*)*\]|(?!\((?:s|es|ies)\))${PAREN})+(?:\+\+|--)?`,
    String.raw`\b[a-z]+[A-Z]\w*\b`,
    String.raw`\b\w+_\w+\b`,
    String.raw`\bnullptr\b`,
  ].join('|'),
  'g',
);

export function inline(text: string, file: string): string {
  let out = '';
  let pos = 0;
  const plain = (s: string) => esc(s).replace(/ -&gt; /g, ' → ').replace(/ &lt;- /g, ' ← ').replace(/ - /g, ' – ');
  const link = (href: string, label: string) => `<a href="${esc(href.startsWith('/') ? url(href) : href)}">${esc(label)}</a>`;
  for (const m of text.matchAll(TOKEN)) {
    out += plain(text.slice(pos, m.index));
    pos = m.index + m[0].length;
    const t = m[0];
    const md = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (md) out += link(resolveLink(md[2], file) ?? md[2], md[1]);
    else if (t.endsWith('.cpp')) {
      // "09-search_in_rotated_sorted.cpp" means the file in this folder, or else in this module
      const dir = file.slice(0, file.lastIndexOf('/'));
      const mod = file.split('/')[0];
      const hit = problems.find((p) => p.file === `${dir}/${t}`) ?? problems.find((p) => p.file.startsWith(mod) && p.file.endsWith(`/${t}`));
      out += hit && hit.file !== file ? link(hit.route, hit.title) : `<code>${esc(t)}</code>`;
    } else out += `<code>${esc(t.replace(/^`|`$/g, ''))}</code>`;
  }
  return out + plain(text.slice(pos));
}
