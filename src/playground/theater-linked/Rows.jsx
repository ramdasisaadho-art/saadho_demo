import { useEffect, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { CONTEXT, words } from '../tools/shared/talks.js';
import { TALKS } from './talks.js';
import { WayRow } from './WayRow.jsx';
import '#components/rows/next-rows.css';
import '#components/talks/next/next-opens.css';
import './rows.css';

const REST = { where: 'rest', isOpen: false };
/** Whose the piece's states are, by its place in the list. */
const WHOSE = ['first', 'hindi', 'english', 'unread'];

/** The state a press on the first row has led to. */
const stateOf = (where, isOpen) => ({ here: 'playing here', theater: 'in the theater', rest: isOpen ? 'open' : 'closed' })[where];

/**
 * The linked talks as they stand at the foot of a talk's page (NextOpens), with one way into the theater.
 * version: { name, draw(given), near: { open, closed }: what a pointer goes to, isStraight: it leads there from the closed row } (WayRow.jsx)
 * The piece's states are one row's: whose, of WHOSE;  isNear: a pointer is on what leads there, or on the row where nothing does
 */
export function Rows({ version, whose = 'first', where = 'rest', isOpen = false, isNear, at, isHeld, go }) {
  const list = useRef(null);

  // As if a pointer were there, and there alone. After each drawing, for the stage clears it
  useEffect(() => {
    if (!isNear) return undefined;
    const row = list.current.children[WHOSE.indexOf(whose)];
    const isOnIt = row.querySelector(version.near[isOpen ? 'open' : 'closed']) ?? row.querySelector('h2 a');
    for (let el = isOnIt; el !== list.current; el = el.parentElement) el.dataset.as = 'hover';
    return () => list.current?.querySelectorAll('[data-as]').forEach((el) => delete el.dataset.as);
  });

  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className={`container linked linked--${version.name}`}>
        <section className="next-rows next-opens">
          <h2 className="next-rows__name t-label">{words.talk.next}</h2>
          <div ref={list}>
            {TALKS.map((talk, n) => (
              <WayRow key={talk.id} talk={talk} version={version} want={WHOSE[n] === whose ? { where, isOpen, at, isHeld } : REST} onGo={n === 0 ? (to, opens) => go(stateOf(to, opens)) : undefined} />
            ))}
          </div>
        </section>
      </div>
    </TalksContext.Provider>
  );
}
