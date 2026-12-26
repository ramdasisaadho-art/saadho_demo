import { say, timeOf } from '#lib/talks/tell.js';

/*
  Why a talk is here, as a search's answer tells it (sections/Talks/found/README.md), made into one plain form
  for every kind of place: what kind it is, in a few words, and what was found there.
*/

/** What says most of why it is here comes first. That the word is in the title is seen in the title itself, so
    anything else tells more; and that it is on the subject tells least of what is in it. */
const TELLS = ['question', 'subtitle', 'said', 'description', 'subject', 'title'];

/**
 * hit: a talk of the answer, { places, text };  words: found.at of content/site/talks.yaml;  subject: the context's
 * Returns
 *   why     what tells most, { kind, name, text, marks, at, which }: `name` is said before it ("In a question"),
 *           `at` its second if it is said in the film
 *   more    in how many more places it was found, each time that it is said being one
 *   questions, summary   the talk's, which come with the answer and not with the talk
 *   in      { title, subtitle, question, said, description, subject }: the place of that kind, if it was found there
 */
export function findsOf({ places, text }, talk, words, subject) {
  const found = {};
  for (const place of places) found[place.where === 'subtitle' ? 'subtitle' : place.kind] = place;
  const kind = TELLS.find((one) => found[one]);
  const { which, marks, at, text: said, also } = found[kind];
  const told = {
    title: () => talk.title,
    subtitle: () => talk.subtitle,
    question: () => text.questions[which],
    said: () => said,
    description: () => text.summary,
    subject: () => subject(which).name,
  }[kind]();
  // The word that led to a subject, where it is another one: "Anger, क्रोध"
  const led = also && `${told}, `;
  return {
    why: {
      kind,
      which,
      at,
      ...(led ? { text: led + also.text, marks: also.marks.map((ends) => ends.map((n) => n + led.length)) } : { text: told, marks }),
      name: say(words[kind === 'subtitle' ? 'title' : kind], { time: at === undefined ? '' : timeOf(at) }),
    },
    more: places.reduce((all, place) => all + (place.along?.length ?? 1), 0) - 1,
    in: found,
    questions: text?.questions ?? [],
    summary: text?.summary,
  };
}
