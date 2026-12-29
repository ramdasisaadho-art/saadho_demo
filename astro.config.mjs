import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { satteri } from '@astrojs/markdown-satteri';
import { places } from './src/lib/articles/places.js';
import { terms } from './src/lib/articles/terms.js';
import { typeset } from './src/lib/articles/typeset.js';
import { FACES } from './src/styles/faces.js';
import { taskServer } from './src/tasks/server/answer.js';

/**
 * React in the browser as visitors get it, while you work: LIGHT=1, which `make dev` sets (AGENTS.md, 11). React's development
 * build keeps a stack for every element it makes and times every component: on a long page a movement jerks as it never will on
 * the finished one. What it costs: a saved component loads the page anew, since only the development build can swap it in
 * its place, and React says less of what is wrong.
 */
const lightReact = () => ({
  name: 'saadho-light-react',
  // After React's own plugin, which asks for the development build
  enforce: 'post',
  config: () => ({
    oxc: { jsx: { development: false, refresh: false } },
    environments: { client: { optimizeDeps: { rolldownOptions: { transform: { define: { 'process.env.NODE_ENV': '"production"' } } } } } },
    // A place of its own: both ways can run at once, and going from one to the other prepares nothing again
    cacheDir: 'node_modules/.vite-light',
  }),
});

/**
 * The study pages (/study/…), where other designs are tried over a page's own, and the button on
 * each page that leads to its own; the playground (/playground/…), where a component stands by
 * itself; the task board (/tasks), which reads and writes the files in tasks/; and the one board that
 * is to take the place of those two (/board, src/board/README.md): there while you work (make dev,
 * make study), and left out of the generated site (make html), so none of their code or images go
 * with it.
 */
const studies = () => ({
  name: 'saadho-studies',
  hooks: {
    'astro:config:setup': ({ command, injectRoute, injectScript, updateConfig }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/study/[...slug]', entrypoint: './src/studies/StudyPage.astro' });
      injectRoute({ pattern: '/study/talks/[slug]', entrypoint: './src/studies/StudyTalk.astro' });
      injectRoute({ pattern: '/study/articles/[slug]', entrypoint: './src/studies/StudyArticle.astro' });
      injectRoute({ pattern: '/playground', entrypoint: './src/playground/tools/CollectionPage.astro' });
      injectRoute({ pattern: '/playground/articles.json', entrypoint: './src/playground/tools/shared/articles.json.js' });
      injectRoute({ pattern: '/playground/article-pages.json', entrypoint: './src/playground/tools/shared/article-pages.json.js' });
      // Asked for by its name, not from a list made as the server starts: a new folder has its page at once
      injectRoute({ pattern: '/playground/[name]', entrypoint: './src/playground/tools/PiecePage.astro', prerender: false });
      injectRoute({ pattern: '/tasks', entrypoint: './src/tasks/TasksPage.astro' });
      // Asked for by its address as it comes: a new card has its page at once
      injectRoute({ pattern: '/board/[...path]', entrypoint: './src/board/BoardPage.astro', prerender: false });
      updateConfig({ vite: { plugins: [taskServer(), process.env.LIGHT && lightReact()] } });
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
    // TODO(perf, low): on a host that serves only files, `/` is an empty page that sends one on: one more trip to the server before anything is
    // seen, for most who come. Let the server answer with a redirect, or build the program's page at `/` too, with its canonical address.
    // The newest program is the front door until there is a home page
    '/': '/programs/mahashivratri',
    // Where "Live" and "Join now" lead on a Sunday morning, until the live page is made
    '/satsang/live': '/satsang',
  },
  server: { port: 5170 },
  // Only what src/lib/fetchAhead.js asks for: no link says it by itself
  prefetch: true,
  devToolbar: { enabled: false },
  fonts: FACES,
  // How the pictures are made in the sizes they are seen at (src/lib/images.js says which)
  image: { service: { entrypoint: './src/lib/imageService.js' } },
  // The words are shown as they are written: nothing is changed on the way but an article's quotation marks
  markdown: { processor: satteri({ features: { smartPunctuation: false }, hastPlugins: [typeset, places, terms] }) },
  integrations: [react(), mdx(), studies()],
  vite: {
    build: {
      // Astro builds with target 'esnext', and Lightning CSS, which makes the CSS small, then has no
      // browser to take care of: it joins `animation-timeline` into the `animation` shorthand
      // ("animation: linear both hero-drift scroll(root)"), which no browser takes, so every
      // scroll-driven animation is lost (parcel-bundler/lightningcss#1369, mended on its master
      // but not in a release yet). With browsers named it keeps the longhand. These are Vite's own.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});
