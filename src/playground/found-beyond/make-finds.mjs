/*
  The finds this piece is shown with: what the site's own search answers to some words, kept as it came.
  Made by  npx astro dev --port 5229  and beside it  node src/playground/found-beyond/make-finds.mjs http://localhost:5229
*/
import { readFile, writeFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { byKind, surer, together } from '../../lib/talks/places.js';
import { makeSaid } from '../../lib/talks/said.js';
import { makeSearch } from '../../lib/talks/search.js';

/** The words asked, and how many of the talks found are kept: some, and the last ones, which are found by less. */
const ASKED = { bakti: 26, anger: 14, fear: 14, 'क्रोध': 14, 'who am i': 10, camel: 6, dattatreya: 6 };

const from = process.argv[2] ?? 'http://localhost:5229';
const get = async (path) => (await fetch(`${from}/talks/${path}.json`)).json();
const [talks, tags, texts] = await Promise.all(['list', 'subjects', 'texts'].map(get));
const taxonomy = parse(await readFile(new URL('../../../content/site/taxonomy.yaml', import.meta.url), 'utf8'));
const topics = taxonomy.topics.map(({ key, name }) => ({ key, name }));
const search = makeSearch({ talks, topics, tags });
search.addText(texts);
const said = makeSaid((piece) => get(`said/${piece}`));
const textOf = new Map(texts.map((text) => [text.id, text]));

const kept = {};
const answers = {};
for (const [asked, most] of Object.entries(ASKED)) {
  const [found, heard] = surer(search.find(asked), await said(asked, search.fits));
  const all = together(found.talks, heard.talks);
  // The likeliest, and one of each kind that leads a talk, so that every case is there
  const some = new Set(all.all.slice(0, most));
  for (const group of Object.values(byKind(all))) for (const one of group.slice(0, 2)) some.add(one);
  answers[asked] = {
    total: all.all.length,
    counts: all.counts,
    subjects: found.subjects,
    list: await Promise.all(
      all.all.filter((one) => some.has(one)).map(async ({ id, places }) => {
        kept[id] = { ...talks.find((talk) => talk.id === id), ...textOf.get(id) };
        return {
          id,
          places: await Promise.all(
            places.map(async ({ more, ...place }) =>
              place.kind === 'said' ? { ...place, more, reads: await Promise.all(place.along.map((_, n) => heard.read(id, n))) } : place,
            ),
          ),
        };
      }),
    ),
  };
  console.log(asked, all.counts, answers[asked].list.map(({ places }) => places.map(({ kind, along }) => kind[0] + (along?.length ?? '')).join('')).join(' '));
}
const used = new Set(Object.values(kept).flatMap((talk) => talk.tags));
const names = Object.fromEntries([...tags, ...topics].filter(({ key }) => used.has(key) || topics.some((t) => t.key === key)).map(({ key, name, count }) => [key, { name, count }]));
await writeFile(new URL('./finds.json', import.meta.url), `${JSON.stringify({ talks: kept, subjects: names, answers })}\n`);
