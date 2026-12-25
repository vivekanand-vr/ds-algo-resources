// Notes link to each other and to .cpp files by relative path. This maps those to site pages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog, REPO } from './catalog.ts';

// GitHub Actions sets GITHUB_REPOSITORY, so a renamed repo needs no change here
const GITHUB = `https://github.com/${process.env.GITHUB_REPOSITORY ?? 'vivekanand-vr/ds-algo-resources'}/blob/master/`;
let table: Map<string, string> | undefined;

function routes() {
  if (table) return table;
  const c = buildCatalog();
  table = new Map([...c.problems, ...c.notes].map((e) => [e.file.toLowerCase(), e.route]));
  for (const m of c.modules) {
    table.set(m.folder.toLowerCase(), `/${m.slug}`);
    for (const s of m.sections) {
      const dir = c.problems.find((p) => p.module === m.slug && p.section === s.slug)?.file.split('/').slice(0, -1).join('/');
      if (dir && dir !== m.folder) table.set(dir.toLowerCase(), `/${m.slug}#${s.slug}`);
    }
    if (c.notes.some((n) => n.route === `/${m.slug}/notes/overview`)) table.set(`${m.folder}/notes`.toLowerCase(), `/${m.slug}/notes/overview`);
  }
  table.set('readme.md', '/');
  // the complexity notes number their chapters 1..30 across six files
  for (const n of c.notes.filter((x) => x.module === 'complexity-analysis')) {
    for (const m of fs.readFileSync(path.join(REPO, n.file), 'utf8').matchAll(/^#+ (\d+)\. /gm)) if (!table.has(`chapter ${m[1]}`)) table.set(`chapter ${m[1]}`, n.route);
  }
  return table;
}

/** Site path for a relative link found in `file`, or null when it is not a repo link. */
export function resolveLink(href: string, file: string): string | null {
  // left behind by the tool that exported the complexity notes: about:blank#21-worked-analyses
  const chapter = href.match(/^about:blank#((\d+)-.*)$/);
  if (chapter) {
    const route = routes().get(`chapter ${chapter[2]}`);
    return route ? `${route}#${chapter[1]}` : null;
  }
  if (!href || /^([a-z]+:|#|\/)/i.test(href)) return null;
  const [target, hash] = href.split('#');
  const rel = path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURI(target))).replace(/\/$/, '');
  const route = routes().get(rel.toLowerCase());
  if (!route) return rel.startsWith('..') ? null : GITHUB + encodeURI(rel);
  return hash ? route.split('#')[0] + '#' + hash : route;
}

export const repoLinks = (base: string) => ({
  name: 'repo-links',
  element: {
    filter: ['a'],
    visit(node: any, ctx: any) {
      if (!ctx.fileURL || typeof node.properties?.href !== 'string') return;
      const file = path.relative(REPO, fileURLToPath(ctx.fileURL)).replaceAll('\\', '/');
      const to = resolveLink(node.properties.href, file);
      if (to) ctx.setProperty(node, 'href', to.startsWith('/') ? base.replace(/\/$/, '') + to : to);
    },
  },
});
