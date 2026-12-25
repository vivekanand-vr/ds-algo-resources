import { BOOKS, modules, notes, problems, url } from '../lib/content.ts';
const name = (slug: string) => modules.find((m) => m.slug === slug)?.title ?? BOOKS.find((b) => b.slug === slug)?.title ?? '';
export const GET = () =>
  Response.json([
    ...modules.map((m) => ({ t: m.title, m: 'Topic', u: url(`/${m.slug}`), k: '' })),
    ...problems.map((p) => ({ t: p.title, m: name(p.module), u: url(p.route), k: `${p.source?.site ?? ''} ${p.source?.id ?? ''} ${p.approaches.map((a) => a.title).join(' ')}`.toLowerCase() })),
    ...notes.map((n) => ({ t: n.title === 'Overview' ? `${name(n.module)} overview` : n.title, m: `${name(n.module)}, note`, u: url(n.route), k: n.heading.toLowerCase() })),
  ]);
