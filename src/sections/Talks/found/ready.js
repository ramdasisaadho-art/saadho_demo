import { fetched } from '#lib/fetched.js';
import { makeSearch } from '#lib/talks/search.js';

/* What a search needs: each thing is fetched and made once, as it is first asked for (useFound.js), or before that in moments in
   which the page does nothing else (makeReady). The list's page is given it as its source (parts/list/ListPage.jsx). */

let search = null;
/** The search in what is written of the talks (lib/talks/search.js). */
export async function wakeSearch({ topics }) {
  const [talks, tags] = await Promise.all([fetched('/talks/list.json'), fetched('/talks/subjects.json')]);
  search ??= makeSearch({ talks, topics, tags });
  return search;
}

let texts = null;
/** The questions and summaries, in that search too, once it is there. */
export async function wakeTexts() {
  const all = await fetched('/talks/texts.json');
  if (!texts) {
    search.addText(all);
    texts = new Map(all.map((text) => [text.id, text]));
  }
}

/** Those of one talk, { questions, summary }, as far as they have come. */
export const textOf = (id) => texts?.get(id) ?? {};

const pieceOf = (name) => fetched(`/talks/said/${name}.json`);
let said = null;
async function wakeSaid() {
  const { makeSaid } = await import('#lib/talks/said.js');
  said ??= makeSaid(pieceOf);
}

/** What is said in the talks (lib/talks/said.js), searched for these words. */
export async function searchSaid(words) {
  await wakeSaid();
  return said(words, search.fits);
}

/** So long (ms) must nothing else wait for the page: to make the search takes 30 on a good computer. */
const FREE = 30;
/** Where the browser doesn't tell (Safari), it is this long after. */
const LATER = 300;

const idle = () =>
  new Promise((go) => {
    if (!window.requestIdleCallback) return void setTimeout(go, LATER);
    const ask = () => requestIdleCallback((time) => (time.timeRemaining() > FREE ? go() : ask()));
    ask();
  });

let isAsked = false;
/** The search is about to be used: all it needs whatever is typed is made, a part at a time. inFilms: what is said is searched too */
export async function makeReady({ topics, inFilms }) {
  if (isAsked) return;
  isAsked = true;
  try {
    if (inFilms) Promise.all([wakeSaid(), pieceOf('index')]).catch(() => {});
    await Promise.all([fetched('/talks/list.json'), fetched('/talks/subjects.json')]);
    await idle();
    await wakeSearch({ topics });
    await fetched('/talks/texts.json');
    await idle();
    await wakeTexts();
  } catch {
    // No connection just now: it may be there as the hand comes near again, and else as something is typed
    isAsked = false;
  }
}
