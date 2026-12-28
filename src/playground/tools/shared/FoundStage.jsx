import { useEffect, useMemo, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';

/**
 * What a search finds, from a piece's finds.json (made by its make-finds script), as the page's search gives it (useFound): the stage the
 * designs of what is found stand on, with the page's own margin and width.
 * finds:    { talks: [every talk kept, with its questions and summary], subjects: { key: { name, count } }, answers: { words: { list, … } } }
 * words, resume: what a page of talks gives its cards (TalksContext); whether a film is gone on with where it was stopped
 * asked:    the words (finds.answers);  only: which of the talks found are shown, by their number, if not all that are kept
 * opened:   which card is open, from 0: pressed as a hand would, by what `opens` selects
 * className: its own, with the stylesheet of the piece
 * render(answer, talk): the design, with `key` where the answer changes it
 */
export function FoundStage({ finds, words, resume = false, asked, only, opens, opened, className, render }) {
  const root = useRef(null);
  const { context, talks, texts } = useMemo(
    () => ({
      context: {
        words,
        features: { ...words.features, resume },
        subject: (key) => ({ key, ...finds.subjects[key], link: { href: `/talks/on/${key}` } }),
      },
      // On the page a talk comes without its questions and what it is about: those come with a search's answer
      talks: new Map(finds.talks.map(({ questions, summary, ...talk }) => [talk.id, talk])),
      texts: new Map(finds.talks.map(({ id, questions, summary }) => [id, { questions, summary }])),
    }),
    [finds, words, resume],
  );
  const which = only?.join();
  const answer = useMemo(() => {
    const { list, ...rest } = finds.answers[asked];
    return {
      ...rest,
      asked,
      list: (which ? which.split(',').map((n) => list[Number(n)]) : list).map(({ id, places }) => ({
        id,
        text: texts.get(id),
        places: places.map((place) => (place.moments ? { ...place, ...place.moments[0], read: async (n = 0) => place.moments[n] } : place)),
      })),
    };
  }, [finds, texts, asked, which]);
  useEffect(() => {
    root.current.querySelectorAll(opens).forEach((sign, i) => {
      if ((sign.getAttribute('aria-expanded') === 'true') !== (i === opened)) queueMicrotask(() => sign.click());
    });
  }, [opens, opened, answer]);
  return (
    <TalksContext.Provider value={context}>
      <div ref={root} className={className}>
        {render(answer, (id) => talks.get(id))}
      </div>
    </TalksContext.Provider>
  );
}
