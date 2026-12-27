import { useMemo } from 'react';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { findIn } from '#lib/talks/findIn.js';
import { say, timeOf } from '#lib/talks/tell.js';

/* Why a talk is here, as a search's answer tells it (sections/Talks/found/README.md), made into one plain form for
   every kind of place: what kind it is, in a few words, and what was found there. */

/** What tells most of why it is here comes first. That its title has the word is seen in the title itself, and that it
    is on the subject tells least of what is in it. */
const TELLS = ['question', 'subtitle', 'said', 'description', 'title', 'subject'];

/** A moment he says it at, in that form. at: words.found.at */
export const saidAt = ({ at, text, marks }, { said }) => ({ kind: 'said', at, text, marks, name: say(said, { time: timeOf(at) }) });

/**
 * Everything that was found in one talk.
 * hit: { places, text }, as useFound gives it;  asked: the words
 * lead: the kind of place that is told first where there is one, whatever tells most (may be left out)
 * Returns
 *   why        what tells most, { kind, name, text, marks }: `name` is said before it ("Asked in this talk"); of a moment
 *              in the film also `at`, its second
 *   more       in how many places it was found besides, each time that it is said being one
 *   title      the marks in its title, or undefined
 *   subtitle   { text, marks }, if it was found in it
 *   questions  [{ text, marks }], every one asked in it: `marks` where the words are in it
 *   said       the place of the kind "said", or undefined
 *   summary    { text, marks }, or undefined
 *   subject    the key of the subject it was found by, or undefined
 */
export function useFinds(hit, talk, asked, lead) {
  const { words, subject } = useTalksContext();
  return useMemo(() => findsOf(hit, talk, asked, words, subject, lead), [hit, talk, asked, words, subject, lead]);
}

function findsOf({ places, text: { questions: asking = [], summary } }, talk, asked, words, subject, lead) {
  const found = {};
  for (const place of places) found[place.where === 'subtitle' ? 'subtitle' : place.kind] = place;

  // The search names the best question alone. The word may be in others too
  const others = found.question ? findIn(asking.flatMap((question) => [[0, question], [0, '']]))(asked) : [];
  const questions = asking.map((text, i) => ({
    text,
    marks: found.question?.which === i ? found.question.marks : others.find(({ line }) => line === i * 2)?.marks,
  }));

  const kind = [lead, ...TELLS].find((one) => found[one]);
  const { marks, which } = found[kind];
  const { at } = words.found;
  const why = {
    title: () => ({ name: at.title, text: talk.title, marks }),
    subtitle: () => ({ name: at.title, text: talk.subtitle, marks }),
    subject: () => ({ name: at.subject, ...bySubject(subject(which).name, found.subject) }),
    description: () => ({ name: at.description, text: summary, marks }),
    question: () => ({ name: words.talk.asked, text: asking[which], marks }),
    said: () => saidAt(found.said, at),
  }[kind]();

  const inQuestions = questions.filter((question) => question.marks).length;
  return {
    why: { kind, ...why },
    more: places.filter((place) => !['said', 'question'].includes(place.kind)).length + inQuestions + (found.said?.along.length ?? 0) - 1,
    title: found.title?.marks,
    subtitle: found.subtitle && { text: talk.subtitle, marks: found.subtitle.marks },
    questions,
    said: found.said,
    summary: summary && { text: summary, marks: found.description?.marks },
    subject: found.subject?.which,
  };
}

/** A subject that was found by another word for it is told with that word, or what is lit says nothing: "Anger, क्रोध". */
function bySubject(name, { marks, also }) {
  if (!also) return { text: name, marks };
  const before = `${name}, `;
  return { text: before + also.text, marks: also.marks.map((ends) => ends.map((n) => n + before.length)) };
}
