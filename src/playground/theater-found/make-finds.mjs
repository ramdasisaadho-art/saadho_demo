/*
  Writes finds.json: what the page's own search answers to a few words, so that the cards here stand on real finds; and for every moment
  the second his sentence with the word in it begins at (`from`), for a line of the transcript has several.
  While `npx astro dev --port 5440` runs:

    node src/playground/theater-found/make-finds.mjs http://localhost:5440
*/
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { marksIn, piecesOf } from '#components/talks/read/piecesOf.js';
import { findIn } from '#lib/talks/findIn.js';
import { lengthToSeconds } from '#lib/talks/length.js';
import { surer, together } from '#lib/talks/places.js';
import { makeSaid } from '#lib/talks/said.js';
import { makeSearch } from '#lib/talks/search.js';

/** The words asked for, and which of the talks found are kept: one of each kind of find. */
const ASKED = {
  // Asked; said five times; what is asked, and nothing to read in it; said once; a long title in Hindi; said sixteen times
  bhakti: ['im-drawn-to-shiv-bhakti', 'bahari-puja-ya-antarmukhi-bhakti', 'live-sunday-satsang-87', 'shiv-bhi-hriday-mein-krishna-bhi-kisko-poojen', 'bhavnaon-ka-samudra-dubane-ki-firaak-mein', 'janmashtami-satsang'],
  // Said twenty-nine times; the subject alone
  क्रोध: ['krodh-ko-kaise-pakden', 'chinta-krodh-aur-isht-chayan', 'how-to-forgive-someone-who-hurt-you-deeply', 'vasna-kya-hoti-hai-kahan-se-aati-hai'],
  // A long title in English
  anger: ['when-humans-cause-suffering', 'how-to-forgive-someone-who-hurt-you-deeply', 'aap-gussa-kyon-rahte-ho', 'pursuit-of-happiness'],
};

const site = process.argv[2] ?? 'http://localhost:5440';
const fetched = async (path) => (await fetch(`${site}/talks/${path}.json`)).json();
const [talks, tags, texts] = await Promise.all(['list', 'subjects', 'texts'].map(fetched));
const { topics } = parse(readFileSync('content/site/taxonomy.yaml', 'utf8'));
const search = makeSearch({ talks, topics, tags });
search.addText(texts);
const said = makeSaid((piece) => fetched(`said/${piece}`));

/** What is said in a talk, [[second, words], …], or undefined where there is nothing that can be read. */
function linesOf(id) {
  const file = `content/transcripts/${id}.yaml`;
  return existsSync(file)
    ? parse(readFileSync(file, 'utf8')).lines?.map((line) => {
        const end = line.indexOf(' ');
        return [lengthToSeconds(line.slice(0, end)) ?? 0, line.slice(end + 1)];
      })
    : undefined;
}

/** The second his sentence with the words in it begins at, for each line they are in: Map(the line's second → that). */
function sentencesWith(asked, lines, { seconds }) {
  const pieces = piecesOf(lines, seconds);
  const from = new Map();
  for (const [n, marks] of marksIn(pieces, new Map(findIn(lines)(asked).map(({ line, marks }) => [line, marks])))) {
    for (const { line } of marks) if (!from.has(lines[line][0])) from.set(lines[line][0], Math.round(pieces[n].at * 10) / 10);
  }
  return from;
}

const kept = new Map();
const answers = {};
for (const [asked, ids] of Object.entries(ASKED)) {
  const [found, heard] = surer(search.find(asked), await said(asked, search.fits));
  const { all } = together(found.talks, heard.talks);
  answers[asked] = await Promise.all(
    ids.map(async (id) => {
      const { places } = all.find((hit) => hit.id === id);
      const talk = talks.find((one) => one.id === id);
      const lines = linesOf(id);
      kept.set(id, { talk: { ...talk, isUnread: !lines || undefined }, text: { ...texts.find((one) => one.id === id), id: undefined } });
      const from = lines && sentencesWith(asked, lines, talk);
      const told = places.map(async ({ id: _, ...place }) => {
        if (place.kind !== 'said') return place;
        const moments = await Promise.all(place.along.map((_where, n) => heard.read(id, n)));
        return { ...place, moments: moments.map((one) => ({ ...one, from: from.get(one.at) ?? one.at })) };
      });
      return { id, places: await Promise.all(told) };
    }),
  );
}
writeFileSync(new URL('./finds.json', import.meta.url), `${JSON.stringify({ talks: Object.fromEntries(kept), answers })}\n`);
