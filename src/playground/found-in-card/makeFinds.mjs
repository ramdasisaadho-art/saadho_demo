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

const site = process.argv[2] ?? 'http://localhost:5170';
const fetched = async (path) => (await fetch(`${site}/talks/${path}.json`)).json();

/** The words asked for, and which of the talks found are kept, by their place in the list. */
const ASKED = JSON.parse(process.env.ASKED ?? 'null') ?? {
  bakti: { first: 8 },
};

const [talks, tags, texts] = await Promise.all(['list', 'subjects', 'texts'].map(fetched));
const { topics } = parse(readFileSync('content/site/taxonomy.yaml', 'utf8'));
const search = makeSearch({ talks, topics, tags });
search.addText(texts);
const said = makeSaid((piece) => fetched(`said/${piece}`));
const talkOf = new Map(talks.map((talk) => [talk.id, talk]));
const textOf = new Map(texts.map((text) => [text.id, text]));

const answers = {};
const kept = new Map();
for (const [asked, { first = 0, also = [] }] of Object.entries(ASKED)) {
  const [found, heard] = surer(search.find(asked), await said(asked, search.fits));
  const { all, counts } = together(found.talks, heard.talks);
  const some = all.filter(({ id }, i) => i < first || also.includes(id));
  const list = [];
  for (const { id, places } of some) {
    const { id: _, ...text } = textOf.get(id) ?? {};
    kept.set(id, { ...talkOf.get(id), ...text });
    list.push({
      id,
      places: await Promise.all(
        places.map(async ({ id: _id, ...place }) =>
          place.kind === 'said' ? { ...place, moments: await Promise.all(place.along.map((_at, n) => heard.read(id, n))) } : place,
        ),
      ),
    });
  }
  answers[asked] = { total: all.length, counts, subjects: found.subjects, list };
  if (process.env.SHOW) for (const [i, { id, places }] of all.entries()) console.log(asked, i, id, talkOf.get(id).seconds, places.map((p) => p.kind + (p.along ? p.along.length : p.where === 'subtitle' ? '(sub)' : '')).join(' '), textOf.get(id)?.questions?.length ?? 0, textOf.get(id)?.summary ? 's' : '-', talkOf.get(id).title);
}
if (!process.env.SHOW) writeFileSync(new URL('./finds.json', import.meta.url), `${JSON.stringify({ talks: [...kept.values()], answers }, null, 1)}\n`);
