import { say, timeOf } from '#lib/talks/tell.js';

/** What a card tells (bestOf, told.js) in a few words, without what was found: "Said 5 times". Of what is only in the title, nothing. */
export function inShort({ why, said, questions, summary, subtitle }, { talk, found }) {
  const { card, at } = found;
  if (said) return said.along.length > 1 ? say(card.times, { n: said.along.length }) : say(card.once, { time: timeOf(said.at) });
  if (questions.some(({ marks }) => marks)) return talk.asked;
  if (summary?.marks) return at.description;
  if (subtitle) return card.parts.title;
  return why.kind === 'subject' ? why.text : null;
}
