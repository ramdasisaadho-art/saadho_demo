import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { satteri } from '@astrojs/markdown-satteri';

/**
 * The study pages (/study/…), where other designs are tried over a page's own, and the button on
 * each page that leads to its own; and the playground (/playground/…), where a component stands by
 * itself: there while you work (make dev, make study), and left out of the generated site
 * (make html), so none of their code or images go with it.
 */
const studies = () => ({
  name: 'saadho-studies',
  hooks: {
    'astro:config:setup': ({ command, injectRoute, injectScript }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/study/[...slug]', entrypoint: './src/studies/StudyPage.astro' });
      injectRoute({ pattern: '/study/talks/[slug]', entrypoint: './src/studies/StudyTalk.astro' });
      injectRoute({ pattern: '/playground', entrypoint: './src/playground/tools/CollectionPage.astro' });
      // Asked for by its name, not from a list made as the server starts: a new folder has its page at once
      injectRoute({ pattern: '/playground/[name]', entrypoint: './src/playground/tools/PiecePage.astro', prerender: false });
      injectScript('page', "import '/src/studies/finishedPage.js';");
    },
  },
});

export default defineConfig({
  outDir: './html',
  // html/programs/mahashivratri.html: a page's file is named as its address is
  build: { format: 'file' },
  trailingSlash: 'never',
  redirects: {
    // The newest program is the front door until there is a home page
    '/': '/programs/mahashivratri',
    // Where "Live" and "Join now" lead on a Sunday morning, until the live page is made
    '/satsang/live': '/satsang',
  },
  server: { port: 5170 },
  devToolbar: { enabled: false },
  // The words are shown as they are written: no quotes or dashes changed on the way
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  integrations: [react(), mdx(), studies()],
});
