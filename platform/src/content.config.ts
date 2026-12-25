import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { buildCatalog } from '../scripts/catalog.ts';

const routes = new Map(buildCatalog().notes.map((n) => [n.file, n.route]));

// the repo's own markdown is the source: nothing is copied into the site
export const collections = {
  notes: defineCollection({
    loader: glob({
      base: '..',
      pattern: ['Module */notes/*.md', 'Module */*.md', 'C++ Data Structures/*.md', 'Analysis of algorithms/*.md'],
      generateId: ({ entry }) => routes.get(entry.replaceAll('\\', '/')) ?? entry,
    }),
  }),
};
