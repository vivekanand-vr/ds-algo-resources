import react from '@astrojs/react';
import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { repoLinks } from './scripts/links.ts';

// For a project page such as user.github.io/ds-algo-resources, build with
//   SITE=https://user.github.io BASE=/ds-algo-resources npm run build
const base = process.env.BASE ?? '/';

export default defineConfig({
  site: process.env.SITE,
  base,
  trailingSlash: 'ignore',
  integrations: [react()],
  markdown: {
    processor: satteri({ hastPlugins: [repoLinks(base)] }),
    shikiConfig: { themes: { light: 'github-light-default', dark: 'github-dark-default' }, defaultColor: false },
  },
  vite: { server: { fs: { allow: ['..'] } } },
});
