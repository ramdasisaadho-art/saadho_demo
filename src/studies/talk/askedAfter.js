import { getCollection } from 'astro:content';
import { nextOfTalks } from '#lib/talks/talkPages.js';

/* Questions of other talks that lead on from one, for the design `asked`. Worked out as a study's page is built. */

/** Longer than this it is a story, not a question one sees at a glance. */
const MOST_LETTERS = 110;
/** One word more in common is worth a question this much longer. */
const WORD_IN_LETTERS = 40;
/** So many of the talks that come next are looked through. */
const AMONG = 12;
const SHOWN = 3;
/** Questions that are told, not asked. */
const TOLD = /^(the host|a seeker|someone|a devotee|he asks|she asks|asked|a question|a |an |["“'‘])/i;

const wordsOf = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{M}]{4,}/gu) ?? []);
/** What may be shown as a question of a talk: those asked in it, and its title where that is one. */
const questionsOf = ({ title, questions = [] }) => [...questions, title].filter((q) => /[?？]\s*$/.test(q) && q.length <= MOST_LETTERS && !TOLD.test(q));

let site;
async function read() {
  const files = new Map((await getCollection('talks')).map(({ id, data }) => [id, data]));
  return { files, ...(await nextOfTalks()) };
}

/**
 * The three nearest talks with a question to show, each with the one that has most words in common with this talk
 * and is short: [{ talk, question }]. Two talks have none, about 35 one or two.
 */
export async function askedAfter({ id }) {
  const { files, nextOf } = await (site ??= read());
  const { title, summary = '', questions = [] } = files.get(id);
  const own = wordsOf([title, summary, ...questions].join(' '));
  const worth = (question) => [...wordsOf(question)].filter((word) => own.has(word)).length - question.length / WORD_IN_LETTERS;
  return nextOf(id, { most: AMONG, fits: (talk) => questionsOf(files.get(talk.id)).length > 0 })
    .filter(({ talk }) => talk.language === files.get(id).language)
    .slice(0, SHOWN)
    .map(({ talk }) => ({ talk, question: questionsOf(files.get(talk.id)).sort((a, b) => worth(b) - worth(a))[0] }));
}
