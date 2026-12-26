import { useEffect, useMemo, useRef } from 'react';
import { parse } from 'yaml';
import page from '/content/site/talks.yaml?raw';
import { TalksContext } from '#components/talks/TalksContext.js';
import finds from './finds.json';
import './found-stage.css';

const words = parse(page);
const context = {
  words,
  features: words.features,
  subject: (key) => ({ key, ...finds.subjects[key], link: { href: `/talks/on/${key}` } }),
};
// On the page a talk comes without its questions and what it is about: those come with a search's answer
const talks = new Map(finds.talks.map(({ questions, summary, ...talk }) => [talk.id, talk]));
const texts = new Map(finds.talks.map(({ id, questions, summary }) => [id, { questions, summary }]));

/** An answer as the page's search gives it (useFound), from finds.json. Ten of 77 are kept; all are counted. */
function answerTo(asked) {
  const { list, ...answer } = finds.answers[asked];
  return {
    ...answer,
    asked,
    list: list.map(({ id, places }) => ({
      id,
      text: texts.get(id),
      places: places.map((place) => (place.moments ? { ...place, ...place.moments[0], read: async (n) => place.moments[n] } : place)),
    })),
  };
}

/**
 * What a search finds, in one of the designs, as the page would show it.
 * asked: the words (finds.json);  opened: which of the cards is open, from 0: pressed as a hand would
 * only:  no more than so many cards
 */
export function FoundStage({ Finds, asked, opened, only }) {
  const root = useRef(null);
  const answer = useMemo(() => {
    const whole = answerTo(asked);
    return only ? { ...whole, list: whole.list.slice(0, only) } : whole;
  }, [asked, only]);
  useEffect(() => {
    root.current.querySelectorAll('.more-sign').forEach((sign, i) => {
      if ((sign.getAttribute('aria-expanded') === 'true') !== (i === opened)) queueMicrotask(() => sign.click());
    });
  }, [opened, answer]);
  return (
    <TalksContext.Provider value={context}>
      <div ref={root} className="found-stage">
        <Finds key={asked} answer={answer} talk={(id) => talks.get(id)} most={answer.list.length} within={null} showMore={() => {}} choose={() => {}} />
      </div>
    </TalksContext.Provider>
  );
}
