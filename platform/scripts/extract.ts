// Repo (.cpp) -> src/generated/content.json. Run by `npm run dev` and `npm run build`.
// Prints a report of files that do not follow the house format, so gaps are visible.
import fs from 'node:fs';
import path from 'node:path';
import { buildCatalog, REPO } from './catalog.ts';
import { parseFile } from './parse.ts';

const OUT = path.resolve(import.meta.dirname, '../src/generated');
const catalog = buildCatalog();
const warnings: string[] = [];

const problems = catalog.problems.map((p) => {
  const parsed = parseFile(fs.readFileSync(path.join(REPO, p.file), 'utf8'), p.stem);
  const missing = [
    !parsed.statement.length && 'statement',
    !parsed.approaches[0].title && 'approach',
    !parsed.approaches.some((a) => a.code) && 'code',
    !parsed.dryRuns.some((r) => r.slides.length || r.after.length) && 'dry run',
  ].filter(Boolean);
  if (missing.length) warnings.push(`  ${p.file}: no ${missing.join(', ')}`);
  return { ...p, ...parsed };
});

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'content.json'), JSON.stringify({ modules: catalog.modules, notes: catalog.notes, problems }));

const slides = problems.reduce((n, p) => n + p.dryRuns.reduce((m, r) => m + r.slides.length, 0), 0);
console.log(`Extracted ${problems.length} C++ files, ${catalog.notes.length} notes, ${slides} dry-run slides.`);
if (warnings.length) console.log(`${warnings.length} files without the full format (shown with what they have):\n${warnings.join('\n')}`);
