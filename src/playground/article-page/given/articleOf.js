import { partsOf } from '#lib/articles/partsOf.js';
import { fetched } from '#lib/fetched.js';
import { say } from '#lib/talks/tell.js';
import { signatureOf } from '../../tools/shared/article-end/signatureOf.js';
import { blocksOf, onlyWords } from './blocksOf.js';

const BASE = '/articles';
const kept = new Map();

/**
 * An article as a style is given it (README.md says what each is for): what is known of it, and its text as it stands on its finished page,
 * at this same address, so that nothing of it is written twice. A promise, the same one each time.
 */
export function articleOf(slug) {
  if (!kept.has(slug)) kept.set(slug, read(slug));
  return kept.get(slug);
}

async function read(slug) {
  const [pages, page] = await Promise.all([fetched('/playground/article-pages.json'), pageAt(`${BASE}/${slug}`)]);
  if (!pages[slug]) throw new Error(`there is no article “${slug}” with a text in content/articles`);
  const { article, next, words, theme, marks, look } = pages[slug];
  const { lang, title, href, topics, topicKeys, published, day, minutes, from, picture } = article;
  const text = page.querySelector('.article-text');
  const textHtml = text.outerHTML;
  onlyWords(text);
  const headings = [...text.querySelectorAll('h2')].map(({ id, textContent }) => ({ depth: 2, slug: id, text: textContent }));
  return {
    title,
    lang,
    photo: picture,
    facts: {
      subject: { name: topics[0], href: `${BASE}/on/${topicKeys[0]}` },
      day,
      date: published,
      minutes: `${minutes} ${words.card[lang].minutes}`,
      language: lang === 'hi' ? words.language.hi : undefined,
      from: from && say(words.article.from, { paper: from }),
    },
    blocks: blocksOf(page),
    parts: partsOf(headings),
    // What the site's own components take
    site: {
      base: BASE,
      theme,
      marks,
      article,
      next,
      words,
      tools: { article: { slug, title, href }, words: { talk: words.talk, sharing: words.sharing } },
      signed: signatureOf(page),
      look,
      textHtml,
    },
  };
}

async function pageAt(address) {
  const got = await fetch(address);
  if (!got.ok) throw new Error(`${address}: ${got.status}`);
  return new DOMParser().parseFromString(await got.text(), 'text/html');
}
