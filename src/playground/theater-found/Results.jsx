import { useEffect, useMemo, useRef } from 'react';
import { TalkList } from '#components/talks/TalkList.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import '#sections/Talks/found/finds-leaf.css';
import '#sections/Talks/found/found-ink.css';
import { CONTEXT } from '../tools/shared/theater/talks.js';
import { findsOf } from './finds.js';
import { ResultCard } from './ResultCard.jsx';
import './results.css';

const REST = { where: 'rest' };

/**
 * What a search finds, as it stands on the talks' page, with one way into the theater on each card.
 * way:   the version's, told in ResultCard.jsx; none: the site's own;  near: what in it is come near to, a selector
 * asked: the words (finds.json)
 * The piece's states are one card's: whose: its number;  where, isOpen: as useToTheater's `want`;  isNear: a pointer is on what leads there
 * leads: { here, theater }: the state a press on that card has led to
 */
export function Results({ way, near, asked, whose = 1, where = 'rest', isOpen, isNear, leads, go }) {
  const root = useRef(null);
  const finds = useMemo(() => findsOf(asked), [asked]);
  // The one that is quoted, else its beginning
  const { hit, from } = finds[whose];
  const at = from.get(hit.places.find(({ kind }) => kind === 'said')?.at) ?? 0;

  // As if a pointer were on what leads there, and on that alone. After each drawing, for the stage clears it
  useEffect(() => {
    if (!isNear) return undefined;
    const card = root.current.querySelectorAll('[data-talk]')[whose];
    for (let el = card.querySelector(near); el !== root.current; el = el.parentElement) el.dataset.as = 'hover';
    return () => root.current?.querySelectorAll('[data-as]').forEach((el) => delete el.dataset.as);
  });

  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className="container to-results" ref={root}>
        <TalkList className="finds-leaf found-ink">
          {finds.map((find, n) => (
            <ResultCard
              key={`${asked} ${find.hit.id}`}
              find={find}
              asked={asked}
              way={way}
              isFirst={n === 0}
              want={n === whose ? { where, at, isOpen } : REST}
              onGo={(place) => n === whose && leads && go(leads[place])}
            />
          ))}
        </TalkList>
      </div>
    </TalksContext.Provider>
  );
}
