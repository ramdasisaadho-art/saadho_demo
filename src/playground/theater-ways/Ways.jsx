import { useEffect, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { CONTEXT } from '../tools/shared/theater/talks.js';
import { TALKS } from './talks.js';
import { WayCard } from './WayCard.jsx';
import './ways.css';

const REST = { where: 'rest' };
/** The state a press has led to, by whose card it was and where it is now. */
const STATES = {
  first: { here: 'playing here', theater: 'in the theater' },
  lead: { here: 'newest, playing here', theater: 'newest, in the theater' },
};

/**
 * The talks as they stand on their page, with one way into the theater: the newest large, and the others under it.
 * Way: the version (WayCard.jsx);  Over: what stands over the list, in a version that says it once for all of them
 * The piece's states are one card's: whose: 'first' under the newest, or 'lead', the newest;  near: a pointer is on `near` in it
 */
export function Ways({ way: Way, whose = 'first', where = 'rest', near, at, isOpen, isHeld, go }) {
  const root = useRef(null);
  const of = (n) => (n === 0 ? 'lead' : n === 1 ? 'first' : null);

  // As if a pointer were on what leads there, and on that alone. After each drawing, for the stage clears it
  useEffect(() => {
    if (!near) return undefined;
    const card = root.current.querySelectorAll('[data-talk]')[whose === 'lead' ? 0 : 1];
    const isOnIt = card.querySelector(Way.near) ?? card.querySelector('.film__play');
    for (let el = isOnIt; el !== root.current; el = el.parentElement) el.dataset.as = 'hover';
    return () => root.current?.querySelectorAll('[data-as]').forEach((el) => delete el.dataset.as);
  });

  const list = (goesThere) => (
    <div className="ways__list">
      {TALKS.map((talk, n) => (
        <WayCard
          key={talk.id}
          talk={talk}
          way={Way}
          isLead={n === 0}
          goesThere={goesThere}
          want={of(n) === whose ? { where, at, isOpen, isHeld } : REST}
          onGo={(place) => of(n) && go(STATES[of(n)][place])}
        />
      ))}
    </div>
  );
  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className={cx('container ways', `ways--${Way.name}`)} ref={root}>
        {Way.Around ? <Way.Around goesThere={where === 'theater'}>{list}</Way.Around> : list(false)}
      </div>
    </TalksContext.Provider>
  );
}
