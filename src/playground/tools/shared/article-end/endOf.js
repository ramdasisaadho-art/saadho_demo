import { fetched } from '#lib/fetched.js';

/** So many of a text's last paragraphs stand over its end. */
const LAST = 3;
const kept = new Map();

/** What moves in the text comes to life here too, at once: Astro's element for it is on every page of the playground, but not what waits until one is near. */
const alive = (html) => html.replaceAll('client="visible"', 'client="only"');

/** How an article ends, taken from its finished page, so that none of it is written twice. A promise, the same one each time: { lang, lastHtml, signed, tools, theme, marks, look } */
export function endOf(slug) {
  if (!kept.has(slug)) kept.set(slug, read(slug));
  return kept.get(slug);
}

async function read(slug) {
  const [pages, got] = await Promise.all([fetched('/playground/article-pages.json'), fetch(`/articles/${slug}`)]);
  if (!got.ok) throw new Error(`/articles/${slug}: ${got.status}`);
  const page = new DOMParser().parseFromString(await got.text(), 'text/html');
  const said = (part) => page.querySelector(`.article-end__${part}`)?.textContent.trim() || undefined;
  const [blessing, name] = [said('blessing'), said('name')];
  const { article: { title, href, lang }, words, theme, marks, look } = pages[slug];
  return {
    lang,
    lastHtml: [...page.querySelector('.article-text').children].slice(-LAST).map((el) => alive(el.outerHTML)).join(''),
    signed: blessing || name ? { blessing, name } : undefined,
    tools: { article: { slug, title, href }, words: { talk: words.talk, sharing: words.sharing } },
    theme,
    marks,
    look,
  };
}
