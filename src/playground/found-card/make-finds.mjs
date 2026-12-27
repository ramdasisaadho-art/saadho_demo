/*
  Writes finds.json: what the page's own search answers to a few words, so that the cards here stand on real finds.
  While `npx astro dev --port 5238` runs:

    node src/playground/found-card/make-finds.mjs http://localhost:5238
*/
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { surer, together } from '#lib/talks/places.js';
import { makeSaid } from '#lib/talks/said.js';
import { makeSearch } from '#lib/talks/search.js';

/* TODO(code, mid): but for the words asked, this is ../found-in-card/makeFinds.mjs line for line, and ../found-beyond/make-finds.mjs and ../theater-found/make-finds.mjs (which adds the second a moment begins at) are two more with another shape. FoundStage.jsx beside
   each has answerTo() twice as well. One playground/tools/shared/makeFinds.js, given the words and which talks to keep, and one answerTo: about 90 lines less, and more with the fourth,
   and a change in the search's answer is followed in one place. */
/** The words asked for, and how many of the talks found are kept, the likeliest first. */
const ASKED = {
  fear: 8,
  anger: 8,
  // Twenty-nine times in one film; Hindi words in Hindi titles
  क्रोध: 8,
  // Two words, one talk
  'ego death': 8,
  // The title alone; and one that is only said, once
  quitting: 8,
  // The subject alone; and two that are only said, once, the first with a long title
  kundalini: 7,
};

const site = process.argv[2] ?? 'http://localhost:5238';
const fetched = async (path) => (await fetch(`${site}/talks/${path}.json`)).json();
const [talks, tags, texts] = await Promise.all(['list', 'subjects', 'texts'].map(fetched));
const { topics } = parse(readFileSync('content/site/taxonomy.yaml', 'utf8'));
const search = makeSearch({ talks, topics, tags });
search.addText(texts);
const said = makeSaid((piece) => fetched(`said/${piece}`));
const talkOf = new Map(talks.map((talk) => [talk.id, talk]));
const textOf = new Map(texts.map((text) => [text.id, text]));

const answers = {}, kept = new Map(), keys = new Set();
for (const [asked, most] of Object.entries(ASKED)) {
  const [found, heard] = surer(search.find(asked), await said(asked, search.fits));
  const { all, counts } = together(found.talks, heard.talks);
  const list = [];
  for (const { id, places } of all.slice(0, most)) {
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
