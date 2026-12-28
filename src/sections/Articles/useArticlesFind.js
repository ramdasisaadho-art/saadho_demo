import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStep, write } from '#sections/parts/list/useStep.js';
import { isPlainClick } from '#lib/links.js';
import { NOTHING, addressOf } from '#lib/talks/address.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { useFetched } from '#lib/useFetched.js';

/** The talks' own search, fetched as the field is first touched. */
const loadSearch = () => import('#lib/talks/search.js').then(({ makeSearch }) => ({ default: makeSearch }));

/** An article as the talks' search and filters know a talk. */
const asTalk = ({ slug, title, opening, topicKeys, tagKeys, lang, published }) => ({ id: slug, title, summary: opening, topics: topicKeys, tags: tagKeys, language: lang, published });

/**
 * What is chosen on the articles' page, and the articles it leaves. The choice is the address, as on the talks' page
 * (lib/talks/address.js), so a link shows it and Back undoes a subject:
 *   ?among=mind   a subject;  &language=hi;  &q=fear   what is searched for
 *
 * base:     the page's own address, "/articles"
 * articles: all of them, newest first (lib/articles/listed.js)
 * words:    content/site/articles.yaml;  find: { topics, tags }, those that have an article (lib/articles/listed.js)
 * Returns:
 *   articles  those that are left: newest first, or while something is searched for, the best first
 *   view      which list it is, as one word: another one is another list, to be begun at its top
 *   turned    another list than the page opened with has been asked for: what comes now comes by light
 *   find      what ArticlesFind is given
 *   count     what ArticlesCount is given
 */
export function useArticlesFind({ base, articles, words, find: { topics, tags } }) {
  const { choice, setTyped } = useStep({ base, topics });
  const { among, language, q } = choice;
  const asked = q?.trim() || null;
  const [makeSearch, wake] = useFetched(loadSearch);
  useEffect(() => {
    if (asked) wake();
  }, [asked, wake]);

  const pool = useMemo(() => articles.map(asTalk), [articles]);
  const within = useMemo(() => ({ among, language }), [among, language]);
  const counts = useMemo(() => countChoices(pool, topics, tags, within), [pool, topics, tags, within]);
  const search = useMemo(() => makeSearch?.({ talks: pool, topics, tags }), [makeSearch, pool, topics, tags]);
  const left = useMemo(() => {
    const bySlug = new Map(articles.map((article) => [article.slug, article]));
    // Until the search is there, the list stays as it was
    const found = asked && search ? search.find(asked, within).talks : pool.filter((one) => passes(one, within));
    return found.map(({ id }) => bySlug.get(id));
  }, [articles, pool, search, asked, within]);

  /** Makes a choice: another subject is a step that Back undoes. */
  const choose = useCallback(
    (change) => {
      setTyped(null);
      write(addressOf({ ...NOTHING, among, language, q: asked, ...change }, base, window.location.search), 'among' in change, {});
    },
    [among, language, asked, base, setTyped],
  );
  const link = (change) => ({
    href: addressOf({ ...NOTHING, language, ...change }, base),
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      choose(change);
    },
  });

  const view = left.map(({ slug }) => slug).join(' ');
  const [first] = useState(view);
  const [turned, setTurned] = useState(false);
  if (!turned && view !== first) setTurned(true);

  const { en = 0, hi = 0 } = counts.languages;
  const chosen = topics.filter(({ key }) => among?.includes(key));
  return {
    articles: left,
    view,
    turned,
    find: {
      words,
      search: { q, wake, type: (typed) => setTyped({ q: typed || null }), stop: () => choose({ q: null }) },
      subjects: topics.map(({ key, name }) => {
        const on = Boolean(among?.includes(key));
        const count = counts.topics[key];
        return { key, name, count, on, isPale: !count && !on, link: { ...link({ among: on ? null : [key] }), 'aria-current': on ? 'true' : undefined } };
      }),
    },
    count: {
      words,
      n: left.length,
      subject: chosen.map(({ name }) => name).join(', ') || null,
      asked,
      language: {
        key: 'language',
        name: words.language.name,
        value: language,
        options: [
          { value: null, label: words.language.all, count: en + hi },
          { value: 'en', label: words.language.en, count: en },
          { value: 'hi', label: words.language.hi, lang: 'hi', count: hi },
        ],
      },
      choose,
      narrowed: Boolean(among || language || asked),
      clear: () => choose({ among: null, language: null, q: null }),
    },
  };
}
