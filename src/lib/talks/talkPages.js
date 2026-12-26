import { getCollection, getEntry } from 'astro:content';
import { formNamed } from '#forms/formNamed.js';
import { talksForPage, textForSearch, transcriptsToRead } from './load.js';
import { nextTalks } from './next.js';

/** While you work (make dev) a draft has its page, to be read before it is let into the lists; the built site has none. */
const drafts = { drafts: import.meta.env.DEV };

/** What comes after each talk (next.js), from the site's own content. */
export async function nextOfTalks() {
  const entries = await getCollection('talks');
  const { tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const { short, next: words } = (await getEntry('talksPage', 'talks')).data;
  return nextTalks({
    talks: talksForPage(entries, drafts),
    files: new Map(entries.map(({ id, data }) => [id, data])),
    names: Object.fromEntries(tags.map(({ key, name }) => [key, short[key] ?? name])),
    words,
  });
}

/**
 * The page of each talk, at the name of its file in content/talks, as a route's getStaticPaths takes them.
 * props: { page: what SiteLayout is given,
 *          said: [{ language, isRaw, lines }], what is said, in each language it can be read in,
 *          content: the rest of what TalkPage is given }
 */
export async function talkPages() {
  const entries = await getCollection('talks');
  const texts = new Map(textForSearch(entries, drafts).map((text) => [text.id, text]));
  const { tags } = (await getEntry('taxonomy', 'taxonomy')).data;
  const { features, card, list, next, talk: own, read, sharing, subjects } = (await getEntry('talksPage', 'talks')).data;
  const transcripts = new Map(features.read ? (await getCollection('transcripts')).map(({ id, data }) => [id, data]) : []);
  const { theme, marks, section } = (await getEntry('pages', 'talks')).data;
  const ask = features.ask ? await formNamed('ask') : null;
  const { nextOf, fullTalkOf } = features.next ? await nextOfTalks() : {};
  return talksForPage(entries, drafts).map((talk) => {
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
          next: nextOf?.(talk.id) ?? [],
          fullTalk: fullTalkOf?.(talk.id) ?? null,
          ask,
          words: { features, card, list, next, talk: own, read, sharing, subjects: { hi: subjects.hi, en: subjects.en } },
        },
      },
    };
  });
}
