import type { ModuleInfo, NoteEntry } from '../../scripts/catalog.ts';
import type { ParsedFile } from '../../scripts/parse.ts';
import type { Entry } from '../../scripts/catalog.ts';
import outputs from '../data/outputs.json';
import raw from '../generated/content.json';

export type Problem = Entry & ParsedFile;
const data = raw as unknown as { modules: ModuleInfo[]; notes: NoteEntry[]; problems: Problem[] };

export const { modules, notes, problems } = data;
export const url = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
export const inModule = (slug: string) => problems.filter((p) => p.module === slug);
export const notesOf = (slug: string) => notes.filter((n) => n.module === slug);
export const outputOf = (p: Entry) => (outputs as Record<string, { output?: string }>)[p.file]?.output ?? '';

export const BOOKS = [
  { slug: 'complexity-analysis', title: 'Complexity analysis', blurb: 'Growth rates, recurrences, amortised cost and lower bounds, in six parts.' },
  { slug: 'cpp-reference', title: 'C++ containers', blurb: 'What each STL container offers, what every call costs, and the usual traps.' },
];
