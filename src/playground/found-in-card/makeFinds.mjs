/*
  Writes finds.json: what the page's own search answers to a few words, so that the variations here stand
  on real finds. While `make dev` runs:

    node src/playground/found-in-card/makeFinds.mjs http://localhost:5170
*/
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { surer, together } from '#lib/talks/places.js';
import { makeSaid } from '#lib/talks/said.js';
import { makeSearch } from '#lib/talks/search.js';

/** The words asked for, and which of the talks found are kept: the first few, and others by name. */
const ASKED = {
  // A question, a title alone, a line under the title, only said, only the subject, only the description
  bakti: { first: 6, also: ['can-money-and-devotion-live-together', 'every-word-you-speak-is-rewiring-your-brain', 'how-to-deal-with-sadness-and-fear', 'mahashivratri-change-your-destiny', 'janmashtami-satsang'] },
  // Everything at once; the description alone; fourteen questions; the longest talk
  anger: { first: 5, also: ['pursuit-of-happiness', 'adhyatm-jodne-ka-vishay-hai', 'neo-spirituality-or-truth'] },
  // 29 times in one film
  क्रोध: { first: 5, also: ['adhyatm-jodne-ka-vishay-hai'] },
  // One alone
  'inner enemies': { first: 1 },
};

const site = process.argv[2] ?? 'http://localhost:5170';
const fetched = async (path) => (await fetch(`${site}/talks/${path}.json`)).json();
const [talks, tags, texts] = await Promise.all(['list', 'subjects', 'texts'].map(fetched));
const { topics } = parse(readFileSync('content/site/taxonomy.yaml', 'utf8'));
const search = makeSearch({ talks, topics, tags });
search.addText(texts);
const said = makeSaid((piece) => fetched(`said/${piece}`));
const talkOf = new Map(talks.map((talk) => [talk.id, talk]));
const textOf = new Map(texts.map((text) => [text.id, text]));

const answers = {}, kept = new Map(), keys = new Set();
for (const [asked, { first, also = [] }] of Object.entries(ASKED)) {
  const [found, heard] = surer(search.find(asked), await said(asked, search.fits));
  const { all, counts } = together(found.talks, heard.talks);
  const list = [];
  for (const { id, places } of all.filter((one, i) => i < first || also.includes(one.id))) {
    const talk = { ...talkOf.get(id), ...textOf.get(id) };
    kept.set(id, talk);
    talk.tags.forEach((key) => keys.add(key));
    const told = places.map(async ({ id: _, ...place }) => {
      if (place.kind === 'subject') keys.add(place.which);
      return place.kind === 'said' ? { ...place, moments: await Promise.all(place.along.map((_where, n) => heard.read(id, n))) } : place;
    });
    list.push({ id, places: await Promise.all(told) });
  }
  found.subjects.forEach(({ key }) => keys.add(key));
  answers[asked] = { total: all.length, counts, subjects: found.subjects, list };
}

// The subjects these talks are filed under, named and counted as the page does
const nameOf = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));
const subjects = Object.fromEntries([...keys].map((key) => [key, { name: nameOf.get(key), count: talks.filter((talk) => [...talk.tags, ...talk.topics].includes(key)).length }]));

writeFileSync(new URL('./finds.json', import.meta.url), `${JSON.stringify({ talks: [...kept.values()], subjects, answers })}\n`);
