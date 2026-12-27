import { useEffect, useMemo, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { FoundFilms } from '#studies/talks/found/FoundFilms.jsx';
import { cx } from '#lib/cx.js';
import finds from './finds.json';
import { WORDS } from './words.js';
import './found-stage.css';

const context = {
  words: WORDS,
  features: { ...WORDS.features, resume: false },
  subject: (key) => ({ key, ...finds.subjects[key], link: { href: `/talks/on/${key}` } }),
};
// On the page a talk comes without its questions and what it is about: those come with a search's answer
const talks = new Map(finds.talks.map(({ questions, summary, ...talk }) => [talk.id, talk]));
const texts = new Map(finds.talks.map(({ id, questions, summary }) => [id, { questions, summary }]));

/** An answer as the page's search gives it (useFound), from finds.json: the first few of all there are. */
function answerTo(asked, only) {
  const { list, ...answer } = finds.answers[asked];
  return {
    ...answer,
    asked,
    list: (only ? only.map((n) => list[n]) : list).map(({ id, places }) => ({
      id,
      text: texts.get(id),
      places: places.map((place) => (place.moments ? { ...place, ...place.moments[0], read: async (n = 0) => place.moments[n] } : place)),
    })),
  };
}

/* TODO(component, mid): four pieces make the same stand-in for a search: this one, found-in-card/FoundStage.jsx (the
   same `answerTo`, context and effect that opens a card), found-beyond/piece.jsx and theater-found/Results.jsx (which reads finds.json by itself). Each has its own script
   (make-finds.mjs, makeFinds.mjs) and finds.json, together about 350 KB. One FoundStage, one script and one finds.json in
   playground/tools/shared, with what is drawn given as a prop. */
/**
 * What a search finds, each talk as one of the cards, as many as the page would show.
 * asked:  the words (finds.json);  opened: which card is open, from 0: pressed as a hand would
 * only:   which of the talks found, by their number, if not all that are kept
 * className: of the list, for a design that has a say in it
 * flows:  each column makes room by itself
 * even:   the cards of a row are of one height, and an open one stays within it
 */
export function FoundStage({ Card, asked, opened, only, even = false, flows = false, className }) {
  const root = useRef(null);
  const which = only?.join();
  const answer = useMemo(() => answerTo(asked, which?.split(',').map(Number)), [asked, which]);
  useEffect(() => {
    root.current.querySelectorAll('article [aria-expanded]').forEach((sign, i) => {
      if ((sign.getAttribute('aria-expanded') === 'true') !== (i === opened)) queueMicrotask(() => sign.click());
    });
  }, [opened, answer]);
  return (
    <TalksContext.Provider value={context}>
      <div ref={root} className="found-card-stage">
        <FoundFilms
          key={`${asked} ${which}`}
          Card={Card}
          className={cx('finds-cards', even && 'finds-cards--even', className)}
          flows={flows}
          answer={answer}
          talk={(id) => talks.get(id)}
          most={answer.list.length}
          within={null}
          showMore={() => {}}
        />
      </div>
    </TalksContext.Provider>
  );
}
