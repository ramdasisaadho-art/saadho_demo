import { getCollection, getEntry } from 'astro:content';
import { formNamed } from '#forms/formNamed.js';
import { closeTo } from './closeTo.js';
import { talksForPage, textForSearch, transcriptsToRead } from './load.js';

/**
 * The page of each talk, at the name of its file in content/talks, as a route's getStaticPaths takes them.
 * props: { page: what SiteLayout is given,
 *          said: [{ language, isRaw, lines }], what is said, in each language it can be read in,
 *          content: the rest of what TalkPage is given }
 */
export async function talkPages() {
  const entries = await getCollection('talks');
  const texts = new Map(textForSearch(entries).map((text) => [text.id, text]));
  const { tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const { features, card, list, talk: own, read, sharing, subjects } = (await getEntry('talksPage', 'talks')).data;
  const transcripts = new Map(features.read ? (await getCollection('transcripts')).map(({ id, data }) => [id, data]) : []);
  const { theme, marks, section } = (await getEntry('pages', 'talks')).data;
  const ask = features.ask ? await formNamed('ask') : null;
  const talks = talksForPage(entries);
  return talks.map((talk) => {
    const said = transcriptsToRead(talk, transcripts, features.two);
    return {
      params: { slug: talk.id },
      props: {
        page: { title: talk.title, description: texts.get(talk.id)?.summary, theme, marks, section, draft: true },
        said,
        content: {
          talk: { ...talk, ...texts.get(talk.id) },
          tags: talk.tags.map((key) => ({ key, name: tags.find((t) => t.key === key).name })),
          said: said.map(({ language, isRaw }) => ({ language, isRaw })),
          next: features.next ? closeTo(talk, talks) : [],
          ask,
          words: { features, card, list, talk: own, read, sharing, subjects: { hi: subjects.hi, en: subjects.en } },
        },
      },
    };
  });
}
