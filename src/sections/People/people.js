import { getEntry } from 'astro:content';
import { photoFramed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { filmWords } from '#lib/talks/filmWords.js';
import { listedTalks } from '#lib/talks/listed.js';
import { placed } from './placed.js';

/** People side by side, each a ### with its <Person /> and its words; six make a row. Then, if there is one, a video: <Talk />. */
export const people = {
  name: 'People',
  designs: {
    // Side by side; the one that is pressed opens into the scene they are in
    row: {},
  },
  holds: { opening: Infinity, items: 1, itemParts: { Person: 1 }, parts: { Talk: 1 } },
  async read({ opening, items, parts }) {
    if (!items.length) throw new Error('needs its people, each a ### with a <Person /> and a paragraph');
    return {
      intro: toLines(opening),
      items: await Promise.all(items.map(personOf)),
      video: await videoIn(parts),
    };
  },
};

async function personOf({ text: title, paragraphs: [words], parts: [person] }) {
  if (!person || !words) throw new Error(`has "${title}", which needs ${person ? 'a paragraph' : 'a <Person />'}`);
  const { photo, position } = person.attrs;
  return { title, text: words.text, person: { photo: await photoFramed({ name: photo, position }), ...placed(person.attrs) } };
}

/** The video its <Talk /> names, as TalkFilm takes it, and the link to its page. */
async function videoIn(parts) {
  const tag = parts.find((p) => p.is === 'Talk');
  if (!tag) return undefined;
  const { name, label, title } = tag.attrs;
  const entry = await getEntry('talks', name);
  if (!entry || entry.data.draft) throw new Error(`has a <Talk name="${name}" />, and ${entry ? 'that talk is still a draft' : `there is no file content/talks/${name}.yaml`}`);
  const [talk] = await listedTalks([entry]);
  const { data } = await getEntry('talksPage', 'talks');
  return { film: { talk, words: filmWords(data), features: data.features }, label, title: title ?? talk.title, href: `/talks/${name}` };
}
