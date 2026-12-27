import { say, timeOf } from '#lib/talks/tell.js';

/* What a card says of all that was found in a talk (useFinds), before it is opened and in it. */

/** What tells most of why a talk is here: whole sentences written about it before the words a machine heard in it. */
const TELLS = ['question', 'subtitle', 'description', 'said', 'subject', 'title'];

/**
 * The one thing a closed card tells: { kind, text, marks, at }. Where only the title has the word, that is seen in the
 * title: then it is what the talk is about, with nothing lit, as in the list of talks.
 * finds: useFinds';  talk: with its text, { questions, summary }
 */
export function bestOf(finds) {
  const { why, subtitle, questions, summary, said } = finds;
  const asked = questions.find(({ marks }) => marks);
  const found = {
    question: asked,
    subtitle,
    description: summary?.marks && summary,
    said,
    subject: why.kind === 'subject' && why,
    title: summary ?? questions[0] ?? { text: '' },
  };
  const kind = TELLS.find((one) => found[one]);
  const { text, marks, at } = found[kind];
  return { kind, text, marks, at };
}

/** …and the same in a few words, without what was found: "Said 5 times". Of what is only in the title, nothing. */
export function inShort({ why, said, questions, summary, subtitle }, { talk, found }) {
  const { card, at } = found;
  if (said) return said.along.length > 1 ? say(card.times, { n: said.along.length }) : say(card.once, { time: timeOf(said.at) });
  if (questions.some(({ marks }) => marks)) return talk.asked;
  if (summary?.marks) return at.description;
  if (subtitle) return card.parts.title;
  return why.kind === 'subject' ? why.text : null;
}
