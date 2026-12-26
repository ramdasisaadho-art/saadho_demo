import { findIn } from '#lib/talks/findIn.js';

/** What tells most of why a talk is here comes first. That its title has the word is seen in the title itself. */
const TELLING = ['question', 'subtitle', 'said', 'summary', 'title', 'tag', 'topic'];
const rankOf = ({ kind, where }) => TELLING.indexOf(kind === 'said' ? 'said' : where);

/**
 * Everything that was found in one talk, for its card and for the paper that tells it all.
 * hit: { id, places, text } as useFound gives it (src/sections/Talks/found/README.md)
 * Returns
 *   best       the place that tells most
 *   more       how many places there are besides
 *   title      the marks in its title, or undefined
 *   questions  [{ text, marks }], every one asked in it: `marks` where the words are in it
 *   said       the place of the kind "said", or undefined
 *   summary    { text, marks }, or undefined
 *   subject    the place of the kind "subject", or undefined
 */
export function findsOf({ places, text }, asked) {
  const [best] = [...places].sort((a, b) => rankOf(a) - rankOf(b));
  const of = (kind) => places.find((place) => place.kind === kind);
  const marksIn = (where, which) => places.find((place) => place.where === where && place.which === which)?.marks;

  // The search names the best question alone. The word may be in others too
  const asking = text.questions ?? [];
  const others = of('question') ? findIn(asking.flatMap((question) => [[0, question], [0, '']]))(asked) : [];
  const questions = asking.map((question, i) => ({
    text: question,
    marks: marksIn('question', i) ?? others.find(({ line }) => line === i * 2)?.marks,
  }));

  const said = of('said');
  const all = places.filter(({ kind }) => kind !== 'said' && kind !== 'question').length + questions.filter(({ marks }) => marks).length + (said?.along.length ?? 0);
  return {
    best,
    more: all - 1,
    title: marksIn('title'),
    questions,
    said,
    summary: text.summary && { text: text.summary, marks: marksIn('summary') },
    subject: of('subject'),
  };
}
